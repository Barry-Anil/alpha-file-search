"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useEffect, useState } from "react"
import { FileText, Database, Layers, Search, CheckCircle2, BrainCircuit } from "lucide-react"
import { cn } from "@/lib/utils"

interface ProcessingViewProps {
  onComplete: () => void
}

const steps = [
  {
    id: 0,
    title: "Semantic Chunking",
    description: "Breaking down documents into meaningful paragraphs to understand the context.",
    status: "Handled by me for you, AlPha.",
    icon: FileText,
  },
  {
    id: 1,
    title: "Document Embedding",
    description: "Converting text into numerical vectors so I can analyze the content.",
    status: "I'm processing this for you, AlPha.",
    icon: BrainCircuit,
  },
  {
    id: 2,
    title: "Vector Indexing",
    description: "Organizing text vectors into a searchable map for efficient retrieval.",
    status: "Building the index for you, AlPha.",
    icon: Database,
  },
  {
    id: 3,
    title: "Layered Retrieval",
    description: "Searching through all document layers to find the most relevant information.",
    status: "Searching your files for you, AlPha.",
    icon: Layers,
  },
  {
    id: 4,
    title: "Context Optimization",
    description: "Refining the search results to provide the most accurate answer.",
    status: "Optimizing context for you, AlPha.",
    icon: Search,
  },
  {
    id: 5,
    title: "Finalizing",
    description: "Preparing the chat interface for your interaction.",
    status: "Almost there, AlPha!",
    icon: CheckCircle2,
  },
  {
    id: 6,
    title: "Ready!",
    description: "Your documents are processed and we're ready for our chat.",
    status: "All set for you, AlPha!",
    icon: CheckCircle2,
  },
]

export function ProcessingView({ onComplete }: ProcessingViewProps) {
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    if (currentStep < steps.length - 1) {
      const timer = setTimeout(() => {
        setCurrentStep((prev) => prev + 1)
      }, 2000) // 2 seconds per step for effect
      return () => clearTimeout(timer)
    } else {
      const timer = setTimeout(() => {
        onComplete()
      }, 1500)
      return () => clearTimeout(timer)
    }
  }, [currentStep, onComplete])

  const step = steps[currentStep]
  const Icon = step.icon
  const progress = (currentStep / (steps.length - 1)) * 100

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] w-full max-w-md mx-auto p-6">
      <AnimatePresence mode="wait">
        <motion.div
          key={step.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="flex flex-col items-center text-center space-y-8"
        >
          {/* Icon Container */}
          <div className="relative">
            <div className="absolute inset-0 bg-cyan-500/20 blur-2xl rounded-full" />
            <div className="relative h-24 w-24 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-center backdrop-blur-xl shadow-2xl">
              {currentStep === steps.length - 1 ? (
                <div className="h-12 w-12 rounded-full bg-green-500/20 flex items-center justify-center border border-green-500/50">
                  <Icon className="h-6 w-6 text-green-400" />
                </div>
              ) : (
                <div className="relative">
                  {/* Scanning line animation for the icon */}
                  <motion.div
                    className="absolute inset-0 bg-linear-to-b from-transparent via-cyan-500/20 to-transparent h-full w-full"
                    animate={{ top: ["-100%", "100%"] }}
                    transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                  />
                  <Icon className="h-10 w-10 text-cyan-400" />
                  {/* Dashed lines decoration */}
                  <div className="absolute -top-4 -left-4 w-full h-full border-t border-dashed border-purple-500/30" />
                  <div className="absolute -bottom-4 -right-4 w-full h-full border-b border-dashed border-purple-500/30" />
                </div>
              )}
            </div>
          </div>

          {/* Text Content */}
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight text-white">{step.title}</h2>
            <p className="text-slate-400 max-w-xs mx-auto leading-relaxed">{step.description}</p>
          </div>

          {/* Status Text */}
          <p
            className={cn(
              "font-medium text-sm tracking-wide",
              currentStep === steps.length - 1 ? "text-green-400" : "text-cyan-400",
            )}
          >
            {step.status}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Progress Bar */}
      <div className="w-full mt-12 space-y-4">
        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
          <motion.div
            className="h-full bg-linear-to-r from-purple-500 to-cyan-500"
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <p className="text-center text-xs text-slate-600 font-mono">
          {currentStep} / {steps.length - 1}
        </p>
      </div>
    </div>
  )
}
