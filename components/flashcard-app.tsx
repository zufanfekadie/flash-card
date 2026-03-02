"use client"

import { useState, useCallback, useEffect, useMemo, useRef } from "react"
import {
  BookOpen,
  BarChart3,
  Settings,
  Sparkles,
  Trophy,
  Focus,
} from "lucide-react"
import { useDecks, useStats, useSettings } from "@/hooks/use-store"
import {
  calculateNextReview,
  getXpForDifficulty,
  getLevelFromXp,
  getXpProgress,
  ACHIEVEMENTS,
} from "@/lib/flashcard-data"
import type { Difficulty, FlashcardItem } from "@/lib/flashcard-data"
import { ProgressBar } from "@/components/progress-bar"
import { Flashcard } from "@/components/flashcard"
import { Controls } from "@/components/controls"
import { CompletionMessage } from "@/components/completion-message"
import { DeckSelector } from "@/components/deck-selector"
import { StudyTimer } from "@/components/study-timer"
import { StatsDashboard } from "@/components/stats-dashboard"
import { SettingsPanel } from "@/components/settings-panel"
import { AIGenerator } from "@/components/ai-generator"
import { AchievementBadge, XpBar, LevelUpCelebration } from "@/components/achievement-badge"

type View = "decks" | "study" | "stats" | "settings" | "ai" | "achievements"

