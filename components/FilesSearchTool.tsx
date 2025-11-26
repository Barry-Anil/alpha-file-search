"use client";

import { useState, useEffect } from "react";

interface FileInfo {
  name: string;
  displayName: string;
  uri: string;
  mimeType: string;
  sizeBytes: string;
}

export default function FileSearchTool() {
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const res = await fetch("/api/files");
      const data = await res.json();
      if (data.success) {
        setFiles(data.files);
      }
    } catch (error) {
      console.error("Error fetching files:", error);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        alert("File uploaded successfully!");
        fetchFiles();
      } else {
        alert("Upload failed: " + data.error);
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSearch = async () => {
    if (!query.trim()) {
      alert("Please enter a search query");
      return;
    }

    setLoading(true);
    setResult("");

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query,
          fileUris: selectedFiles.length > 0 ? selectedFiles : undefined,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setResult(data.result);
      } else {
        alert("Search failed: " + data.error);
      }
    } catch (error) {
      console.error("Search error:", error);
      alert("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFile = async (fileName: string) => {
    if (!confirm("Are you sure you want to delete this file?")) return;

    try {
      const res = await fetch("/api/files", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ fileName }),
      });

      const data = await res.json();
      if (data.success) {
        alert("File deleted successfully");
        fetchFiles();
        setSelectedFiles(selectedFiles.filter((uri) => !fileName.includes(uri)));
      } else {
        alert("Delete failed: " + data.error);
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Delete failed");
    }
  };

  const toggleFileSelection = (uri: string) => {
    setSelectedFiles((prev) =>
      prev.includes(uri)
        ? prev.filter((u) => u !== uri)
        : [...prev, uri]
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-3xl font-bold mb-6">Gemini File Search</h1>

        {/* Upload Section */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Upload Files</h2>
          <div className="flex items-center gap-4">
            <input
              type="file"
              onChange={handleFileUpload}
              disabled={uploading}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            {uploading && <span className="text-blue-600">Uploading...</span>}
          </div>
        </div>

        {/* Files List */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">
            Your Files ({files.length})
          </h2>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {files.length === 0 ? (
              <p className="text-gray-500">No files uploaded yet</p>
            ) : (
              files.map((file) => (
                <div
                  key={file.name}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selectedFiles.includes(file.uri)}
                      onChange={() => toggleFileSelection(file.uri)}
                      className="h-4 w-4"
                    />
                    <div>
                      <p className="font-medium">{file.displayName}</p>
                      <p className="text-sm text-gray-500">
                        {file.mimeType} • {(parseInt(file.sizeBytes) / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteFile(file.name)}
                    className="text-red-600 hover:text-red-800 text-sm font-medium"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
          {selectedFiles.length > 0 && (
            <p className="text-sm text-gray-600 mt-2">
              {selectedFiles.length} file(s) selected for search
            </p>
          )}
        </div>

        {/* Search Section */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Search Files</h2>
          <div className="space-y-4">
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter your search query..."
              className="w-full text-black p-3 border rounded-lg h-32 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleSearch}
              disabled={loading || files.length === 0}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </div>
        </div>

        {/* Results Section */}
        {result && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4">Results</h2>
            <div className="p-4 bg-gray-50 rounded-lg border whitespace-pre-wrap">
              {result}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}