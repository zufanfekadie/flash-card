"use client"

import { useEffect, useState } from "react"
import {
  Sparkles,
  BookOpen,
  GraduationCap,
  Trophy,
  Flame,
  Zap,
  Target,
  Star,
  Crown,
  Lock,
} from "lucide-react"
import type { Achievement as AchievementType } from "@/lib/flashcard-data"

const iconMap: Record<string, React.ElementType> = {
  Sparkles, BookOpen, GraduationCap, Trophy, Flame, Zap, Target, Star, Crown,
}

interface AchievementBadgeProps {
  achievement: AchievementType & { unlockedAt: number | null }
}

export function AchievementBadge({ achievement }: AchievementBadgeProps) {
  const isUnlocked = achievement.unlockedAt !== null
  const Icon = iconMap[achievement.icon] || Star

  return (
    <div
      className={`flex items-center gap-3 rounded-xl border p-3 transition-all ${
        isUnlocked
          ? "border-primary/30 bg-primary/5"
          : "border-border bg-card/40 opacity-50"
      }`}
    >
      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${
        isUnlocked ? "bg-primary/20" : "bg-secondary"
      }`}>
        {isUnlocked ? (
          <Icon className="h-4.5 w-4.5 text-primary" />
        ) : (
          <Lock className="h-4 w-4 text-muted-foreground" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{achievement.name}</p>
        <p className="text-[10px] text-muted-foreground">{achievement.description}</p>
      </div>
    </div>
  )
}

// XP bar component for header
interface XpBarProps {
  xp: number
  level: number
  progress: { current: number; needed: number; percentage: number }
}

export function XpBar({ xp, level, progress }: XpBarProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5">
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/20">
          <span className="text-[10px] font-bold text-primary">{level}</span>
        </div>
        <span className="text-xs text-muted-foreground font-medium">{xp} XP</span>
      </div>
      <div className="h-1.5 w-20 rounded-full bg-secondary overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-all duration-700 ease-out"
          style={{ width: `${Math.min(progress.percentage, 100)}%` }}
        />
      </div>
    </div>
  )
}

// Level up celebration overlay
interface LevelUpProps {
  level: number
  onDismiss: () => void
}

export function LevelUpCelebration({ level, onDismiss }: LevelUpProps) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false)
      setTimeout(onDismiss, 300)
    }, 3000)
    return () => clearTimeout(timer)
  }, [onDismiss])

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm transition-opacity duration-300 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      onClick={onDismiss}
      role="dialog"
      aria-label="Level up celebration"
    >
      <div className="flex flex-col items-center gap-4 animate-in zoom-in-50 duration-500">
        {/* Animated rings */}
        <div className="relative">
          <div className="absolute inset-0 h-28 w-28 rounded-full bg-primary/20 animate-ping" />
          <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-primary/10 border-2 border-primary/30">
            <div className="flex flex-col items-center">
              <Star className="h-8 w-8 text-primary mb-1" />
              <span className="text-2xl font-black text-primary">{level}</span>
            </div>
          </div>
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold text-foreground">Level Up!</h2>
          <p className="text-sm text-muted-foreground">You reached level {level}</p>
        </div>
      </div>
    </div>
  )
}