export default function FlashcardApp() {
  const { decks, updateDeck, addDeck, deleteDeck, loaded: decksLoaded } = useDecks()
  const { stats, updateStats, loaded: statsLoaded } = useStats()
  const { settings, setSettings, loaded: settingsLoaded } = useSettings()

  const [view, setView] = useState<View>("decks")
  const [activeDeckId, setActiveDeckId] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [sessionCorrect, setSessionCorrect] = useState(0)
  const [sessionTotal, setSessionTotal] = useState(0)
  const [focusMode, setFocusMode] = useState(false)
  const [showLevelUp, setShowLevelUp] = useState(false)
  const [levelUpLevel, setLevelUpLevel] = useState(1)
  const sessionStartRef = useRef<number>(Date.now())
  const cardRevealTimeRef = useRef<number>(Date.now())

  const activeDeck = useMemo(
    () => decks.find((d) => d.id === activeDeckId) ?? null,
    [decks, activeDeckId]
  )

  const studyCards = useMemo(() => {
    if (!activeDeck) return []
    if (focusMode) {
      return activeDeck.cards.filter(
        (c) => c.masteryStatus === "learning" || c.masteryStatus === "new"
      )
    }
    return activeDeck.cards
  }, [activeDeck, focusMode])

  const currentCard = studyCards[currentIndex] ?? null

  const masteredCount = useMemo(
    () => activeDeck?.cards.filter((c) => c.masteryStatus === "mastered").length ?? 0,
    [activeDeck]
  )

  // ---- Actions ----

  const flipCard = useCallback(() => {
    if (!isFlipped) cardRevealTimeRef.current = Date.now()
    setIsFlipped((prev) => !prev)
  }, [isFlipped])

  const goToNext = useCallback(() => {
    if (currentIndex < studyCards.length - 1) {
      setIsFlipped(false)
      setCurrentIndex((i) => i + 1)
    } else {
      setIsComplete(true)
      // Save session
      const now = new Date()
      const dateStr = now.toISOString().split("T")[0]
      const elapsed = Date.now() - sessionStartRef.current
      updateStats((s) => {
        const newSessions = [
          ...s.sessions,
          {
            date: dateStr,
            cardsStudied: sessionTotal,
            correctAnswers: sessionCorrect,
            totalTime: elapsed,
            deckId: activeDeckId ?? "",
          },
        ]

        // Streak
        let streak = s.currentStreak
        if (s.lastStudyDate !== dateStr) {
          const yesterday = new Date()
          yesterday.setDate(yesterday.getDate() - 1)
          const yStr = yesterday.toISOString().split("T")[0]
          streak = s.lastStudyDate === yStr ? s.currentStreak + 1 : 1
        }

        return {
          ...s,
          totalStudyTime: s.totalStudyTime + elapsed,
          sessions: newSessions,
          currentStreak: streak,
          longestStreak: Math.max(s.longestStreak, streak),
          lastStudyDate: dateStr,
        }
      })
    }
  }, [currentIndex, studyCards.length, sessionTotal, sessionCorrect, activeDeckId, updateStats])

  const goToPrev = useCallback(() => {
    if (currentIndex > 0) {
      setIsFlipped(false)
      setCurrentIndex((i) => i - 1)
    }
  }, [currentIndex])

  const shuffleCards = useCallback(() => {
    if (!activeDeck) return
    const shuffled = [...activeDeck.cards].sort(() => Math.random() - 0.5)
    updateDeck(activeDeck.id, (d) => ({ ...d, cards: shuffled }))
    setCurrentIndex(0)
    setIsFlipped(false)
  }, [activeDeck, updateDeck])

  const handleDifficulty = useCallback(
    (difficulty: Difficulty) => {
      if (!activeDeck || !currentCard) return
      const responseTime = Date.now() - cardRevealTimeRef.current
      const updatedCard = calculateNextReview(currentCard, difficulty, responseTime)
      const xpGain = getXpForDifficulty(difficulty)
      const isCorrect = difficulty !== "again"

      // Update card in deck
      updateDeck(activeDeck.id, (d) => ({
        ...d,
        cards: d.cards.map((c) => (c.id === currentCard.id ? updatedCard : c)),
      }))

      // Update session stats
      setSessionTotal((t) => t + 1)
      if (isCorrect) setSessionCorrect((c) => c + 1)

      // Update global stats
      updateStats((s) => {
        const oldLevel = getLevelFromXp(s.xp)
        const newXp = s.xp + xpGain
        const newLevel = getLevelFromXp(newXp)

        if (newLevel > oldLevel) {
          setShowLevelUp(true)
          setLevelUpLevel(newLevel)
        }

        // Check achievements
        const newStats = {
          ...s,
          totalCardsStudied: s.totalCardsStudied + 1,
          totalCorrectAnswers: s.totalCorrectAnswers + (isCorrect ? 1 : 0),
          xp: newXp,
          level: newLevel,
        }

        const newUnlocked = [...s.unlockedAchievements]
        ACHIEVEMENTS.forEach((a) => {
          if (!newUnlocked.includes(a.id) && a.condition(newStats)) {
            newUnlocked.push(a.id)
          }
        })

        return { ...newStats, unlockedAchievements: newUnlocked }
      })

      // Flip back and advance
      setIsFlipped(false)
      setTimeout(() => {
        goToNext()
      }, 200)
    },
    [activeDeck, currentCard, updateDeck, updateStats, goToNext]
  )

  const startStudy = useCallback((deckId: string) => {
    setActiveDeckId(deckId)
    setCurrentIndex(0)
    setIsFlipped(false)
    setIsComplete(false)
    setSessionCorrect(0)
    setSessionTotal(0)
    setFocusMode(false)
    sessionStartRef.current = Date.now()
    setView("study")
  }, [])

  const startFocusMode = useCallback(() => {
    setFocusMode(true)
    setCurrentIndex(0)
    setIsFlipped(false)
    setIsComplete(false)
    setSessionCorrect(0)
    setSessionTotal(0)
    sessionStartRef.current = Date.now()
  }, [])

  const handleRestart = useCallback(() => {
    setCurrentIndex(0)
    setIsFlipped(false)
    setIsComplete(false)
    setSessionCorrect(0)
    setSessionTotal(0)
    setFocusMode(false)
    sessionStartRef.current = Date.now()
  }, [])

  const handleExportDeck = useCallback(
    (id: string) => {
      const deck = decks.find((d) => d.id === id)
      if (!deck) return
      const blob = new Blob([JSON.stringify(deck, null, 2)], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${deck.name.replace(/\s+/g, "-").toLowerCase()}.json`
      a.click()
      URL.revokeObjectURL(url)
    },
    [decks]
  )

  const handleImportDeck = useCallback(
    (deck: typeof decks[0]) => {
      addDeck(deck)
    },
    [addDeck]
  )

  const handleAddAICards = useCallback(
    (cards: FlashcardItem[]) => {
      if (!activeDeck) return
      updateDeck(activeDeck.id, (d) => ({ ...d, cards: [...d.cards, ...cards] }))
    },
    [activeDeck, updateDeck]
  )

  // ---- Theme effect ----
  useEffect(() => {
    if (!settingsLoaded) return
    document.documentElement.classList.toggle("light-theme", settings.theme === "light")
  }, [settings.theme, settingsLoaded])

  // ---- Keyboard shortcuts ----
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (view !== "study") return

      switch (e.key) {
        case " ":
          e.preventDefault()
          flipCard()
          break
        case "ArrowRight":
          e.preventDefault()
          if (!isFlipped) goToNext()
          break
        case "ArrowLeft":
          e.preventDefault()
          goToPrev()
          break
        case "1":
          if (isFlipped) handleDifficulty("again")
          break
        case "2":
          if (isFlipped) handleDifficulty("hard")
          break
        case "3":
          if (isFlipped) handleDifficulty("good")
          break
        case "4":
          if (isFlipped) handleDifficulty("easy")
          break
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [view, flipCard, goToNext, goToPrev, isFlipped, handleDifficulty])

  // ---- Loading ----
  if (!decksLoaded || !statsLoaded || !settingsLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3 animate-pulse">
          <BookOpen className="h-8 w-8 text-primary" />
          <span className="text-sm text-muted-foreground">Loading FlashMind...</span>
        </div>
      </main>
    )
  }

  const xpProgress = getXpProgress(stats.xp)

  return (
    <main className="relative flex min-h-screen flex-col bg-background">
      {/* Level up overlay */}
      {showLevelUp && (
        <LevelUpCelebration level={levelUpLevel} onDismiss={() => setShowLevelUp(false)} />
      )}

      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[400px] translate-x-1/4 translate-y-1/4 rounded-full bg-primary/3 blur-3xl" />
      </div>

      {/* Top bar */}
      <header className="relative z-20 flex items-center justify-between px-4 py-3 sm:px-6">
        <button
          onClick={() => setView("decks")}
          className="flex items-center gap-2 text-primary hover:opacity-80 transition-opacity"
        >
          <BookOpen className="h-5 w-5" />
          <h1 className="text-lg font-bold tracking-tight">FlashMind</h1>
        </button>

        <div className="flex items-center gap-3">
          <XpBar xp={stats.xp} level={stats.level} progress={xpProgress} />

          <nav className="flex items-center gap-1">
            {[
              { key: "achievements" as View, icon: Trophy, label: "Achievements" },
              { key: "ai" as View, icon: Sparkles, label: "AI Generator" },
              { key: "stats" as View, icon: BarChart3, label: "Stats" },
              { key: "settings" as View, icon: Settings, label: "Settings" },
            ].map(({ key, icon: Icon, label }) => (
              <button
                key={key}
                onClick={() => setView(view === key ? "decks" : key)}
                className={`rounded-lg p-2 transition-colors ${
                  view === key
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
                aria-label={label}
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Content */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-8 pt-2">
        {view === "decks" && (
          <div className="w-full max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-6 text-center">
              <p className="text-sm text-muted-foreground">Select a deck to start studying</p>
            </div>
            <DeckSelector
              decks={decks}
              activeDeckId={activeDeckId}
              onSelectDeck={startStudy}
              onAddDeck={addDeck}
              onDeleteDeck={deleteDeck}
              onImportDeck={handleImportDeck}
              onExportDeck={handleExportDeck}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          </div>
        )}

        {view === "study" && activeDeck && (
          <div className="w-full flex flex-col items-center gap-6 animate-in fade-in duration-300">
            {/* Deck info bar */}
            <div className="flex items-center gap-3 w-full max-w-2xl">
              <div className="flex items-center gap-2 flex-1">
                <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: activeDeck.color }} />
                <span className="text-sm font-medium text-foreground truncate">{activeDeck.name}</span>
                {focusMode && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-400">
                    <Focus className="h-3 w-3" />
                    Focus
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {!focusMode && activeDeck.cards.some((c) => c.masteryStatus === "learning" || c.masteryStatus === "new") && (
                  <button
                    onClick={startFocusMode}
                    className="flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-3 py-1.5 text-[10px] font-medium text-amber-400 hover:bg-amber-500/20 transition-colors"
                  >
                    <Focus className="h-3 w-3" />
                    Focus Mode
                  </button>
                )}
                <button
                  onClick={() => setView("decks")}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Exit
                </button>
              </div>
            </div>

            {/* Progress */}
            <ProgressBar
              current={currentIndex}
              total={studyCards.length}
              viewedCount={sessionTotal}
              masteredCount={masteredCount}
            />

            {/* Timer */}
            {settings.timedMode && !isComplete && currentCard && (
              <StudyTimer
                isActive={settings.timedMode}
                seconds={settings.timerSeconds}
                onTimeUp={flipCard}
                isFlipped={isFlipped}
              />
            )}

            {/* Card or Completion */}
            {studyCards.length === 0 ? (
              <div className="flex flex-col items-center gap-4 py-12 text-center">
                <p className="text-muted-foreground">No cards to study in this mode.</p>
                <button
                  onClick={handleRestart}
                  className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:brightness-110 transition-all"
                >
                  Study All Cards
                </button>
              </div>
            ) : isComplete ? (
              <CompletionMessage
                total={sessionTotal}
                correctCount={sessionCorrect}
                onRestart={handleRestart}
                onViewStats={() => setView("stats")}
              />
            ) : currentCard ? (
              <>
                <Flashcard
                  card={currentCard}
                  isFlipped={isFlipped}
                  onFlip={flipCard}
                />
                <Controls
                  isFlipped={isFlipped}
                  onFlip={flipCard}
                  onNext={goToNext}
                  onPrev={goToPrev}
                  onShuffle={shuffleCards}
                  onDifficulty={handleDifficulty}
                  isFirst={currentIndex === 0}
                  isLast={currentIndex === studyCards.length - 1}
                />
              </>
            ) : null}
          </div>
        )}

        {view === "stats" && (
          <StatsDashboard stats={stats} decks={decks} onClose={() => setView("decks")} />
        )}

        {view === "settings" && (
          <SettingsPanel settings={settings} onUpdate={setSettings} onClose={() => setView("decks")} />
        )}

        {view === "ai" && (
          <AIGenerator
            activeDeck={activeDeck}
            onAddCards={handleAddAICards}
            onClose={() => setView("decks")}
          />
        )}

        {view === "achievements" && (
          <div className="w-full max-w-2xl mx-auto flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-bold text-foreground">Achievements</h2>
              </div>
              <button
                onClick={() => setView("decks")}
                className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                aria-label="Close achievements"
              >
                <span className="text-xs">&times;</span>
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.unlockedAchievements.length} of {ACHIEVEMENTS.length} unlocked
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ACHIEVEMENTS.map((a) => (
                <AchievementBadge
                  key={a.id}
                  achievement={{
                    ...a,
                    unlockedAt: stats.unlockedAchievements.includes(a.id) ? Date.now() : null,
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
