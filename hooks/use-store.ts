"use client"

import { useState, useEffect, useCallback } from "react"
import type { Deck, UserStats } from "@/lib/flashcard-data"
import { DEFAULT_DECKS, getDefaultStats } from "@/lib/flashcard-data"

const STORAGE_KEYS = {
  decks: "flashmind_decks",
  stats: "flashmind_stats",
  settings: "flashmind_settings",
} as const

export interface AppSettings {
  timedMode: boolean
  timerSeconds: number
  theme: "dark" | "light"
}

const DEFAULT_SETTINGS: AppSettings = {
  timedMode: false,
  timerSeconds: 30,
  theme: "dark",
}

function loadFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function saveToStorage<T>(key: string, value: T) {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Silently fail if storage is full
  }
}

export function useDecks() {
  const [decks, setDecks] = useState<Deck[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const stored = loadFromStorage<Deck[]>(STORAGE_KEYS.decks, [])
    setDecks(stored.length > 0 ? stored : DEFAULT_DECKS)
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (loaded) saveToStorage(STORAGE_KEYS.decks, decks)
  }, [decks, loaded])

  const updateDeck = useCallback((id: string, updater: (d: Deck) => Deck) => {
    setDecks((prev) => prev.map((d) => (d.id === id ? updater(d) : d)))
  }, [])

  const addDeck = useCallback((deck: Deck) => {
    setDecks((prev) => [...prev, deck])
  }, [])

  const deleteDeck = useCallback((id: string) => {
    setDecks((prev) => prev.filter((d) => d.id !== id))
  }, [])

  return { decks, setDecks, updateDeck, addDeck, deleteDeck, loaded }
}

export function useStats() {
  const [stats, setStats] = useState<UserStats>(getDefaultStats())
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setStats(loadFromStorage(STORAGE_KEYS.stats, getDefaultStats()))
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (loaded) saveToStorage(STORAGE_KEYS.stats, stats)
  }, [stats, loaded])

  const updateStats = useCallback((updater: (s: UserStats) => UserStats) => {
    setStats((prev) => updater(prev))
  }, [])

  return { stats, updateStats, loaded }
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setSettings(loadFromStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS))
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (loaded) saveToStorage(STORAGE_KEYS.settings, settings)
  }, [settings, loaded])

  return { settings, setSettings, loaded }
}
