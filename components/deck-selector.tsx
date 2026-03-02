"use client"

import { useState } from "react"
import { Plus, Trash2, Download, Upload, Search, BookOpen } from "lucide-react"
import type { Deck } from "@/lib/flashcard-data"
import { generateId, createCard } from "@/lib/flashcard-data"

interface DeckSelectorProps {
  decks: Deck[]
  activeDeckId: string | null
  onSelectDeck: (id: string) => void
  onAddDeck: (deck: Deck) => void
  onDeleteDeck: (id: string) => void
  onImportDeck: (deck: Deck) => void
  onExportDeck: (id: string) => void
  searchQuery: string
  onSearchChange: (q: string) => void
}

export function DeckSelector({
  decks,
  activeDeckId,
  onSelectDeck,
  onAddDeck,
  onDeleteDeck,
  onImportDeck,
  onExportDeck,
  searchQuery,
  onSearchChange,
}: DeckSelectorProps) {
  const [showNewDeck, setShowNewDeck] = useState(false)
  const [newName, setNewName] = useState("")
  const [newDesc, setNewDesc] = useState("")

  const handleCreate = () => {
    if (!newName.trim()) return
    const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"]
    onAddDeck({
      id: generateId(),
      name: newName.trim(),
      description: newDesc.trim(),
      color: colors[decks.length % colors.length],
      cards: [createCard("Sample question?", "Sample answer.", "General", [])],
      createdAt: Date.now(),
    })
    setNewName("")
    setNewDesc("")
    setShowNewDeck(false)
  }

  const handleImport = () => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = ".json"
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target?.result as string) as Deck
          if (data.name && data.cards) {
            onImportDeck({ ...data, id: generateId(), createdAt: Date.now() })
          }
        } catch {
          // Invalid JSON
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  const filteredDecks = decks.filter(
    (d) =>
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-4">
      {/* Search and actions bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search decks..."
            className="w-full rounded-xl border border-border bg-secondary pl-9 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
          />
        </div>
        <button
          onClick={() => setShowNewDeck(!showNewDeck)}
          className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:brightness-110 active:scale-[0.98]"
          aria-label="Create new deck"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New</span>
        </button>
        <button
          onClick={handleImport}
          className="flex items-center gap-1.5 rounded-xl border border-border bg-secondary px-3 py-2.5 text-sm font-medium text-secondary-foreground transition-all hover:bg-secondary/80 active:scale-[0.98]"
          aria-label="Import deck from JSON"
        >
          <Upload className="h-4 w-4" />
        </button>
      </div>

      {/* New deck form */}
      {showNewDeck && (
        <div className="rounded-2xl border border-primary/30 bg-card/80 p-5 backdrop-blur-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <h3 className="text-sm font-semibold text-foreground mb-3">Create New Deck</h3>
          <div className="flex flex-col gap-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Deck name"
              className="rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              autoFocus
            />
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Description (optional)"
              className="rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <div className="flex items-center gap-2 justify-end">
              <button
                onClick={() => setShowNewDeck(false)}
                className="rounded-lg px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!newName.trim()}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deck grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filteredDecks.map((deck) => {
          const mastered = deck.cards.filter((c) => c.masteryStatus === "mastered").length
          const learning = deck.cards.filter((c) => c.masteryStatus === "learning" || c.masteryStatus === "reviewing").length
          const isActive = deck.id === activeDeckId

          // make the deck card a non-button container so the inner action
          // buttons can remain actual <button> elements. A <button> cannot
          // be nested inside another <button> per HTML spec.
          return (
          <div
              key={deck.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectDeck(deck.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onSelectDeck(deck.id)
                }
              }}
              className={`group relative flex flex-col gap-2 rounded-2xl border p-5 text-left transition-all duration-200 hover:shadow-lg active:scale-[0.98] ${
                isActive
                  ? "border-primary/50 bg-primary/5 shadow-md shadow-primary/10"
                  : "border-border bg-card/60 hover:border-muted-foreground/30 hover:bg-card/80"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: deck.color }} />
                  <h3 className="text-sm font-semibold text-foreground">{deck.name}</h3>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onExportDeck(deck.id)
                    }}
                    className="rounded-md p-1 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                    aria-label={`Export ${deck.name}`}
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onDeleteDeck(deck.id)
                    }}
                    className="rounded-md p-1 text-muted-foreground hover:text-red-400 hover:bg-red-400/10 transition-colors"
                    aria-label={`Delete ${deck.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-1">{deck.description}</p>
              <div className="flex items-center gap-3 mt-1">
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <BookOpen className="h-3 w-3" />
                  {deck.cards.length} cards
                </span>
                <span className="text-xs text-emerald-400">{mastered} mastered</span>
                {learning > 0 && <span className="text-xs text-amber-400">{learning} learning</span>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
