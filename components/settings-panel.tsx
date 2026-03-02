"use client"

import { Settings, Timer, Sun, Moon, X } from "lucide-react"
import type { AppSettings } from "@/hooks/use-store"

interface SettingsPanelProps {
  settings: AppSettings
  onUpdate: (s: AppSettings) => void
  onClose: () => void
}

export function SettingsPanel({ settings, onUpdate, onClose }: SettingsPanelProps) {
  return (
    <div className="w-full max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="rounded-2xl border border-border bg-card/80 backdrop-blur-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">Settings</h2>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors" aria-label="Close settings">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col gap-5">
          {/* Theme toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {settings.theme === "dark" ? <Moon className="h-4 w-4 text-primary" /> : <Sun className="h-4 w-4 text-amber-400" />}
              <div>
                <p className="text-sm font-medium text-foreground">Theme</p>
                <p className="text-xs text-muted-foreground">Switch between dark and light mode</p>
              </div>
            </div>
            <button
              onClick={() => onUpdate({ ...settings, theme: settings.theme === "dark" ? "light" : "dark" })}
              className={`relative h-7 w-12 rounded-full transition-colors ${settings.theme === "dark" ? "bg-primary" : "bg-secondary"}`}
              aria-label={`Switch to ${settings.theme === "dark" ? "light" : "dark"} mode`}
            >
              <span
                className={`absolute top-0.5 h-6 w-6 rounded-full bg-foreground transition-all ${
                  settings.theme === "dark" ? "left-[22px]" : "left-0.5"
                }`}
                style={{ backgroundColor: settings.theme === "dark" ? "oklch(0.98 0 0)" : "oklch(0.3 0 0)" }}
              />
            </button>
          </div>

          <div className="h-px bg-border" />

          {/* Timed mode */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Timer className="h-4 w-4 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">Timed Mode</p>
                <p className="text-xs text-muted-foreground">Countdown timer before revealing the answer</p>
              </div>
            </div>
            <button
              onClick={() => onUpdate({ ...settings, timedMode: !settings.timedMode })}
              className={`relative h-7 w-12 rounded-full transition-colors ${settings.timedMode ? "bg-primary" : "bg-secondary"}`}
              aria-label={`${settings.timedMode ? "Disable" : "Enable"} timed mode`}
            >
              <span
                className={`absolute top-0.5 h-6 w-6 rounded-full transition-all ${
                  settings.timedMode ? "left-[22px]" : "left-0.5"
                }`}
                style={{ backgroundColor: settings.timedMode ? "oklch(0.98 0 0)" : "oklch(0.6 0 0)" }}
              />
            </button>
          </div>

          {/* Timer seconds slider */}
          {settings.timedMode && (
            <div className="pl-7 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Timer duration</span>
                <span className="text-sm font-mono font-medium text-foreground">{settings.timerSeconds}s</span>
              </div>
              <input
                type="range"
                min={5}
                max={120}
                step={5}
                value={settings.timerSeconds}
                onChange={(e) => onUpdate({ ...settings, timerSeconds: Number(e.target.value) })}
                className="w-full accent-primary"
              />
              <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                <span>5s</span>
                <span>120s</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
