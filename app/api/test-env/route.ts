// Removed unused import 'GoogleGenerativeAI'

export async function GET() {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY
  return Response.json({
    hasApiKey: !!apiKey,
    apiKeyLength: apiKey?.length || 0,
    apiKeyPrefix: apiKey?.substring(0, 10) + "...",
    nodeEnv: process.env.NODE_ENV,
    allEnvKeys: Object.keys(process.env).filter(k => 
      k.includes('GEMINI') || 
      k.includes('GOOGLE') || 
      k.includes('AI')
    )
  })
}