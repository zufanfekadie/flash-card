"use client"

import { useState, useEffect } from "react"
import { Timer, TimerOff } from "lucide-react"

interface StudyTimerProps {
  isActive: boolean
  seconds: number
  onTimeUp: () => void
  isFlipped: boolean
}

export function StudyTimer({ isActive, seconds, onTimeUp, isFlipped }: StudyTimerProps) {
  const [timeLeft, setTimeLeft] = useState(seconds)

  useEffect(() => {
    setTimeLeft(seconds)
  }, [seconds, isFlipped])

  useEffect(() => {
    if (!isActive || isFlipped) return
    if (timeLeft <= 0) {
      onTimeUp()
      return
    }
    const interval = setInterval(() => {
      setTimeLeft((t) => t - 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [isActive, isFlipped, timeLeft, onTimeUp])

  if (!isActive) return null

  const pct = (timeLeft / seconds) * 100
  const isLow = timeLeft <= 5

  return (
    <div className="flex items-center gap-2 w-full max-w-2xl mx-auto">
      {isLow ? (
        <TimerOff className="h-4 w-4 text-red-400 animate-pulse" />
      ) : (
        <Timer className="h-4 w-4 text-muted-foreground" />
      )}
      <div className="flex-1 h-1 rounded-full bg-secondary overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-linear ${
            isLow ? "bg-red-400" : "bg-primary/60"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-xs font-mono tabular-nums ${isLow ? "text-red-400" : "text-muted-foreground"}`}>
        {timeLeft}s
      </span>
    </div>
  )
}
