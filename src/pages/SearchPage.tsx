import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  ChevronRight,
  Home,
  MapPin,
  RotateCcw,
  Search,
  SearchX,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { PropertyCard } from '../components/PropertyCard'
import { BTS_STATIONS, POPULAR_LOCATIONS, PROPERTY_TYPES, TYPE_LABELS } from '../data'
import type { Property, PropertyType, Purpose } from '../data'
import { cls, effectivePrice, priceRanges, rentRanges } from '../lib/format'

type PurposeFilter = 'all' | Purpose
type SortKey = 'recommended' | 'newest' | 'price-asc' | 'price-desc' | 'area-desc'
type FurnishingFilter = 'any' | Property['furnishing']

interface Filters {
  purpose: PurposeFilter
  q: string
  types: PropertyType[]
  price: string
  beds: string
  furnishing: FurnishingFilter
  sort: SortKey
  agent: string
  page: number
}

const PER_PAGE = 9

const parseFilters = (sp: URLSearchParams): Filters => {
  const rawPurpose = sp.get('purpose') ?? 'all'
  const purpose: PurposeFilter = ['sale', 'rent', 'exchange'].includes(rawPurpose) ? (rawPurpose as Purpose) : 'all'
  const rawType = sp.get('type') ?? ''
  const types = rawType.split(',').filter((t): t is PropertyType => (PROPERTY_TYPES as string[]).includes(t))
  const rawBeds = Number(sp.get('beds') ?? 0)
  const furnishing = (sp.get('furnishing') ?? 'any') as FurnishingFilter
  const sort = (sp.get('sort') ?? 'recommended') as SortKey
  return {
    purpose,
    q: sp.get('q') ?? '',
    types,
    price: sp.get('price') ?? 'any',
    beds: rawBeds > 0 ? String(rawBeds) : 'any',
    furnishing: ['แต่งครบ', 'บางส่วน', 'ไม่รวมเฟอร์นิเจอร์'].includes(furnishing) ? furnishing : 'any',
    sort: ['recommended', 'newest', 'price-asc', 'price-desc', 'area-desc'].includes(sort) ? sort : 'recommended',
    agent: sp.get('agent') ?? '',
    page: Math.max(1, Number(sp.get('page') ?? 1) || 1),
  }
}

const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, ' ').trim()

const LOCATION_ALIASES: Record<string, string> = {
  'อารีย์': 'พญาไท สามเสน',
  'ทองหล่อ': 'วัฒนา คลองตัน',
  'อ่อนนุช': 'พระโขนง สวนหลวง',
  'พร้อมพงษ์': 'วัฒนา คลองตัน',
  'รัชดา': 'ดินแดง ห้วยขวาง',
  'ลาดพร้าว': 'จตุจักร จอมพล',
  'สาทร': 'ทุ่งมหาเมฆ ช่องนนทรี',
  'บางนา': 'บางพลี',
  'อโศก': 'มักกะสัน ดินแดง',
  'เอกมัย': 'พระโขนง',
  'สุขุมวิท': 'คลองตัน วัฒนา',
}

const matchKeyword = (p: Property, keyword: string) => {
  const kw = normalize(keyword)
  if (!kw) return true
  const haystack = normalize([
    p.title, p.project, p.district, p.province, p.subdistrict, p.bts.join(' '), TYPE_LABELS[p.type],
    p.agentId === '89residence' ? '89 residence' : '',
  ].join(' '))
  return kw.split(' ').every((part) => {
    if (haystack.includes(part)) return true
    const alias = Object.entries(LOCATION_ALIASES).find(([key]) => part.includes(key) || key.includes(part))
    if (!alias) return false
    const [key, expansion] = alias
    return haystack.includes(key) || expansion.split(' ').some((area) => haystack.includes(area))
  })
}

const PURPOSE_TITLE: Record<PurposeFilter, string> = {
  all: 'อสังหาริมทรัพย์ทั้งหมด',
  sale: 'ประกาศขายอสังหาริมทรัพย์',
  rent: 'ประกาศให้เช่าอสังหาริมทรัพย์',
  exchange: 'ประกาศแลกเปลี่ยนอสังหาริมทรัพย์',
}

