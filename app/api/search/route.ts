import { searchQdrant } from "@/lib/qdrant"
import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY || "")

// Default collection name if none provided
const DEFAULT_COLLECTION = "documents"

export async function POST(req: Request) {
  try {
    const { query, collectionName } = await req.json()

    if (!query) {
      return Response.json({ error: "Missing query" }, { status: 400 })
    }

    // Use provided collectionName or default
    const collection = collectionName || DEFAULT_COLLECTION

    const searchResults = await searchQdrant(collection, query, 5)
    
    // Check if we got any results
    if (!searchResults || searchResults.length === 0) {
      return Response.json({ 
        error: "No results found in the collection. Please upload a file first." 
      }, { status: 404 })
    }

    const context = searchResults.map((r) => r.text).join("\n\n")

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })

    const systemPrompt = `You are a helpful assistant chatting with a user about a document. 
Use the following search results from the document to answer the user's question accurately and concisely.

Document Search Results:
${context}

If the information is not found in the document, say so clearly.`

    const response = await model.generateContentStream({
      contents: [
        {
          role: "user",
          parts: [
            {
              text: systemPrompt + "\n\nUser Question: " + query,
            },
          ],
        },
      ],
    })

    const encoder = new TextEncoder()

    const customReadable = new ReadableStream({
      async start(controller) {
        let result = ""
        for await (const chunk of response.stream) {
          const text = chunk.text()
          result += text
          controller.enqueue(encoder.encode(text))
        }
        controller.close()
        return result
      },
    })

    return new Response(customReadable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    })
  } catch (error) {
    console.error("[Search API] Error:", error)
    return Response.json({ 
      error: "Failed to search", 
      details: error instanceof Error ? error.message : "Unknown error" 
    }, { status: 500 })
  }
}