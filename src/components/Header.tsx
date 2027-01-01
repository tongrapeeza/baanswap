import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeftRight,
  ChevronDown,
  Globe2,
  Home,
  KeyRound,
  LogOut,
  Menu,
  Plus,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from 'lucide-react'
import { Logo } from './Logo'
import { useApp } from '../context/AppContext'
import type { Purpose } from '../data'

const MAIN_NAV = [
  { label: 'ซื้อ', to: '/search?purpose=sale' },
  { label: 'ขาย', to: '/post?purpose=sale' },
  { label: 'เช่า', to: '/search?purpose=rent' },
  { label: 'แลกเปลี่ยน', to: '/exchange' },
  { label: 'โครงการ', to: '/#projects' },
  { label: 'ข่าวสาร', to: '/news' },
]

const SEARCH_TABS: Array<{ key: Purpose; label: string; icon: typeof Home }> = [
  { key: 'sale', label: 'ซื้อ', icon: Home },
  { key: 'rent', label: 'เช่า', icon: KeyRound },
  { key: 'exchange', label: 'แลกเปลี่ยน', icon: ArrowLeftRight },
]

function FontSizeControls() {
  const { fontScalePercent, canDecreaseFont, canIncreaseFont, decreaseFontSize, increaseFontSize } = useApp()
  return (
    <div className="font-size-control" role="group" aria-label="ปรับขนาดตัวหนังสือ">
      <button
        type="button"
        className="font-size-btn"
        onClick={decreaseFontSize}
        disabled={!canDecreaseFont}
        aria-label="ลดขนาดตัวหนังสือ"
        title="ลดขนาดตัวหนังสือ"
      >
        A−
      </button>
      <span className="font-size-value" aria-live="polite" title="ขนาดตัวหนังสือปัจจุบัน">{fontScalePercent}%</span>
      <button
        type="button"
        className="font-size-btn"
        onClick={increaseFontSize}
        disabled={!canIncreaseFont}
        aria-label="เพิ่มขนาดตัวหนังสือ"
        title="เพิ่มขนาดตัวหนังสือ"
      >
        A+
      </button>
    </div>
  )
}

