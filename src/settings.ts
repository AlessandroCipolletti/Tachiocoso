export type Settings = {
  words: string[]
  displayMs: number
  intervalMs: number
  fontSize: number
  shuffle: boolean
}

export const LIMITS = {
  maxWords: 40,
  displayMs: { min: 100, max: 20000 },
  intervalMs: { min: 0, max: 20000 },
  fontSize: { min: 32, max: 240 },
} as const

const STORAGE_KEY = 'tachiocoso.settings'

export const defaultSettings = (): Settings => ({
  words: [],
  displayMs: 500,
  intervalMs: 400,
  fontSize: 96,
  shuffle: false,
})

export const listWords = (text: string): string[] =>
  text
    .split(/[,\n]+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 0)

export const parseWords = (text: string): string[] => listWords(text).slice(0, LIMITS.maxWords)

const clampInt = (value: unknown, min: number, max: number, fallback: number): number => {
  if (typeof value !== 'number' || !Number.isInteger(value)) return fallback
  return Math.min(max, Math.max(min, value))
}

export const loadSettings = (): Settings => {
  const defaults = defaultSettings()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaults
    const data = JSON.parse(raw) as Partial<Settings>
    const words = Array.isArray(data.words)
      ? data.words
          .filter((word): word is string => typeof word === 'string')
          .map((word) => word.trim())
          .filter((word) => word.length > 0)
          .slice(0, LIMITS.maxWords)
      : []
    return {
      words,
      displayMs: clampInt(
        data.displayMs,
        LIMITS.displayMs.min,
        LIMITS.displayMs.max,
        defaults.displayMs
      ),
      intervalMs: clampInt(
        data.intervalMs,
        LIMITS.intervalMs.min,
        LIMITS.intervalMs.max,
        defaults.intervalMs
      ),
      fontSize: clampInt(data.fontSize, LIMITS.fontSize.min, LIMITS.fontSize.max, defaults.fontSize),
      shuffle: data.shuffle === true,
    }
  } catch {
    return defaults
  }
}

export const saveSettings = (settings: Settings): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    return true
  } catch {
    return false
  }
}

export const shuffleWords = (words: string[]): string[] => {
  const next = [...words]
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const current = next[i] ?? ''
    next[i] = next[j] ?? ''
    next[j] = current
  }
  return next
}
