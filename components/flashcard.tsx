"use client"

import { useState, useRef, useCallback } from "react"
import type { FlashcardItem, MasteryStatus } from "@/lib/flashcard-data"

interface FlashcardProps {
  card: FlashcardItem
  isFlipped: boolean
  onFlip: () => void
}

const masteryColors: Record<MasteryStatus, { bg: string; text: string; label: string }> = {
  new: { bg: "bg-muted-foreground/10", text: "text-muted-foreground", label: "New" },
  learning: { bg: "bg-amber-500/10", text: "text-amber-400", label: "Learning" },
  reviewing: { bg: "bg-primary/10", text: "text-primary", label: "Reviewing" },
  mastered: { bg: "bg-emerald-500/10", text: "text-emerald-400", label: "Mastered" },
}

export function Flashcard({ card, isFlipped, onFlip }: FlashcardProps) {
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  const mastery = masteryColors[card.masteryStatus]

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX)
  }, [])

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStart === null) return
      const diff = e.changedTouches[0].clientX - touchStart
      if (Math.abs(diff) < 30) {
        onFlip()
      }
      setTouchStart(null)
    },
    [touchStart, onFlip]
  )

  return (
    <div
      ref={cardRef}
      className="w-full max-w-2xl mx-auto cursor-pointer"
      style={{ perspective: "1200px" }}
      onClick={onFlip}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      role="button"
      tabIndex={0}
      aria-label={isFlipped ? "Showing answer. Click to show question." : "Showing question. Click to reveal answer."}
      onKeyDown={(e) => {
        if (e.key === "Enter") onFlip()
      }}
    >
      <div
        className="relative w-full transition-transform duration-600 ease-in-out"
        style={{
          transformStyle: "preserve-3d",
          transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
          transitionDuration: "600ms",
        }}
      >
        {/* Front - Question */}
        <div
          className="w-full rounded-2xl border border-border/60 bg-card/80 p-8 md:p-12 shadow-xl shadow-primary/5 backdrop-blur-sm"
          style={{ backfaceVisibility: "hidden" }}
        >
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              {card.topic}
            </span>
            <span className={`inline-flex items-center rounded-full ${mastery.bg} px-2.5 py-0.5 text-[10px] font-semibold ${mastery.text} uppercase tracking-wider`}>
              {mastery.label}
            </span>
            {card.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground">
                {tag}
              </span>
            ))}
          </div>
          <p className="text-xl md:text-2xl font-medium leading-relaxed text-card-foreground text-balance">
            {card.question}
          </p>
          <div className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 15l-6-6M9 15l6-6" />
            </svg>
            <span>Click or press Space to reveal</span>
          </div>
        </div>

        {/* Back - Answer */}
        <div
          className="absolute inset-0 w-full rounded-2xl border border-primary/30 bg-card/80 p-8 md:p-12 shadow-xl shadow-primary/10 backdrop-blur-sm"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <div className="flex items-center gap-2 mb-6">
            <span className="inline-flex items-center rounded-full bg-primary/20 px-3 py-1 text-xs font-medium text-primary">
              {card.topic}
            </span>
            <span className="text-xs text-primary font-medium">Answer</span>
          </div>
          <div className="text-lg md:text-xl leading-relaxed text-card-foreground whitespace-pre-wrap">
            {card.answer}
          </div>
          <div className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 15l-6-6M9 15l6-6" />
            </svg>
            <span>Rate your recall below</span>
          </div>
        </div>
      </div>
    </div>
  )
}
