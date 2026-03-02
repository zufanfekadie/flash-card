"use client"

import { useMemo } from "react"
import {
  BarChart3,
  Target,
  Flame,
  Clock,
  BookOpen,
  TrendingUp,
  GraduationCap,
  X,
} from "lucide-react"
import type { UserStats, Deck } from "@/lib/flashcard-data"

interface StatsDashboardProps {
  stats: UserStats
  decks: Deck[]
  onClose: () => void
}

function StatCard({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: string | number; color: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card/60 p-4">
      <div className="flex items-center gap-2">
        <Icon className={`h-4 w-4 ${color}`} />
        <span className="text-xs text-muted-foreground uppercase tracking-wider">{label}</span>
      </div>
      <span className="text-2xl font-bold text-foreground">{value}</span>
    </div>
  )
}

function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000)
  if (totalSec < 60) return `${totalSec}s`
  const min = Math.floor(totalSec / 60)
  if (min < 60) return `${min}m`
  const hr = Math.floor(min / 60)
  return `${hr}h ${min % 60}m`
}

export function StatsDashboard({ stats, decks, onClose }: StatsDashboardProps) {
  const accuracy = stats.totalCardsStudied > 0
    ? Math.round((stats.totalCorrectAnswers / stats.totalCardsStudied) * 100)
    : 0

  // Weekly progress (last 7 days)
  const weeklyData = useMemo(() => {
    const days: { label: string; count: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = d.toISOString().split("T")[0]
      const dayLabel = d.toLocaleDateString("en", { weekday: "short" })
      const count = stats.sessions.filter((s) => s.date === key).reduce((a, s) => a + s.cardsStudied, 0)
      days.push({ label: dayLabel, count })
    }
    return days
  }, [stats.sessions])

  const maxWeekly = Math.max(...weeklyData.map((d) => d.count), 1)

  // Topic breakdown from decks
  const topicBreakdown = useMemo(() => {
    const topics: Record<string, { total: number; mastered: number }> = {}
    decks.forEach((deck) =>
      deck.cards.forEach((card) => {
        if (!topics[card.topic]) topics[card.topic] = { total: 0, mastered: 0 }
        topics[card.topic].total++
        if (card.masteryStatus === "mastered") topics[card.topic].mastered++
      })
    )
    return Object.entries(topics).sort((a, b) => b[1].total - a[1].total).slice(0, 8)
  }, [decks])

  // Heatmap (last 12 weeks)
  const heatmapData = useMemo(() => {
    const grid: { date: string; count: number }[] = []
    for (let i = 83; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = d.toISOString().split("T")[0]
      const count = stats.sessions.filter((s) => s.date === key).reduce((a, s) => a + s.cardsStudied, 0)
      grid.push({ date: key, count })
    }
    return grid
  }, [stats.sessions])

  const maxHeatmap = Math.max(...heatmapData.map((d) => d.count), 1)

  // Mastery distribution
  const masteryDist = useMemo(() => {
    const dist = { new: 0, learning: 0, reviewing: 0, mastered: 0 }
    decks.forEach((d) => d.cards.forEach((c) => { dist[c.masteryStatus]++ }))
    return dist
  }, [decks])

  const totalCards = masteryDist.new + masteryDist.learning + masteryDist.reviewing + masteryDist.mastered

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-bold text-foreground">Analytics</h2>
        </div>
        <button onClick={onClose} className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors" aria-label="Close stats">
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Key stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon={BookOpen} label="Studied" value={stats.totalCardsStudied} color="text-primary" />
        <StatCard icon={Target} label="Accuracy" value={`${accuracy}%`} color="text-emerald-400" />
        <StatCard icon={Flame} label="Streak" value={`${stats.currentStreak}d`} color="text-amber-400" />
        <StatCard icon={Clock} label="Time" value={formatTime(stats.totalStudyTime)} color="text-muted-foreground" />
      </div>

      {/* Weekly progress chart */}
      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Weekly Progress</h3>
        </div>
        <div className="flex items-end justify-between gap-2 h-24">
          {weeklyData.map((day) => (
            <div key={day.label} className="flex flex-1 flex-col items-center gap-1">
              <div className="relative w-full flex justify-center">
                <div
                  className="w-full max-w-8 rounded-t-md bg-primary/20 transition-all duration-500"
                  style={{ height: `${Math.max((day.count / maxWeekly) * 80, 4)}px` }}
                >
                  {day.count > 0 && (
                    <div
                      className="absolute bottom-0 w-full max-w-8 rounded-t-md bg-primary transition-all duration-500"
                      style={{ height: `${(day.count / maxWeekly) * 80}px` }}
                    />
                  )}
                </div>
              </div>
              <span className="text-[10px] text-muted-foreground">{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Mastery distribution */}
      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <div className="flex items-center gap-2 mb-4">
          <GraduationCap className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Mastery Distribution</h3>
        </div>
        {totalCards > 0 && (
          <div className="flex h-3 w-full rounded-full overflow-hidden mb-3">
            <div className="bg-muted-foreground/30 transition-all" style={{ width: `${(masteryDist.new / totalCards) * 100}%` }} />
            <div className="bg-amber-400 transition-all" style={{ width: `${(masteryDist.learning / totalCards) * 100}%` }} />
            <div className="bg-primary transition-all" style={{ width: `${(masteryDist.reviewing / totalCards) * 100}%` }} />
            <div className="bg-emerald-400 transition-all" style={{ width: `${(masteryDist.mastered / totalCards) * 100}%` }} />
          </div>
        )}
        <div className="grid grid-cols-4 gap-2 text-center">
          {[
            { label: "New", count: masteryDist.new, color: "text-muted-foreground" },
            { label: "Learning", count: masteryDist.learning, color: "text-amber-400" },
            { label: "Reviewing", count: masteryDist.reviewing, color: "text-primary" },
            { label: "Mastered", count: masteryDist.mastered, color: "text-emerald-400" },
          ].map((m) => (
            <div key={m.label} className="flex flex-col items-center gap-0.5">
              <span className={`text-sm font-bold ${m.color}`}>{m.count}</span>
              <span className="text-[10px] text-muted-foreground">{m.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Topic breakdown */}
      {topicBreakdown.length > 0 && (
        <div className="rounded-2xl border border-border bg-card/60 p-5">
          <h3 className="text-sm font-semibold text-foreground mb-3">Topic Breakdown</h3>
          <div className="flex flex-col gap-2">
            {topicBreakdown.map(([topic, data]) => (
              <div key={topic} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-28 truncate">{topic}</span>
                <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary/60 transition-all duration-500"
                    style={{ width: `${(data.mastered / data.total) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground tabular-nums">{data.mastered}/{data.total}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Study heatmap */}
      <div className="rounded-2xl border border-border bg-card/60 p-5">
        <h3 className="text-sm font-semibold text-foreground mb-3">Study Heatmap</h3>
        <div className="grid grid-cols-12 gap-1">
          {heatmapData.map((day) => {
            const intensity = day.count > 0 ? Math.max(0.15, day.count / maxHeatmap) : 0
            return (
              <div
                key={day.date}
                className="aspect-square rounded-sm"
                style={{
                  backgroundColor: day.count > 0
                    ? `oklch(0.62 0.19 255 / ${intensity})`
                    : "oklch(0.22 0.015 260)",
                }}
                title={`${day.date}: ${day.count} cards`}
              />
            )
          })}
        </div>
        <div className="flex items-center gap-2 mt-2 justify-end">
          <span className="text-[10px] text-muted-foreground">Less</span>
          {[0, 0.25, 0.5, 0.75, 1].map((i) => (
            <div
              key={i}
              className="h-2.5 w-2.5 rounded-sm"
              style={{
                backgroundColor: i === 0 ? "oklch(0.22 0.015 260)" : `oklch(0.62 0.19 255 / ${i})`,
              }}
            />
          ))}
          <span className="text-[10px] text-muted-foreground">More</span>
        </div>
      </div>
    </div>
  )
}
