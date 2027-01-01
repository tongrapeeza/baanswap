import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AGENTS, PROPERTIES } from '../data'
import type { Agent, Property } from '../data'

export const FONT_SCALES = [0.9, 1, 1.1, 1.2] as const
const FONT_SCALE_KEY = 'baanswap_font_scale'
const DEFAULT_FONT_SCALE_INDEX = 1

interface User {
  name: string
  email: string
}

interface ToastState {
  id: number
  message: string
  tone: 'success' | 'info' | 'error'
}

interface AppContextValue {
  properties: Property[]
  favorites: string[]
  toggleFavorite: (id: string) => void
  isFavorite: (id: string) => boolean
  user: User | null
  login: (user: User) => void
  logout: () => void
  loginOpen: boolean
  setLoginOpen: (open: boolean) => void
  addProperty: (property: Property) => void
  getAgent: (id: string) => Agent
  toast: ToastState | null
  showToast: (message: string, tone?: ToastState['tone']) => void
  fontScalePercent: number
  canDecreaseFont: boolean
  canIncreaseFont: boolean
  decreaseFontSize: () => void
  increaseFontSize: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

const readJSON = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

const readFontScaleIndex = () => {
  try {
    const saved = Number(localStorage.getItem(FONT_SCALE_KEY))
    const index = FONT_SCALES.findIndex((value) => Math.abs(value - saved) < 0.001)
    return index >= 0 ? index : DEFAULT_FONT_SCALE_INDEX
  } catch {
    return DEFAULT_FONT_SCALE_INDEX
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>(() => readJSON('baanswap_favorites', []))
  const [userProperties, setUserProperties] = useState<Property[]>(() => readJSON('baanswap_user_properties', []))
  const [user, setUser] = useState<User | null>(() => readJSON('baanswap_user', null))
  const [loginOpen, setLoginOpen] = useState(false)
  const [toast, setToast] = useState<ToastState | null>(null)
  const [fontScaleIndex, setFontScaleIndex] = useState(readFontScaleIndex)
  const toastTimer = useRef<number | null>(null)

  const fontScale = FONT_SCALES[fontScaleIndex]

  useLayoutEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--font-scale', String(fontScale))
    root.dataset.fontScale = String(fontScaleIndex)
    try {
      localStorage.setItem(FONT_SCALE_KEY, String(fontScale))
    } catch {
      /* storage may be unavailable in private mode */
    }
  }, [fontScale, fontScaleIndex])

  useEffect(() => {
    localStorage.setItem('baanswap_favorites', JSON.stringify(favorites))
  }, [favorites])

  useEffect(() => {
    localStorage.setItem('baanswap_user_properties', JSON.stringify(userProperties))
  }, [userProperties])

  useEffect(() => {
    if (user) localStorage.setItem('baanswap_user', JSON.stringify(user))
    else localStorage.removeItem('baanswap_user')
  }, [user])

  const showToast = useCallback((message: string, tone: ToastState['tone'] = 'success') => {
    setToast({ id: Date.now(), message, tone })
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 3800)
  }, [])

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(id)
      showToast(exists ? 'นำออกจากรายการโปรดแล้ว' : 'บันทึกไว้ในรายการโปรดแล้ว', exists ? 'info' : 'success')
      return exists ? prev.filter((x) => x !== id) : [...prev, id]
    })
  }, [showToast])

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites])

  const login = useCallback((nextUser: User) => {
    setUser(nextUser)
    setLoginOpen(false)
    showToast(`ยินดีต้อนรับ ${nextUser.name}`)
  }, [showToast])

  const logout = useCallback(() => {
    setUser(null)
    showToast('ออกจากระบบแล้ว', 'info')
  }, [showToast])

  const addProperty = useCallback((property: Property) => {
    setUserProperties((prev) => [property, ...prev])
  }, [])

  const properties = useMemo(() => [...userProperties, ...PROPERTIES], [userProperties])

  const getAgent = useCallback((id: string): Agent => {
    return AGENTS.find((a) => a.id === id) ?? AGENTS[AGENTS.length - 1]
  }, [])

  const increaseFontSize = useCallback(() => {
    if (fontScaleIndex >= FONT_SCALES.length - 1) return
    setFontScaleIndex(fontScaleIndex + 1)
  }, [fontScaleIndex])

  const decreaseFontSize = useCallback(() => {
    if (fontScaleIndex <= 0) return
    setFontScaleIndex(fontScaleIndex - 1)
  }, [fontScaleIndex])

  const value = useMemo<AppContextValue>(() => ({
    properties,
    favorites,
    toggleFavorite,
    isFavorite,
    user,
    login,
    logout,
    loginOpen,
    setLoginOpen,
    addProperty,
    getAgent,
    toast,
    showToast,
    fontScalePercent: Math.round(fontScale * 100),
    canDecreaseFont: fontScaleIndex > 0,
    canIncreaseFont: fontScaleIndex < FONT_SCALES.length - 1,
    decreaseFontSize,
    increaseFontSize,
  }), [properties, favorites, toggleFavorite, isFavorite, user, login, logout, loginOpen, addProperty, getAgent, toast, showToast, fontScale, fontScaleIndex, decreaseFontSize, increaseFontSize])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
