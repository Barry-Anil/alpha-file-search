import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir, readFile } from "fs/promises";
import { join } from "path";
import { indexDocumentInQdrant } from "@/lib/qdrant";

// ----------------------------
// Chunk function
// ----------------------------
function chunkText(text: string, chunkSize = 1000, overlap = 200): string[] {
  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    const chunk = text.slice(start, end).trim();
    if (chunk) chunks.push(chunk);
    start += chunkSize - overlap;
  }

  return chunks;
}

// ----------------------------
// POST handler
// ----------------------------
export async function POST(req: NextRequest) {
  try {
    // Validate that request is multipart/form-data
    let formData: FormData;
    try {
      formData = await req.formData();
    } catch (err) {
      console.error("❌ Could not read formData", err);
      return NextResponse.json(
        {
          error:
            "Invalid request. Must send multipart/form-data with a `file` field.",
        },
        { status: 400 }
      );
    }

    // Extract file
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json(
        { error: "No file provided. Expected field name: `file`." },
        { status: 400 }
      );
    }

    console.log(`📄 Received file: ${file.name}`);

    // ----------------------------
    // Save uploaded file locally
    // ----------------------------
    const buffer = Buffer.from(await file.arrayBuffer());
    const uploadsDir = join(process.cwd(), "uploads");
    await mkdir(uploadsDir, { recursive: true });

    const filePath = join(uploadsDir, file.name);
    await writeFile(filePath, buffer);

    console.log(`📁 File saved at: ${filePath}`);

    // ----------------------------
    // Read text from file
    // ----------------------------
    // For now: only text-based formats
    const rawText = await readFile(filePath, "utf-8");

    if (!rawText || rawText.length < 10) {
      return NextResponse.json(
        { error: "File contains no readable text." },
        { status: 400 }
      );
    }

    // ----------------------------
    // Chunk text
    // ----------------------------
    const chunks = chunkText(rawText);
    console.log(`📌 Chunked into ${chunks.length} vectors`);

    // ----------------------------
    // Index in Qdrant
    // ----------------------------
    await indexDocumentInQdrant({
      collectionName: "alpha_documents",
      fileName: file.name,
      chunks,
    });

    return NextResponse.json({
      success: true,
      message: "File successfully uploaded and indexed in Qdrant",
      fileName: file.name,
      totalChunks: chunks.length,
    });
  } catch (err) {
    console.error("🔥 Upload Route Error:", err);

    return NextResponse.json(
      {
        error:
          (typeof err === "object" && err !== null && "message" in err && typeof (err).message === "string"
            ? (err ).message
            : "Unexpected server error while uploading & indexing file."),
      },
      { status: 500 }
    );
  }
}
