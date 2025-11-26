// lib/qdrant.ts
import { QdrantClient } from "@qdrant/js-client-rest";
import { embedText } from "./local-embedding";

// ----------------------
// Qdrant client
// ----------------------
const qdrantClient = new QdrantClient({
  url: process.env.QDRANT_URL || "",
  apiKey: process.env.QDRANT_API_KEY || "",
});

if (!process.env.QDRANT_URL || !process.env.QDRANT_API_KEY) {
  console.warn("⚠️ QDRANT_URL or QDRANT_API_KEY is not set");
}

// ----------------------
// Types
// ----------------------
export type QdrantSearchResult = {
  score: number;
  text: string;
  fileName?: string;
  chunkIndex?: number;
};

// ----------------------
// Helper: ensure simple collection exists
// (single unnamed vector)
// ----------------------
async function ensureSimpleCollection(
  collectionName: string,
  vectorSize: number
) {
  try {
    const result = await qdrantClient.createCollection(collectionName, {
      vectors: {
        size: vectorSize,
        distance: "Cosine",
      },
    });

    console.log(
      `📚 Created Qdrant collection "${collectionName}" (size=${vectorSize})`,
      !!result
    );
  } catch (err: any) {
    const status = err?.response?.status ?? err?.status;

    // 409 = already exists → safe to ignore
    if (status === 409) {
      console.log(
        `ℹ️ Qdrant collection "${collectionName}" already exists, skipping create`
      );
      return;
    }

    console.error("❌ Error creating Qdrant collection:", err);
    throw err;
  }
}

// ----------------------
// INDEX: store chunks
// ----------------------
export async function indexDocumentInQdrant(params: {
  collectionName: string;
  fileName: string;
  chunks: string[];
}) {
  const { collectionName, fileName, chunks } = params;

  if (!chunks.length) return;

  // 1) Get embedding size from first chunk (local model)
  const firstEmbedding = await embedText(chunks[0]);
  const vectorSize = firstEmbedding.length;

  // 2) Ensure collection exists
  await ensureSimpleCollection(collectionName, vectorSize);

  // 3) Embed all chunks
  const embeddings = await Promise.all(chunks.map((c) => embedText(c)));

  // 4) Build Qdrant points
  //    IMPORTANT: use numeric IDs, Qdrant doesn't like arbitrary strings here
  const points = embeddings.map((vector, idx) => ({
    id: idx + 1, // ✅ simple integer id
    vector,      // ✅ 384-dim number[]
    payload: {
      text: chunks[idx],
      fileName,
      chunkIndex: idx,
    },
  }));

  console.log(
    `🔢 Prepared ${points.length} points for Qdrant (first vector dim=${points[0].vector.length})`
  );

  // 5) Upsert into Qdrant
  try {
    const result = await qdrantClient.upsert(collectionName, {
      wait: true,
      points,
    });

    console.log(
      `✅ Upserted ${points.length} points into Qdrant collection "${collectionName}"`,
      !!result
    );
  } catch (err: any) {
    console.error("❌ Qdrant upsert error (raw):", err);

    const data = err?.response?.data;
    if (data) {
      console.error(
        "❌ Qdrant upsert error data:",
        JSON.stringify(data, null, 2)
      );
    } else {
      console.error("❌ No response.data from Qdrant");
    }

    throw new Error(
      `Qdrant upsert failed: ${
        data?.status?.error || err?.message || "Bad Request"
      }`
    );
  }
}

// ----------------------
// SEARCH
// ----------------------
export async function searchQdrant(
  collectionName: string,
  query: string,
  limit = 5
): Promise<QdrantSearchResult[]> {
  const queryEmbedding = await embedText(query);

  try {
    const result: any = await qdrantClient.search(collectionName, {
      vector: queryEmbedding, // simple unnamed vector
      limit,
      with_payload: true,
    });

    return result.map((hit: any) => ({
      score: hit.score,
      text: hit.payload?.text as string,
      fileName: hit.payload?.fileName as string,
      chunkIndex: hit.payload?.chunkIndex as number,
    }));
  } catch (err: any) {
    console.error("❌ Qdrant search error:", err);
    const data = err?.response?.data;
    if (data) {
      console.error(
        "❌ Qdrant search error data:",
        JSON.stringify(data, null, 2)
      );
    }
    throw new Error(
      `Qdrant search failed: ${
        data?.status?.error || err?.message || "Unknown Qdrant search error"
      }`
    );
  }
}
