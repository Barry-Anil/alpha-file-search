import { pipeline, env } from "@xenova/transformers";

let embeddingPipeline: any | null = null;

async function getEmbeddingPipeline() {
  if (!embeddingPipeline) {
    console.log("🧠 Loading local embedding model (Xenova/all-MiniLM-L6-v2)...");
    embeddingPipeline = await pipeline(
      "feature-extraction",
      "Xenova/all-MiniLM-L6-v2"
    );
    console.log("✅ Local embedding model loaded");
  }
  return embeddingPipeline;
}

export async function embedText(text: string): Promise<number[]> {
  const extractor = await getEmbeddingPipeline();

  const output = await extractor(text, {
    pooling: "mean",
    normalize: true,
  });

  return Array.from(output.data as Float32Array);
}
