"use client"

import { Trophy, RotateCcw, BarChart3 } from "lucide-react"

interface CompletionMessageProps {
  total: number
  correctCount: number
  onRestart: () => void
  onViewStats: () => void
}

export function CompletionMessage({ total, correctCount, onRestart, onViewStats }: CompletionMessageProps) {
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
        <Trophy className="h-10 w-10 text-primary" />
      </div>
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground mb-2 text-balance">
          Deck Complete!
        </h2>
        <p className="text-muted-foreground leading-relaxed">
          {"You reviewed all"} {total} {"cards with"} {accuracy}% {"accuracy."}
        </p>
      </div>
      <div className="grid grid-cols-3 gap-4 w-full max-w-sm">
        <div className="flex flex-col items-center gap-1 rounded-xl bg-secondary p-3">
          <span className="text-lg font-bold text-foreground">{total}</span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Cards</span>
        </div>
        <div className="flex flex-col items-center gap-1 rounded-xl bg-secondary p-3">
          <span className="text-lg font-bold text-emerald-400">{correctCount}</span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Correct</span>
        </div>
        <div className="flex flex-col items-center gap-1 rounded-xl bg-secondary p-3">
          <span className="text-lg font-bold text-primary">{accuracy}%</span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Accuracy</span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={onRestart}
          className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all duration-200 hover:brightness-110 hover:shadow-md hover:shadow-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
          aria-label="Start over"
        >
          <RotateCcw className="h-4 w-4" />
          Study Again
        </button>
        <button
          onClick={onViewStats}
          className="flex items-center gap-2 rounded-xl border border-border bg-secondary px-6 py-3 text-sm font-semibold text-secondary-foreground transition-all duration-200 hover:bg-secondary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
          aria-label="View stats"
        >
          <BarChart3 className="h-4 w-4" />
          View Stats
        </button>
      </div>
    </div>
  )
}
