"use client"

interface ProgressBarProps {
  current: number
  total: number
  viewedCount: number
  masteredCount: number
}

export function ProgressBar({ current, total, viewedCount, masteredCount }: ProgressBarProps) {
  const viewedPct = total > 0 ? (viewedCount / total) * 100 : 0
  const masteredPct = total > 0 ? (masteredCount / total) * 100 : 0

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-muted-foreground">
          Card {current + 1} of {total}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">
            {viewedCount} studied
          </span>
          <span className="text-xs text-emerald-400">
            {masteredCount} mastered
          </span>
        </div>
      </div>
      <div className="relative h-1.5 w-full rounded-full bg-secondary overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-primary/40 transition-all duration-700 ease-out"
          style={{ width: `${viewedPct}%` }}
        />
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-primary transition-all duration-700 ease-out"
          style={{ width: `${masteredPct}%` }}
        />
      </div>
    </div>
  )
}
