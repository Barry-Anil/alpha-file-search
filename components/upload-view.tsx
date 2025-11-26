"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Upload, FileText, Plus, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface UploadViewProps {
  onUploadStart: (files: File[]) => void
}

export function UploadView({ onUploadStart }: UploadViewProps) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      onUploadStart(files)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUploadStart(Array.from(e.target.files))
    }
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8 animate-fade-in">
      <div className="text-center mb-12 space-y-4">
        <h1 className="text-5xl md:text-6xl font-bold tracking-tighter">
          <span className="text-white">AlPha's </span>
          <span className="text-gradient">Gemini File Search</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
          Harness the power of generative AI to find answers within your documents instantly.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-12">
        {/* Upload Card */}
        <div className="space-y-6">
          <h3 className="text-xl font-semibold text-white">Upload Your Files</h3>
          <div
            className={cn(
              "border-2 border-dashed rounded-2xl p-10 transition-all duration-300 text-center cursor-pointer glass-card hover:border-cyan-500/50 group",
              isDragging ? "border-cyan-500 bg-cyan-500/10" : "border-white/10",
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform border border-white/10 group-hover:border-cyan-500/30">
              <Upload className="h-8 w-8 text-cyan-400" />
            </div>
            <h4 className="text-lg font-medium text-white mb-2">Drag & drop files here</h4>
            <p className="text-sm text-slate-500 mb-6">.pdf, .txt, .md</p>
            <Button variant="secondary" className="bg-white/10 hover:bg-white/20 text-white border-white/5">
              Or Browse
            </Button>
            <input
              type="file"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept=".pdf,.txt,.md"
            />
          </div>
        </div>

        {/* Configuration Card */}
        <div className="space-y-6">
          <h3 className="text-xl font-semibold text-white">Configuration</h3>
          <div className="glass-card rounded-2xl p-8 space-y-8 h-full">
            <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center shrink-0">
                <Check className="h-5 w-5 text-green-400" />
              </div>
              <div>
                <p className="text-green-400 font-medium">API Key Selected</p>
                <p className="text-xs text-green-500/60">You can now upload files and start your chat.</p>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-sm font-medium text-slate-400">Step 2: Add Files</p>
              <p className="text-xs text-slate-500">Upload files or try an example below.</p>
              <Button
                className="w-full h-12 text-base bg-linear-to-r from-purple-600 to-cyan-600 hover:opacity-90 transition-opacity"
                disabled={true}
              >
                Upload and Chat
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Examples Section */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/10"></div>
        </div>
        <div className="relative flex justify-center">
          <span className="bg-[#050508] px-4 text-sm text-slate-500 uppercase tracking-wider">Or</span>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-center text-slate-400 mb-6">Try an Example</h3>
        <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
          <button
            onClick={() => onUploadStart([new File([""], "vgeerp02.pdf", { type: "application/pdf" })])}
            className="flex items-center justify-between p-4 rounded-xl glass-card hover:bg-white/5 transition-colors text-left group border border-white/10 hover:border-purple-500/50"
          >
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-white/5 flex items-center justify-center group-hover:text-purple-400 transition-colors">
                <FileText className="h-5 w-5 text-slate-400" />
              </div>
              <div>
                <p className="font-medium text-white">vgeerp02.pdf</p>
                <p className="text-xs text-slate-500">PDF</p>
              </div>
            </div>
            <Plus className="h-5 w-5 text-slate-500 group-hover:text-purple-400" />
          </button>

          <button
            onClick={() => onUploadStart([new File([""], "LG Washer Manual.pdf", { type: "application/pdf" })])}
            className="flex items-center justify-between p-4 rounded-xl glass-card hover:bg-white/5 transition-colors text-left group border border-white/10 hover:border-cyan-500/50"
          >
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-white/5 flex items-center justify-center group-hover:text-cyan-400 transition-colors">
                <FileText className="h-5 w-5 text-slate-400" />
              </div>
              <div>
                <p className="font-medium text-white">LG Washer Manual</p>
                <p className="text-xs text-slate-500">PDF</p>
              </div>
            </div>
            <Plus className="h-5 w-5 text-slate-500 group-hover:text-cyan-400" />
          </button>
        </div>
      </div>
    </div>
  )
}