export function SearchPage() {
  const { properties, getAgent } = useApp()
  const [searchParams, setSearchParams] = useSearchParams()
  const [keyword, setKeyword] = useState(searchParams.get('q') ?? '')
  const [filterOpen, setFilterOpen] = useState(false)
  const resultsTop = useRef<HTMLDivElement>(null)

  const filters = useMemo(() => parseFilters(searchParams), [searchParams])

  useEffect(() => {
    setKeyword(filters.q)
  }, [filters.q])

  useEffect(() => {
    document.body.style.overflow = filterOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [filterOpen])

  const updateParams = (patch: Partial<Record<'purpose' | 'q' | 'type' | 'price' | 'beds' | 'furnishing' | 'sort' | 'agent' | 'page', string>>, options?: { resetPage?: boolean; replace?: boolean }) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(patch).forEach(([key, value]) => {
      if (!value || value === 'any' || (key === 'purpose' && value === 'all')) next.delete(key)
      else next.set(key, value)
    })
    if (options?.resetPage !== false) next.delete('page')
    setSearchParams(next, { replace: options?.replace ?? false })
  }

  const resetFilters = () => {
    setSearchParams(new URLSearchParams())
    setKeyword('')
    setFilterOpen(false)
  }

  const toggleType = (type: PropertyType) => {
    const current = filters.types
    const nextTypes = current.includes(type) ? current.filter((t) => t !== type) : [...current, type]
    updateParams({ type: nextTypes.join(',') })
  }

  const rangeSet = filters.purpose === 'rent' ? rentRanges : priceRanges
  const activeRange = rangeSet.find((r) => r.key === filters.price)

  const { results, totalPages, paged, counts } = useMemo(() => {
    const typeCounts: Record<string, number> = {}
    let base = properties.filter((p) => {
      if (filters.purpose !== 'all' && p.purpose !== filters.purpose) return false
      if (filters.agent && p.agentId !== filters.agent) return false
      if (!matchKeyword(p, filters.q)) return false
      return true
    })
    base.forEach((p) => { typeCounts[p.type] = (typeCounts[p.type] ?? 0) + 1 })

    const filtered = base.filter((p) => {
      if (filters.types.length > 0 && !filters.types.includes(p.type)) return false
      if (filters.beds !== 'any' && p.beds < Number(filters.beds)) return false
      if (filters.furnishing !== 'any' && p.furnishing !== filters.furnishing) return false
      if (activeRange && activeRange.key !== 'any') {
        const price = filters.purpose === 'rent' ? (p.rentPrice ?? p.price) : p.price
        if (price < activeRange.min || price > activeRange.max) return false
      }
      return true
    })

    const sorted = [...filtered].sort((a, b) => {
      switch (filters.sort) {
        case 'newest': return b.postedAt.localeCompare(a.postedAt)
        case 'price-asc': return effectivePrice(a) - effectivePrice(b)
        case 'price-desc': return effectivePrice(b) - effectivePrice(a)
        case 'area-desc': return b.areaSqm - a.areaSqm
        default:
          return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.postedAt.localeCompare(a.postedAt)
      }
    })

    const totalPages = Math.max(1, Math.ceil(sorted.length / PER_PAGE))
    const page = Math.min(filters.page, totalPages)
    return {
      results: sorted,
      totalPages,
      paged: sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE),
      counts: typeCounts,
    }
  }, [properties, filters, activeRange])

  const submitKeyword = (event: FormEvent) => {
    event.preventDefault()
    updateParams({ q: keyword.trim() })
  }

  const goToPage = (page: number) => {
    updateParams({ page: page > 1 ? String(page) : '' }, { resetPage: false })
    window.setTimeout(() => resultsTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  const agent = filters.agent ? getAgent(filters.agent) : null
  const activeFilterCount = filters.types.length + (filters.price !== 'any' ? 1 : 0) + (filters.beds !== 'any' ? 1 : 0) + (filters.furnishing !== 'any' ? 1 : 0) + (filters.agent ? 1 : 0)

  const purposeTabs: Array<{ key: PurposeFilter; label: string }> = [
    { key: 'all', label: 'ทั้งหมด' },
    { key: 'sale', label: 'ซื้อ' },
    { key: 'rent', label: 'เช่า' },
    { key: 'exchange', label: 'แลกเปลี่ยน' },
  ]

  const heading = filters.q ? `ผลการค้นหา “${filters.q}”` : PURPOSE_TITLE[filters.purpose]

  return (
    <div className="search-page">
      <section className="search-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="เส้นทางนำทาง">
            <Link to="/"><Home size={14} /> หน้าแรก</Link>
            <ChevronRight size={14} />
            <span>ค้นหาอสังหาริมทรัพย์</span>
          </nav>
          <div className="search-hero-row">
            <div>
              <span className="eyebrow"><Sparkles size={13} /> ค้นหาอัจฉริยะ</span>
              <h1>ค้นพบบ้านที่ใช่ สำหรับทุกช่วงเวลาของชีวิต</h1>
              <p>เลือกซื้อ เลือกเช่า หรือแลกเปลี่ยน จาก {properties.length.toLocaleString()} ประกาศที่คัดสรรแล้วทั่วประเทศ</p>
            </div>
            <div className="search-hero-stats">
              <div><strong>120K+</strong><span>ประกาศทั้งหมด</span></div>
              <div><strong>3,200+</strong><span>เอเจนต์มืออาชีพ</span></div>
              <div><strong>77</strong><span>จังหวัดทั่วไทย</span></div>
            </div>
          </div>

          <div className="search-bar-card">
            <form className="search-main-form" onSubmit={submitKeyword}>
              <div className="search-purpose-tabs">
                {purposeTabs.map((tab) => (
                  <button
                    type="button"
                    key={tab.key}
                    className={filters.purpose === tab.key ? 'active' : ''}
                    onClick={() => updateParams({ purpose: tab.key === 'all' ? '' : tab.key })}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="search-main-input">
                <Search size={19} />
                <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="ค้นหาชื่อโครงการ ทำเล หรือประเภทอสังหาฯ เช่น สุขุมวิท, อารีย์, บางนา" aria-label="คำค้นหา" />
                {keyword && <button type="button" className="clear-input" onClick={() => { setKeyword(''); updateParams({ q: '' }) }} aria-label="ล้างคำค้นหา"><X size={15} /></button>}
                <button type="submit" className="btn btn-primary"><Search size={17} /> ค้นหา</button>
              </div>
            </form>
            <div className="search-suggest">
              <span>ค้นยอดนิยม:</span>
              {POPULAR_LOCATIONS.slice(0, 6).map((loc) => (
                <button key={loc} onClick={() => { setKeyword(loc); updateParams({ q: loc }) }}>{loc}</button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="search-content">
        <div className="container">
          <div className="search-layout" ref={resultsTop}>
            <div className={`filters-backdrop ${filterOpen ? 'show' : ''}`} onClick={() => setFilterOpen(false)} />
            <aside className={`filters-panel ${filterOpen ? 'open' : ''}`} aria-label="ตัวกรองการค้นหา">
              <div className="filters-head">
                <h2><SlidersHorizontal size={18} /> ตัวกรอง</h2>
                <button type="button" onClick={resetFilters} className="reset-link"><RotateCcw size={14} /> ล้างทั้งหมด</button>
                <button type="button" className="filters-close" onClick={() => setFilterOpen(false)} aria-label="ปิดตัวกรอง"><X size={20} /></button>
              </div>

              {agent && (
                <div className="filter-block">
                  <h3>เอเจนต์</h3>
                  <div className="active-agent-chip">
                    <BadgeCheck size={15} /> {agent.name}
                    <button type="button" onClick={() => updateParams({ agent: '' })} aria-label="ลบตัวกรองเอเจนต์"><X size={14} /></button>
                  </div>
                </div>
              )}

              <div className="filter-block">
                <h3>ประเภทอสังหาฯ</h3>
                <div className="filter-checks">
                  {PROPERTY_TYPES.map((type) => (
                    <label key={type} className="check-row">
                      <input type="checkbox" checked={filters.types.includes(type)} onChange={() => toggleType(type)} />
                      <span className="check-box" />
                      <span className="check-label-text">{TYPE_LABELS[type]}</span>
                      <small>{counts[type] ?? 0}</small>
                    </label>
                  ))}
                </div>
              </div>

              <div className="filter-block">
                <h3>{filters.purpose === 'rent' ? 'ค่าเช่าต่อเดือน' : 'งบประมาณ (บาท)'}</h3>
                <div className="filter-pills vertical">
                  {rangeSet.map((range) => (
                    <button
                      type="button"
                      key={range.key}
                      className={filters.price === range.key ? 'active' : ''}
                      onClick={() => updateParams({ price: range.key })}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-block">
                <h3>จำนวนห้องนอน</h3>
                <div className="filter-pills four">
                  {['any', '1', '2', '3', '4'].map((bed) => (
                    <button
                      type="button"
                      key={bed}
                      className={filters.beds === bed ? 'active' : ''}
                      onClick={() => updateParams({ beds: bed })}
                    >
                      {bed === 'any' ? 'ไม่จำกัด' : `${bed}+`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-block">
                <h3>การตกแต่ง</h3>
                <div className="filter-pills vertical">
                  {([['any', 'ไม่จำกัด'], ['แต่งครบ', 'แต่งครบพร้อมอยู่'], ['บางส่วน', 'ตกแต่งบางส่วน'], ['ไม่รวมเฟอร์นิเจอร์', 'ไม่รวมเฟอร์นิเจอร์']] as Array<[FurnishingFilter, string]>).map(([value, label]) => (
                    <button
                      type="button"
                      key={value}
                      className={filters.furnishing === value ? 'active' : ''}
                      onClick={() => updateParams({ furnishing: value })}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-block">
                <h3>ทำเลใกล้รถไฟฟ้า</h3>
                <div className="bts-mini-list">
                  {BTS_STATIONS.slice(0, 6).map((station) => (
                    <button key={station} type="button" onClick={() => { setKeyword(station.replace(/^(BTS|MRT)\s/, '')); updateParams({ q: station.replace(/^(BTS|MRT)\s/, '') }); setFilterOpen(false) }}>
                      <MapPin size={13} /> {station}
                    </button>
                  ))}
                </div>
              </div>

              <button type="button" className="btn btn-primary btn-block filter-apply" onClick={() => setFilterOpen(false)}>
                ดูผลลัพธ์ {results.length} รายการ
              </button>
            </aside>

            <div className="search-results">
              <div className="results-head">
                <div>
                  <h2>{heading}</h2>
                  <p>พบ <strong>{results.length.toLocaleString()}</strong> ประกาศ{activeFilterCount > 0 ? ` · กรองแล้ว ${activeFilterCount} เงื่อนไข` : ''}</p>
                </div>
                <div className="results-tools">
                  <button type="button" className="mobile-filter-btn" onClick={() => setFilterOpen(true)}>
                    <SlidersHorizontal size={16} /> ตัวกรอง {activeFilterCount > 0 && <span>{activeFilterCount}</span>}
                  </button>
                  <label className="sort-select">
                    <span>เรียงตาม</span>
                    <select value={filters.sort} onChange={(e) => updateParams({ sort: e.target.value })}>
                      <option value="recommended">แนะนำ</option>
                      <option value="newest">ประกาศล่าสุด</option>
                      <option value="price-asc">ราคาต่ำ - สูง</option>
                      <option value="price-desc">ราคาสูง - ต่ำ</option>
                      <option value="area-desc">พื้นที่มากที่สุด</option>
                    </select>
                  </label>
                </div>
              </div>

              {(activeFilterCount > 0 || filters.q) && (
                <div className="active-chips">
                  {filters.q && (
                    <button type="button" className="active-chip" onClick={() => updateParams({ q: '' })}>“{filters.q}” <X size={13} /></button>
                  )}
                  {filters.types.map((type) => (
                    <button type="button" key={type} className="active-chip" onClick={() => toggleType(type)}>{TYPE_LABELS[type]} <X size={13} /></button>
                  ))}
                  {activeRange && activeRange.key !== 'any' && (
                    <button type="button" className="active-chip" onClick={() => updateParams({ price: 'any' })}>{activeRange.label} <X size={13} /></button>
                  )}
                  {filters.beds !== 'any' && (
                    <button type="button" className="active-chip" onClick={() => updateParams({ beds: 'any' })}>{filters.beds}+ ห้องนอน <X size={13} /></button>
                  )}
                  {filters.furnishing !== 'any' && (
                    <button type="button" className="active-chip" onClick={() => updateParams({ furnishing: 'any' })}>{filters.furnishing} <X size={13} /></button>
                  )}
                  {agent && (
                    <button type="button" className="active-chip" onClick={() => updateParams({ agent: '' })}>{agent.name} <X size={13} /></button>
                  )}
                </div>
              )}

              {paged.length > 0 ? (
                <>
                  <div className="property-grid cols-3 search-grid">
                    {paged.map((p) => <PropertyCard key={p.id} property={p} />)}
                  </div>
                  {totalPages > 1 && (
                    <nav className="pagination" aria-label="แบ่งหน้า">
                      <button type="button" disabled={filters.page <= 1} onClick={() => goToPage(filters.page - 1)} aria-label="หน้าก่อนหน้า"><ArrowLeft size={16} /></button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                        <button type="button" key={n} className={Math.min(filters.page, totalPages) === n ? 'active' : ''} onClick={() => goToPage(n)}>{n}</button>
                      ))}
                      <button type="button" disabled={filters.page >= totalPages} onClick={() => goToPage(filters.page + 1)} aria-label="หน้าถัดไป"><ArrowRight size={16} /></button>
                    </nav>
                  )}
                </>
              ) : (
                <div className="empty-state search-empty">
                  <span className="empty-icon"><SearchX size={34} /></span>
                  <h3>ไม่พบประกาศที่ตรงกับเงื่อนไขของคุณ</h3>
                  <p>ลองปรับช่วงราคา เปลี่ยนประเภทอสังหาฯ หรือล้างตัวกรองเพื่อดูประกาศเพิ่มเติม</p>
                  <div className="empty-actions">
                    <button type="button" className="btn btn-primary" onClick={resetFilters}><RotateCcw size={16} /> ล้างตัวกรองทั้งหมด</button>
                    <Link to="/post" className="btn btn-outline">ลงประกาศที่ต้องการค้นหา</Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
