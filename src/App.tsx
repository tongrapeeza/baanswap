import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { AppProvider, useApp } from './context/AppContext'
import { Header, MobileNav } from './components/Header'
import { Footer } from './components/Footer'
import { LoginModal } from './components/LoginModal'
import { Toast } from './components/Toast'
import { HomePage } from './pages/HomePage'
import { SearchPage } from './pages/SearchPage'
import { PropertyPage } from './pages/PropertyPage'
import { PostPropertyPage } from './pages/PostPropertyPage'
import { ExchangePage } from './pages/ExchangePage'
import { AgentsPage } from './pages/AgentsPage'
import { NewsPage } from './pages/NewsPage'
import { FavoritesPage } from './pages/FavoritesPage'
import { NotFoundPage } from './pages/NotFoundPage'

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const timer = window.setTimeout(() => {
        document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 120)
      return () => window.clearTimeout(timer)
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    return undefined
  }, [pathname, hash])
  return null
}

function FloatingHelp() {
  const { showToast } = useApp()
  const location = useLocation()
  const [nearBottom, setNearBottom] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const remaining = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight)
      setNearBottom(remaining < 260)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [location.pathname])

  const hiddenPaths = ['/search', '/post', '/agents', '/news', '/favorites', '/property/']
  if (hiddenPaths.some((path) => location.pathname.startsWith(path)) || nearBottom) return null
  return (
    <button
      type="button"
      className="floating-help"
      onClick={() => showToast('ทีมงานพร้อมช่วยเหลือคุณที่ LINE @livinginsider หรือโทร 02-123-4567', 'info')}
      aria-label="ติดต่อสอบถามเจ้าหน้าที่"
      title="สอบถามเจ้าหน้าที่ LivingInsider"
    >
      <span className="floating-help-icon"><MessageCircle size={21} /></span>
      <span className="floating-help-dot" />
    </button>
  )
}

function Shell() {
  const location = useLocation()
  const hideMobileNav = location.pathname.startsWith('/property/')
  return (
    <div className="app-shell">
      <ScrollManager />
      <Header />
      <main className="site-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/property/:id" element={<PropertyPage />} />
          <Route path="/post" element={<PostPropertyPage />} />
          <Route path="/exchange" element={<ExchangePage />} />
          <Route path="/agents" element={<AgentsPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      {!hideMobileNav && <MobileNav />}
      <FloatingHelp />
      <LoginModal />
      <Toast />
    </div>
  )
}

export default function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '')
  return (
    <BrowserRouter basename={basename || undefined}>
      <AppProvider>
        <Shell />
      </AppProvider>
    </BrowserRouter>
  )
}
