// ── 타입 ──
export interface ProblemRecord {
  id: string
  image: string // thumbnail (compressed)
  grade: string
  firstMsg: string // AI's first analysis
  messages: { role: 'user' | 'ai'; text: string }[]
  createdAt: number
}

// ── Storage Keys ──
const HISTORY_KEY = 'mt-history'
const GRADE_KEY = 'mt-grade'
const THEME_KEY = 'mt-theme'
const PROFILE_KEY = 'mt-profile'

// ── 프로필 ──
export interface UserProfile {
  nickname: string
  grade: string
  avatar: string // emoji
}

export function getProfile(): UserProfile {
  if (typeof window === 'undefined') return { nickname: '', grade: '', avatar: '🧑‍🎓' }
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    if (!raw) return { nickname: '', grade: '', avatar: '🧑‍🎓' }
    return JSON.parse(raw)
  } catch {
    return { nickname: '', grade: '', avatar: '🧑‍🎓' }
  }
}

export function saveProfile(profile: UserProfile): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  localStorage.setItem(GRADE_KEY, profile.grade)
}

// ── 학년 ──
export function getGrade(): string {
  if (typeof window === 'undefined') return ''
  return localStorage.getItem(GRADE_KEY) || ''
}

export function setGrade(g: string): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(GRADE_KEY, g)
}

// ── 기록 ──
export function getHistory(): ProblemRecord[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
  } catch {
    return []
  }
}

export function saveToHistory(record: ProblemRecord): void {
  const hist = getHistory()
  hist.unshift(record)
  if (hist.length > 50) hist.pop()
  localStorage.setItem(HISTORY_KEY, JSON.stringify(hist))
}

export function deleteFromHistory(id: string): void {
  const hist = getHistory().filter(h => h.id !== id)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(hist))
}

export function clearHistory(): void {
  localStorage.setItem(HISTORY_KEY, '[]')
}

// ── 다크모드 ──
export type ThemeMode = 'light' | 'dark' | 'system'

export function getTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'system'
  return (localStorage.getItem(THEME_KEY) as ThemeMode) || 'system'
}

export function setTheme(mode: ThemeMode): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(THEME_KEY, mode)
  applyTheme(mode)
}

export function applyTheme(mode: ThemeMode): void {
  if (typeof window === 'undefined') return
  const root = document.documentElement
  if (mode === 'system') {
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    root.setAttribute('data-theme', isDark ? 'dark' : 'light')
  } else {
    root.setAttribute('data-theme', mode)
  }
}

// ── 이미지 압축 ──
export function compressImage(dataUrl: string, maxW = 200): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas')
      const scale = Math.min(maxW / img.width, maxW / img.height, 1)
      c.width = img.width * scale
      c.height = img.height * scale
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      resolve(c.toDataURL('image/jpeg', 0.6))
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}

export function compressForAPI(dataUrl: string, maxW = 1600): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas')
      if (img.width <= maxW && img.height <= maxW) {
        c.width = img.width
        c.height = img.height
      } else {
        const scale = Math.min(maxW / img.width, maxW / img.height)
        c.width = img.width * scale
        c.height = img.height * scale
      }
      const ctx = c.getContext('2d')!
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, c.width, c.height)
      resolve(c.toDataURL('image/jpeg', 0.92))
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}
