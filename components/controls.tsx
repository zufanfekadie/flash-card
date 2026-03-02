"use client"

import { ChevronLeft, ChevronRight, Shuffle, RotateCcw } from "lucide-react"
import type { Difficulty } from "@/lib/flashcard-data"

interface ControlsProps {
  isFlipped: boolean
  onFlip: () => void
  onNext: () => void
  onPrev: () => void
  onShuffle: () => void
  onDifficulty: (d: Difficulty) => void
  isFirst: boolean
  isLast: boolean
}

const difficultyButtons: { key: Difficulty; label: string; shortcut: string; color: string }[] = [
  { key: "again", label: "Again", shortcut: "1", color: "bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20" },
  { key: "hard", label: "Hard", shortcut: "2", color: "bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20" },
  { key: "good", label: "Good", shortcut: "3", color: "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20" },
  { key: "easy", label: "Easy", shortcut: "4", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20" },
]

export function Controls({
  isFlipped,
  onFlip,
  onNext,
  onPrev,
  onShuffle,
  onDifficulty,
  isFirst,
  isLast,
}: ControlsProps) {
  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-2xl mx-auto">
      {!isFlipped ? (
        <button
          onClick={onFlip}
          className="w-full rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-all duration-200 hover:brightness-110 hover:shadow-md hover:shadow-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]"
          aria-label="Reveal answer"
        >
          Reveal Answer
        </button>
      ) : (
        <div className="w-full flex flex-col gap-3">
          <p className="text-xs text-center text-muted-foreground font-medium uppercase tracking-wider">How well did you know this?</p>
          <div className="grid grid-cols-4 gap-2">
            {difficultyButtons.map((btn) => (
              <button
                key={btn.key}
                onClick={() => onDifficulty(btn.key)}
                className={`flex flex-col items-center gap-1 rounded-xl border px-3 py-3 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] ${btn.color}`}
                aria-label={`Rate as ${btn.label}`}
              >
                <span className="font-semibold">{btn.label}</span>
                <kbd className="rounded border border-current/20 bg-background/20 px-1.5 py-0.5 font-mono text-[10px] opacity-60">{btn.shortcut}</kbd>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 w-full">
        <button
          onClick={onPrev}
          disabled={isFirst}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground transition-all duration-200 hover:bg-secondary/80 hover:border-muted-foreground/30 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-secondary disabled:hover:border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
          aria-label="Previous card"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        <button
          onClick={onShuffle}
          className="flex items-center justify-center gap-2 rounded-xl border border-border bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground transition-all duration-200 hover:bg-secondary/80 hover:border-muted-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
          aria-label="Shuffle cards"
        >
          <Shuffle className="h-4 w-4" />
        </button>

        <button
          onClick={onNext}
          disabled={isLast}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground transition-all duration-200 hover:bg-secondary/80 hover:border-muted-foreground/30 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-secondary disabled:hover:border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
          aria-label="Next card"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <kbd className="rounded-md border border-border bg-secondary px-2 py-0.5 font-mono text-[10px]">Space</kbd>
          flip
        </span>
        <span className="flex items-center gap-1.5">
          <kbd className="rounded-md border border-border bg-secondary px-2 py-0.5 font-mono text-[10px]">
            <RotateCcw className="inline h-2.5 w-2.5" />
          </kbd>
          navigate
        </span>
        {isFlipped && (
          <span className="flex items-center gap-1.5">
            <kbd className="rounded-md border border-border bg-secondary px-2 py-0.5 font-mono text-[10px]">1-4</kbd>
            rate
          </span>
        )}
      </div>
    </div>
  )
}
