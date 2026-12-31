import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AGENTS, PROPERTIES } from '../data'
import type { Agent, Property } from '../data'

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

export function AppProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>(() => readJSON('baanswap_favorites', []))
  const [userProperties, setUserProperties] = useState<Property[]>(() => readJSON('baanswap_user_properties', []))
  const [user, setUser] = useState<User | null>(() => readJSON('baanswap_user', null))
  const [loginOpen, setLoginOpen] = useState(false)
  const [toast, setToast] = useState<ToastState | null>(null)
  const toastTimer = useRef<number | null>(null)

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
  }), [properties, favorites, toggleFavorite, isFavorite, user, login, logout, loginOpen, addProperty, getAgent, toast, showToast])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
