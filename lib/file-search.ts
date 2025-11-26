import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY || "")

export interface FileSearchStore {
  name: string
  displayName: string
}

export interface SearchResult {
  text: string
  relevance: number
}

// The File Search API is only available through the SDK, not via REST endpoints

// Create or get a file search store using the SDK
export async function createOrGetFileSearchStore(displayName: string): Promise<FileSearchStore> {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/fileSearchStores`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GOOGLE_GENERATIVE_AI_API_KEY || "",
      },
      body: JSON.stringify({
        displayName: displayName,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("[v0] API Error:", response.status, errorText)
      throw new Error(`Failed to create store: ${response.status}`)
    }

    const data = await response.json()
    console.log("[v0] Created file search store:", data.name)
    return {
      name: data.name,
      displayName: data.displayName || displayName,
    }
  } catch (error) {
    console.error("[v0] Error in createOrGetFileSearchStore:", error)
    throw error
  }
}

// Upload file to file search store
export async function uploadFileToSearchStore(
  fileSearchStoreName: string,
  fileName: string,
  fileContent: string,
): Promise<void> {
  try {
    const blob = new Blob([fileContent], { type: "text/plain" })

    // First, upload the file using the Files API
    const fileFormData = new FormData()
    fileFormData.append("file", blob, fileName)

    const uploadResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/files/upload`, {
      method: "POST",
      headers: {
        "x-goog-api-key": process.env.GOOGLE_GENERATIVE_AI_API_KEY || "",
      },
      body: fileFormData,
    })

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text()
      console.error("[v0] File upload error:", uploadResponse.status, errorText)
      throw new Error(`Failed to upload file: ${uploadResponse.status}`)
    }

    const uploadedFile = await uploadResponse.json()
    console.log("[v0] File uploaded:", uploadedFile.file?.name)

    // Now import the file to the file search store
    const importResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/${fileSearchStoreName}/files:import`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GOOGLE_GENERATIVE_AI_API_KEY || "",
        },
        body: JSON.stringify({
          fileName: uploadedFile.file.name,
        }),
      },
    )

    if (!importResponse.ok) {
      const errorText = await importResponse.text()
      console.error("[v0] File import error:", importResponse.status, errorText)
      throw new Error(`Failed to import file: ${importResponse.status}`)
    }

    const importResult = await importResponse.json()
    console.log("[v0] File imported to store:", importResult)

    // Wait for operation to complete
    if (importResult.name) {
      await waitForOperation(importResult.name)
    }
  } catch (error) {
    console.error("[v0] Error in uploadFileToSearchStore:", error)
    throw error
  }
}

// Helper to wait for operation completion
async function waitForOperation(operationName: string, maxWaitTime = 300000) {
  const startTime = Date.now()
  while (Date.now() - startTime < maxWaitTime) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${operationName}`, {
        headers: {
          "x-goog-api-key": process.env.GOOGLE_GENERATIVE_AI_API_KEY || "",
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.done) {
          return data
        }
      }
    } catch (error) {
      console.error("[v0] Error checking operation status:", error)
    }

    // Wait 2 seconds before checking again
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }

  throw new Error("Operation timeout")
}

// Query the file search store
export async function queryFileSearchStore(fileSearchStoreName: string, query: string): Promise<SearchResult[]> {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${fileSearchStoreName}:search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GOOGLE_GENERATIVE_AI_API_KEY || "",
      },
      body: JSON.stringify({
        query: query,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("[v0] Search error:", response.status, errorText)
      throw new Error(`Failed to search store: ${response.status}`)
    }

    const results = await response.json()
    console.log("[v0] Search results:", results)

    // Transform results to our format
    return (results.results || []).map((result: any) => ({
      text: result.chunkData?.content || result.content || "",
      relevance: result.relevanceScore || 0,
    }))
  } catch (error) {
    console.error("[v0] Error in queryFileSearchStore:", error)
    throw error
  }
}

// Delete file search store
export async function deleteFileSearchStore(fileSearchStoreName: string): Promise<void> {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${fileSearchStoreName}`, {
      method: "DELETE",
      headers: {
        "x-goog-api-key": process.env.GOOGLE_GENERATIVE_AI_API_KEY || "",
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("[v0] Delete error:", response.status, errorText)
      throw new Error(`Failed to delete store: ${response.status}`)
    }

    console.log("[v0] File search store deleted")
  } catch (error) {
    console.error("[v0] Error in deleteFileSearchStore:", error)
    throw error
  }
}
