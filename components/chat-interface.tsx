"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Send, Bot, User, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

interface ChatInterfaceProps {
  fileName?: string
  collectionName?: string
}

export function ChatInterface({ fileName = "vgeerp02.pdf", collectionName = "" }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Array<{ id: string; role: "user" | "assistant"; content: string }>>([
    {
      id: "welcome",
      role: "assistant",
      content: "Ready! I've analyzed the document. Ask me anything about it.",
    },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || !collectionName) return

    const userMessage = input.trim()
    setInput("")

    const newUserMessage = {
      id: Date.now().toString(),
      role: "user" as const,
      content: userMessage,
    }
    setMessages((prev) => [...prev, newUserMessage])
    setIsLoading(true)

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: userMessage,
          collectionName: collectionName,
          messages: [...messages, newUserMessage],
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to get response")
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let assistantMessage = ""
      const newAssistantMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant" as const,
        content: "",
      }

      setMessages((prev) => [...prev, newAssistantMessage])

      while (true) {
        const { done, value } = await reader!.read()
        if (done) break

        const chunk = decoder.decode(value)
        assistantMessage += chunk
        newAssistantMessage.content = assistantMessage

        setMessages((prev) => {
          const updated = [...prev]
          updated[updated.length - 1] = newAssistantMessage
          return updated
        })
      }
    } catch (error) {
      console.error("[v0] Chat error:", error)
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "Sorry, I encountered an error. Please try again.",
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const suggestions = [
    "What should I do if the device is not turning on?",
    "How do I reset the configuration?",
    "What are the safety warnings?",
  ]

  const handleReset = () => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: "Ready! I've analyzed the document. Ask me anything about it.",
      },
    ])
  }

  return (
    <div className="flex flex-col h-[85vh] w-full max-w-4xl mx-auto glass-card rounded-2xl border border-white/10 overflow-hidden animate-fade-in relative">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/20 backdrop-blur-md absolute top-0 left-0 right-0 z-10">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-purple-500/20 flex items-center justify-center border border-purple-500/30">
            <FileText className="h-5 w-5 text-purple-400" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider">Chatting with</p>
            <p className="text-sm font-medium text-white">{fileName}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="text-slate-400 hover:text-white hover:bg-white/5"
          onClick={handleReset}
        >
          New Chat
        </Button>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4 pt-20 pb-24">
        <div className="space-y-6 max-w-3xl mx-auto">
          {messages.map((m) => (
            <div key={m.id} className={cn("flex gap-4", m.role === "user" ? "justify-end" : "justify-start")}>
              {m.role === "assistant" && (
                <div className="h-8 w-8 rounded-full bg-cyan-500/20 flex items-center justify-center shrink-0 border border-cyan-500/30 mt-1">
                  <Bot className="h-4 w-4 text-cyan-400" />
                </div>
              )}

              <div
                className={cn(
                  "rounded-2xl p-4 max-w-[80%] text-sm leading-relaxed",
                  m.role === "user"
                    ? "bg-purple-600/20 text-purple-100 border border-purple-500/30 rounded-tr-none"
                    : "bg-white/5 text-slate-200 border border-white/10 rounded-tl-none",
                )}
              >
                {m.content}
              </div>

              {m.role === "user" && (
                <div className="h-8 w-8 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0 border border-purple-500/30 mt-1">
                  <User className="h-4 w-4 text-purple-400" />
                </div>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-4 justify-start animate-pulse">
              <div className="h-8 w-8 rounded-full bg-cyan-500/20 flex items-center justify-center shrink-0 border border-cyan-500/30 mt-1">
                <Bot className="h-4 w-4 text-cyan-400" />
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tl-none p-4 flex gap-1 items-center h-12">
                <div className="w-2 h-2 bg-cyan-400/50 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-cyan-400/50 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-cyan-400/50 rounded-full animate-bounce"></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#050508] via-[#050508] to-transparent pt-12">
        {messages.length === 1 && (
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2 max-w-3xl mx-auto scrollbar-hide">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => setInput(s)}
                className="whitespace-nowrap px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-slate-400 hover:bg-white/10 hover:text-cyan-400 hover:border-cyan-500/30 transition-all"
              >
                Try: "{s}"
              </button>
            ))}
          </div>
        )}

        <div className="max-w-3xl mx-auto relative">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a follow-up question..."
              className="h-14 pl-6 pr-16 rounded-full bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus-visible:ring-cyan-500/50 focus-visible:border-cyan-500/50 backdrop-blur-xl shadow-xl"
            />
            <Button
              type="submit"
              size="icon"
              disabled={isLoading || !input.trim()}
              className="absolute right-2 top-2 h-10 w-10 rounded-full bg-linear-to-r from-purple-600 to-cyan-600 text-white shadow-lg hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <p className="text-center mt-3 text-[10px] text-slate-600">
            Gemini can make mistakes. Please verify important information.
          </p>
        </div>
      </div>
    </div>
  )
}
