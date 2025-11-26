import { GoogleGenerativeAI } from "@google/generative-ai";
import { GoogleAIFileManager } from "@google/generative-ai/server";

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const fileManager = new GoogleAIFileManager(process.env.GEMINI_API_KEY!);

export interface UploadedFile {
  name: string;
  displayName: string;
  mimeType: string;
  sizeBytes: string;
  uri: string;
}

/**
 * Upload a file to Gemini
 */
export async function uploadFile(
  filePath: string,
  displayName: string,
  mimeType: string
): Promise<UploadedFile> {
  const uploadResponse = await fileManager.uploadFile(filePath, {
    mimeType,
    displayName,
  });

  // Fix: uploadResponse.file.displayName can be undefined, but UploadedFile expects string.
  // Ensure displayName is set to the provided displayName if missing.
  const uploadedFile = uploadResponse.file;
  return {
    name: uploadedFile.name,
    displayName: uploadedFile.displayName ?? displayName,
    mimeType: uploadedFile.mimeType,
    sizeBytes: uploadedFile.sizeBytes,
    uri: uploadedFile.uri,
  };
}

/**
 * Get file details
 */
export async function getFile(fileName: string) {
  const file = await fileManager.getFile(fileName);
  return file;
}

/**
 * List all uploaded files
 */
export async function listFiles() {
  const listFilesResponse = await fileManager.listFiles();
  return listFilesResponse.files;
}

/**
 * Delete a file
 */
export async function deleteFile(fileName: string) {
  await fileManager.deleteFile(fileName);
}

/**
 * Search through files using Gemini
 */
export async function searchFiles(
  query: string,
  fileUris: string[]
): Promise<string> {
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
  });

  const fileParts = fileUris.map(uri => ({
    fileData: {
      fileUri: uri,
      mimeType: "application/pdf", // Adjust based on your file types
    },
  }));

  const result = await model.generateContent([
    {
      text: query,
    },
    ...fileParts,
  ]);

  return result.response.text();
}

/**
 * Search with context from multiple files
 */
export async function searchWithContext(
  query: string,
  files: UploadedFile[]
): Promise<string> {
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
  });

  const fileParts = files.map(file => ({
    fileData: {
      fileUri: file.uri,
      mimeType: file.mimeType,
    },
  }));

  const prompt = `Based on the provided documents, answer the following query: ${query}`;

  const result = await model.generateContent([
    {
      text: prompt,
    },
    ...fileParts,
  ]);

  return result.response.text();
}