export function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { user, logout, setLoginOpen, showToast } = useApp()
  const [keyword, setKeyword] = useState(params.get('q') ?? '')
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)

  const isDetail = location.pathname.startsWith('/property/')
  const activePurpose = (params.get('purpose') as Purpose) || (location.pathname === '/exchange' ? 'exchange' : 'sale')

  useEffect(() => {
    setKeyword(params.get('q') ?? '')
  }, [params])

  useEffect(() => {
    setMenuOpen(false)
    setAccountOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  const submitSearch = (event: FormEvent) => {
    event.preventDefault()
    const q = keyword.trim()
    navigate(`/search?purpose=${activePurpose}${q ? `&q=${encodeURIComponent(q)}` : ''}`)
  }

  const tabLink = (purpose: Purpose) => `/search?purpose=${purpose}`

  return (
    <>
      <header className="site-header">
        <div className="topbar">
          <div className="container topbar-inner">
            <Logo />

            <nav className="main-nav" aria-label="เมนูหลัก">
              {MAIN_NAV.map((item) => {
                const itemPurpose = item.to.includes('purpose=sale') ? 'sale' : item.to.includes('purpose=rent') ? 'rent' : null
                const active = item.to.startsWith('/post')
                  ? location.pathname === '/post'
                  : item.to.startsWith('/search')
                    ? location.pathname === '/search' && activePurpose === itemPurpose
                    : location.pathname === item.to.split('?')[0]
                return (
                  <Link key={item.label} to={item.to} className={`main-nav-link ${active ? 'active' : ''}`}>
                    {item.label}
                  </Link>
                )
              })}
            </nav>

            <div className="top-actions">
              <Link to="/agents" className="top-link only-wide">
                <Globe2 size={15} />
                สำหรับชาวต่างชาติ
              </Link>
              <Link to="/agents" className="top-link only-wide">Agent Finder</Link>
              <span className="top-divider only-wide" />
              {user ? (
                <div className="account-wrap">
                  <button className="top-link account-btn" onClick={() => setAccountOpen((v) => !v)} aria-expanded={accountOpen}>
                    <span className="account-avatar">{user.name.slice(0, 1)}</span>
                    <span className="account-name">{user.name.length > 14 ? `${user.name.slice(0, 14)}…` : user.name}</span>
                    <ChevronDown size={14} />
                  </button>
                  {accountOpen && (
                    <div className="account-menu">
                      <Link to="/favorites"><Home size={15} /> รายการโปรด</Link>
                      <Link to="/post"><Plus size={15} /> ประกาศของฉัน</Link>
                      <button onClick={() => { logout(); setAccountOpen(false) }}><LogOut size={15} /> ออกจากระบบ</button>
                    </div>
                  )}
                </div>
              ) : (
                <button className="top-link login-link" onClick={() => setLoginOpen(true)}>
                  <UserRound size={16} />
                  <span>เข้าสู่ระบบ</span>
                </button>
              )}
              <FontSizeControls />
              <Link to="/post" className="btn-post">
                <Plus size={16} strokeWidth={2.6} />
                <span>ลงประกาศฟรี</span>
              </Link>
              <button className="lang-btn only-wide" onClick={() => showToast('ระบบภาษาอังกฤษกำลังอยู่ระหว่างพัฒนา', 'info')}>
                EN
              </button>
              <button className="menu-btn" onClick={() => setMenuOpen(true)} aria-label="เปิดเมนู">
                <Menu size={23} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {!isDetail && (
        <div className="search-strip">
          <div className="container search-strip-inner">
            <div className="purpose-tabs" role="tablist" aria-label="ประเภทการค้นหา">
              {SEARCH_TABS.map(({ key, label, icon: Icon }) => (
                <Link
                  key={key}
                  to={tabLink(key)}
                  role="tab"
                  aria-selected={activePurpose === key}
                  className={`purpose-tab ${activePurpose === key ? 'active' : ''}`}
                >
                  <Icon size={15} />
                  {label}
                </Link>
              ))}
            </div>
            <form className="header-search" onSubmit={submitSearch}>
              <Search size={18} className="header-search-icon" />
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={activePurpose === 'rent' ? 'ค้นหาโครงการ ทำเล หรือชื่อประกาศให้เช่า' : activePurpose === 'exchange' ? 'ค้นหาบ้านที่ต้องการแลกเปลี่ยน' : 'ค้นหาโครงการ ทำเล หรือชื่อประกาศ'}
                aria-label="ค้นหาอสังหาริมทรัพย์"
              />
              <button type="submit" className="header-search-btn">
                <Search size={16} />
                ค้นหา
              </button>
            </form>
            <Link to="/search" className="adv-link">
              <ShoppingBag size={15} />
              ค้นหาขั้นสูง
            </Link>
          </div>
        </div>
      )}

      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`} aria-hidden={!menuOpen}>
        <div className="drawer-overlay" onClick={() => setMenuOpen(false)} />
        <aside className="drawer-panel">
          <div className="drawer-head">
            <Logo />
            <button className="icon-btn" onClick={() => setMenuOpen(false)} aria-label="ปิดเมนู"><X size={22} /></button>
          </div>
          <div className="drawer-font-row">
            <div className="drawer-font-label">
              <strong>ขนาดตัวหนังสือ</strong>
              <span>ปรับให้อ่านง่ายขึ้น</span>
            </div>
            <FontSizeControls />
          </div>
          <div className="drawer-section">
            <div className="drawer-title">ค้นหาอสังหาริมทรัพย์</div>
            {SEARCH_TABS.map(({ key, label, icon: Icon }) => (
              <Link key={key} to={tabLink(key)} className="drawer-link">
                <span className="drawer-icon"><Icon size={17} /></span>{label}
              </Link>
            ))}
          </div>
          <div className="drawer-section">
            <div className="drawer-title">บริการของเรา</div>
            {MAIN_NAV.slice(1).map((item) => (
              <Link key={item.label} to={item.to} className="drawer-link">
                <span className="drawer-icon"><ShoppingBag size={17} /></span>{item.label}
              </Link>
            ))}
            <Link to="/agents" className="drawer-link"><span className="drawer-icon"><UserRound size={17} /></span>Agent Finder</Link>
            <Link to="/favorites" className="drawer-link"><span className="drawer-icon"><Home size={17} /></span>รายการโปรด</Link>
          </div>
          <div className="drawer-cta">
            {user ? (
              <button className="btn btn-outline btn-block" onClick={() => { logout(); setMenuOpen(false) }}>ออกจากระบบ ({user.name})</button>
            ) : (
              <button className="btn btn-outline btn-block" onClick={() => { setMenuOpen(false); setLoginOpen(true) }}>
                <UserRound size={17} /> เข้าสู่ระบบ / สมัครสมาชิก
              </button>
            )}
            <Link to="/post" className="btn btn-primary btn-block"><Plus size={17} /> ลงประกาศฟรี</Link>
          </div>
        </aside>
      </div>
    </>
  )
}

export function MobileNav() {
  const location = useLocation()
  const { setLoginOpen, user } = useApp()
  const isActive = (path: string) => location.pathname === path
  return (
    <nav className="mobile-nav" aria-label="เมนูลัด">
      <Link to="/" className={isActive('/') ? 'active' : ''}><Home size={20} /><span>หน้าหลัก</span></Link>
      <Link to="/search" className={isActive('/search') ? 'active' : ''}><Search size={20} /><span>ค้นหา</span></Link>
      <Link to="/post" className="mobile-nav-post"><span className="post-fab"><Plus size={24} /></span><span>ลงประกาศ</span></Link>
      <Link to="/exchange" className={isActive('/exchange') ? 'active' : ''}><ArrowLeftRight size={20} /><span>แลกเปลี่ยน</span></Link>
      {user
        ? <Link to="/favorites" className={isActive('/favorites') ? 'active' : ''}><Home size={20} /><span>โปรด</span></Link>
        : <button onClick={() => setLoginOpen(true)}><UserRound size={20} /><span>บัญชี</span></button>}
    </nav>
  )
}
