import { NextRequest, NextResponse } from "next/server";
import { listFiles, deleteFile } from "@/lib/gemini-file-search";

// GET all files
export async function GET() {
  try {
    const files = await listFiles();
    
    return NextResponse.json({
      success: true,
      files: files ?? [],
    });
  } catch (error) {
    console.error("List files error:", error);
    // Try to extract a message in a type-safe way
    const errorMessage = (error instanceof Error && error.message)
      ? error.message
      : "Failed to list files";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

// DELETE a file
export async function DELETE(req: NextRequest) {
  try {
    const { fileName } = await req.json();

    if (!fileName) {
      return NextResponse.json(
        { error: "No file name provided" },
        { status: 400 }
      );
    }

    await deleteFile(fileName);

    return NextResponse.json({
      success: true,
      message: "File deleted successfully",
    });
  } catch (error) {
    console.error("Delete file error:", error);
    const errorMessage = (error instanceof Error && error.message)
      ? error.message
      : "Failed to delete file";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}