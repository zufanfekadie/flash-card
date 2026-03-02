"use client"

import { useState } from "react"
import { Sparkles, Plus, X, Wand2 } from "lucide-react"
import type { Deck, FlashcardItem } from "@/lib/flashcard-data"
import { createCard } from "@/lib/flashcard-data"

interface AIGeneratorProps {
  activeDeck: Deck | null
  onAddCards: (cards: FlashcardItem[]) => void
  onClose: () => void
}

// Mock AI card generation
function generateMockCards(topic: string): FlashcardItem[] {
  const mockData: Record<string, { q: string; a: string }[]> = {
    default: [
      { q: `What is the core principle of ${topic}?`, a: `The core principle of ${topic} involves understanding its fundamental building blocks and how they interact to solve problems efficiently.` },
      { q: `What are common applications of ${topic}?`, a: `${topic} is widely used in software engineering, data analysis, and system design. It helps optimize performance and maintainability.` },
      { q: `What are the trade-offs when using ${topic}?`, a: `The main trade-offs include complexity vs. simplicity, memory vs. speed, and flexibility vs. type safety. Choose based on your specific use case.` },
    ],
  }

  const cards = (mockData[topic.toLowerCase()] || mockData.default).map((item) =>
    createCard(item.q, item.a, topic, ["ai-generated"])
  )
  return cards
}

export function AIGenerator({ activeDeck, onAddCards, onClose }: AIGeneratorProps) {
  const [topic, setTopic] = useState("")
  const [preview, setPreview] = useState<FlashcardItem[]>([])
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerate = () => {
    if (!topic.trim()) return
    setIsGenerating(true)
    // Simulate generation delay
    setTimeout(() => {
      setPreview(generateMockCards(topic.trim()))
      setIsGenerating(false)
    }, 1200)
  }

  const handleAddAll = () => {
    onAddCards(preview)
    setPreview([])
    setTopic("")
  }

  return (
    <div className="w-full max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="rounded-2xl border border-border bg-card/80 backdrop-blur-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">AI Card Generator</h2>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors" aria-label="Close generator">
            <X className="h-5 w-5" />
          </button>
        </div>

        {activeDeck ? (
          <p className="text-xs text-muted-foreground mb-4">
            Generating cards for <span className="font-semibold text-foreground">{activeDeck.name}</span>
          </p>
        ) : (
          <p className="text-xs text-amber-400 mb-4">Select a deck first to add generated cards.</p>
        )}

        <div className="flex items-center gap-2 mb-4">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter a topic (e.g. Binary Trees, Sorting)..."
            className="flex-1 rounded-xl border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            onKeyDown={(e) => {
              if (e.key === "Enter") handleGenerate()
            }}
          />
          <button
            onClick={handleGenerate}
            disabled={!topic.trim() || isGenerating}
            className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
          >
            <Wand2 className={`h-4 w-4 ${isGenerating ? "animate-spin" : ""}`} />
            {isGenerating ? "Generating..." : "Generate"}
          </button>
        </div>

        {/* Preview cards */}
        {preview.length > 0 && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{preview.length} cards generated</span>
              <button
                onClick={handleAddAll}
                disabled={!activeDeck}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <Plus className="h-3 w-3" />
                Add All to Deck
              </button>
            </div>
            {preview.map((card) => (
              <div key={card.id} className="rounded-xl border border-border bg-secondary/60 p-4">
                <p className="text-sm font-medium text-foreground mb-2">{card.question}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{card.answer}</p>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">{card.topic}</span>
                  <span className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground">ai-generated</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
