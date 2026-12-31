import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ArrowLeftRight,
  BadgeCheck,
  Bath,
  BedDouble,
  Building2,
  Calculator,
  CalendarDays,
  Camera,
  Car,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Copy,
  Eye,
  GraduationCap,
  Heart,
  Home,
  Hospital,
  Images,
  Layers,
  Mail,
  MapPin,
  Maximize,
  MessageCircle,
  Phone,
  SearchX,
  Send,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  TrainFront,
  Trees,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { AgentAvatar } from '../components/AgentCard'
import { MiniPropertyCard, PropertyCard } from '../components/PropertyCard'
import type { NearbyPlace, Property } from '../data'
import { PURPOSE_LABELS, TYPE_LABELS } from '../data'
import { cls, primaryPrice, priceSuffix, purposeLabel, thb } from '../lib/format'

const NEAR_TABS: Array<{ key: 'all' | NearbyPlace['category']; label: string }> = [
  { key: 'all', label: 'สถานที่สำคัญ' },
  { key: 'transport', label: 'การเดินทาง' },
  { key: 'education', label: 'สถาบันศึกษา' },
  { key: 'hospital', label: 'โรงพยาบาล' },
  { key: 'shopping', label: 'ศูนย์การค้า' },
]

const nearIcon = (category: NearbyPlace['category']) => {
  switch (category) {
    case 'transport': return <TrainFront size={16} />
    case 'education': return <GraduationCap size={16} />
    case 'hospital': return <Hospital size={16} />
    case 'shopping': return <ShoppingBag size={16} />
    default: return <Trees size={16} />
  }
}

const monthlyPayment = (principal: number, annualRate: number, years: number) => {
  const r = annualRate / 100 / 12
  const n = years * 12
  if (r === 0) return n > 0 ? principal / n : 0
  return principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1)
}

const formatDateThai = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function PropertyPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { properties, getAgent, isFavorite, toggleFavorite, showToast } = useApp()
  const property = properties.find((p) => p.id === id)

  const [galleryOpen, setGalleryOpen] = useState(false)
  const [galleryIndex, setGalleryIndex] = useState(0)
  const [showFullDesc, setShowFullDesc] = useState(false)
  const [nearTab, setNearTab] = useState<'all' | NearbyPlace['category']>('all')
  const [phoneRevealed, setPhoneRevealed] = useState(false)
  const [leadPhone, setLeadPhone] = useState('')
  const [leadError, setLeadError] = useState('')
  const [leadSent, setLeadSent] = useState(false)
  const [loan, setLoan] = useState(0)
  const [rate, setRate] = useState(5.5)
  const [years, setYears] = useState(30)

  const price = property?.price ?? 0
  const images = property?.images ?? []

  useEffect(() => {
    setGalleryOpen(false)
    setGalleryIndex(0)
    setShowFullDesc(false)
    setNearTab('all')
    setPhoneRevealed(false)
    setLeadPhone('')
    setLeadError('')
    setLeadSent(false)
    setLoan(Math.round((price * 0.8) / 100000) * 100000)
  }, [id, price])

  useEffect(() => {
    if (property) document.title = `${property.title} | LivingInsider`
    return () => { document.title = 'LivingInsider | ซื้อ ขาย เช่าอสังหาริมทรัพย์ครบวงจร' }
  }, [property])

  useEffect(() => {
    if (!galleryOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGalleryOpen(false)
      if (e.key === 'ArrowRight') setGalleryIndex((i) => (i + 1) % Math.max(images.length, 1))
      if (e.key === 'ArrowLeft') setGalleryIndex((i) => (i - 1 + Math.max(images.length, 1)) % Math.max(images.length, 1))
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [galleryOpen, images.length])

  const similar = useMemo(() => {
    if (!property) return []
    const others = properties.filter((p) => p.id !== property.id)
    const scored = others.map((p) => {
      let score = 0
      if (p.type === property.type) score += 3
      if (p.district === property.district) score += 2
      if (p.province === property.province) score += 1
      if (p.purpose === property.purpose) score += 2
      const diff = Math.abs(p.price - property.price) / Math.max(property.price, 1)
      if (diff < 0.35) score += 2
      return { p, score }
    })
    return scored.sort((a, b) => b.score - a.score).slice(0, 3).map((s) => s.p)
  }, [properties, property])

  const moreFromAgent = useMemo(() => {
    if (!property) return []
    const sameAgent = properties.filter((p) => p.id !== property.id && p.agentId === property.agentId)
    if (sameAgent.length >= 4) return sameAgent.slice(0, 4)
    const used = new Set([property.id, ...sameAgent.map((p) => p.id)])
    const fallback = properties.filter((p) => !used.has(p.id) && p.type === property.type)
    return [...sameAgent, ...fallback].slice(0, 4)
  }, [properties, property])

  if (!property) {
    return (
      <div className="notfound-page container">
        <span className="empty-icon"><SearchX size={34} /></span>
        <h1>ไม่พบประกาศที่คุณกำลังมองหา</h1>
        <p>ประกาศนี้อาจถูกลบหรือหมดอายุแล้ว ลองค้นหาอสังหาริมทรัพย์อื่นที่ตรงกับความต้องการของคุณ</p>
        <div className="empty-actions">
          <Link to="/search" className="btn btn-primary">ไปหน้าค้นหา</Link>
          <Link to="/" className="btn btn-outline">กลับหน้าหลัก</Link>
        </div>
      </div>
    )
  }

  const p: Property = property
  const agent = getAgent(p.agentId)
  const fav = isFavorite(p.id)
  const openGallery = (index: number) => { setGalleryIndex(index); setGalleryOpen(true) }
  const filteredNearby = nearTab === 'all' ? p.nearby : p.nearby.filter((n) => n.category === nearTab)

  const handleShare = async () => {
    const url = `${window.location.origin}${import.meta.env.BASE_URL}property/${p.id}`
    try {
      await navigator.clipboard.writeText(url)
      showToast('คัดลอกลิงก์ประกาศแล้ว นำไปแชร์ได้เลย')
    } catch {
      showToast('ไม่สามารถคัดลอกลิงก์ได้ในเบราว์เซอร์นี้', 'error')
    }
  }

  const handleCopyLine = async () => {
    try {
      await navigator.clipboard.writeText(agent.line)
      showToast(`คัดลอก LINE ID ${agent.line} แล้ว เพิ่มเพื่อนเพื่อสอบถามได้เลย`)
    } catch {
      showToast(`LINE ID: ${agent.line}`, 'info')
    }
  }

  const handleCall = () => {
    if (!phoneRevealed) {
      setPhoneRevealed(true)
      showToast(`เบอร์ติดต่อ ${agent.phone}`, 'info')
      return
    }
    window.location.href = `tel:${agent.phone.replace(/-/g, '')}`
  }

  const submitLead = (event: FormEvent) => {
    event.preventDefault()
    const clean = leadPhone.replace(/[\s-]/g, '')
    if (!/^0[0-9]{8,9}$/.test(clean)) {
      setLeadError('กรุณากรอกเบอร์โทรศัพท์ 9-10 หลัก ขึ้นต้นด้วย 0')
      return
    }
    setLeadError('')
    setLeadSent(true)
    showToast('ส่งความสนใจของคุณถึงเอเจนต์แล้ว')
  }

  const moveGallery = (step: number) => {
    setGalleryIndex((i) => (i + step + images.length) % images.length)
  }

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.project} ${p.subdistrict} ${p.district} ${p.province}`)}`
  const monthly = monthlyPayment(loan, rate, years)
  const totalPay = monthly * years * 12
  const totalInterest = Math.max(totalPay - loan, 0)
  const downPayment = Math.max(p.price - loan, 0)
  const sameAgentCount = properties.filter((x) => x.id !== p.id && x.agentId === p.agentId).length
  const moreTitle = sameAgentCount > 0 ? `ประกาศอื่นจาก ${agent.name}` : `ประกาศ${TYPE_LABELS[p.type]}อื่นที่น่าสนใจ`
  const postedText = p.postedLabel === 'เมื่อวานนี้' || p.postedLabel === 'เมื่อสักครู่'
    ? `ประกาศ${p.postedLabel}`
    : `ประกาศเมื่อ ${p.postedLabel.replace('ที่แล้ว', '').trim()}`

  return (
    <div className="pd-page">
      <div className="container">
        <nav className="breadcrumb pd-breadcrumb" aria-label="เส้นทางนำทาง">
          <Link to="/"><Home size={14} /></Link>
          <ChevronRight size={13} />
          <Link to={`/search?purpose=${p.purpose}`}>{PURPOSE_LABELS[p.purpose]}</Link>
          <ChevronRight size={13} />
          <Link to={`/search?purpose=${p.purpose}&type=${p.type}`}>{TYPE_LABELS[p.type]}</Link>
          <ChevronRight size={13} />
          <Link to={`/search?q=${encodeURIComponent(p.province)}`}>{p.province}</Link>
          <ChevronRight size={13} />
          <Link to={`/search?q=${encodeURIComponent(p.district)}`}>{p.district}</Link>
          <ChevronRight size={13} />
          <span className="crumb-current">{p.project}</span>
        </nav>

        <div className="pd-layout">
          <main className="pd-main">
            {/* GALLERY + TITLE */}
            <article className="pd-card pd-summary">
              <div className="pd-summary-top">
                <div className="pd-badges">
                  <span className={`badge badge-${p.purpose}`}>{purposeLabel(p.purpose)}</span>
                  <span className="pd-type-badge">{TYPE_LABELS[p.type]}</span>
                  {p.isNew && <span className="badge badge-new">ประกาศใหม่</span>}
                  <span className="pd-ref">รหัสประกาศ LI{String(p.id).padStart(6, '0')}</span>
                </div>
                <div className="pd-top-actions">
                  <button type="button" className="pd-action-btn" onClick={handleShare}><Share2 size={16} /> แชร์</button>
                  <button type="button" className={cls('pd-action-btn', fav && 'saved')} onClick={() => toggleFavorite(p.id)}>
                    <Heart size={16} fill={fav ? 'currentColor' : 'none'} /> {fav ? 'บันทึกแล้ว' : 'บันทึก'}
                  </button>
                </div>
              </div>

              <div className="pd-gallery">
                <button type="button" className="pd-gallery-main" onClick={() => openGallery(0)} aria-label="เปิดดูรูปภาพขนาดใหญ่">
                  <img src={images[0]} alt={p.title} />
                  <span className="pd-gallery-badge"><Images size={15} /> รูปภาพ {images.length}</span>
                  {p.images.length > 3 && (
                    <span className="pd-gallery-more"><Images size={16} /> ดูรูปทั้งหมด {p.images.length} รูป</span>
                  )}
                </button>
                <div className="pd-gallery-side">
                  {images.slice(1, 3).map((img, idx) => (
                    <button type="button" key={img + idx} className="pd-gallery-thumb" onClick={() => openGallery(idx + 1)} aria-label={`ดูรูปภาพที่ ${idx + 2}`}>
                      <img src={img} alt={`${p.title} รูปที่ ${idx + 2}`} />
                      {idx === 1 && (
                        <span className="pd-gallery-overlay"><Images size={17} /> ดูรูปทั้งหมด {p.images.length} รูป</span>
                      )}
                    </button>
                  ))}
                  {p.images.length < 3 && (
                    <div className="pd-gallery-thumb pd-gallery-placeholder">
                      <Images size={28} />
                      <span>{p.project}</span>
                    </div>
                  )}
                  <button type="button" className="pd-video-btn" onClick={() => showToast('วิดีโอแนะนำโครงการกำลังจะมาเร็ว ๆ นี้', 'info')}>
                    <span className="pd-play"><span>▶</span></span>
                    <span><strong>วิดีโอ 1 คลิป</strong><small>ชมบรรยากาศโครงการ</small></span>
                  </button>
                </div>
              </div>

              <div className="pd-title-block">
                <div className="pd-title-row">
                  <h1>{p.title}</h1>
                  <span className="pd-views"><Eye size={15} /> {p.views.toLocaleString()} ครั้ง</span>
                </div>
                <p className="pd-address"><MapPin size={16} /> {p.subdistrict}, {p.district}, {p.province} · {p.project}</p>
                <div className="pd-price-row">
                  <div className="pd-price-main">
                    <div className="pd-price">
                      {p.purpose === 'exchange' && <small className="pd-price-prefix">มูลค่าโดยประมาณ </small>}
                      {primaryPrice(p)}<small>{priceSuffix(p.purpose)}</small>
                    </div>
                    <div className="pd-price-sub">
                      {p.purpose === 'sale' && p.rentPrice && <span className="pd-rent-alt">เช่า {thb(p.rentPrice)}/เดือน</span>}
                      {p.purpose === 'exchange' && <span className="pd-rent-alt exchange">รับแลกเปลี่ยน: {p.exchangeFor}</span>}
                      {p.purpose === 'sale' && <span>ราคาต่อ ตร.ม. {thb(Math.round(p.price / p.areaSqm))}</span>}
                      {p.purpose === 'rent' && <span>สัญญาขั้นต่ำ 12 เดือน · ประกัน 2 เดือน</span>}
                      {p.purpose === 'exchange' && <span>ค่าธรรมเนียมโอนตามกฎหมาย</span>}
                    </div>
                  </div>
                  <div className="pd-posted-box">
                    <span><Clock3 size={14} /> {postedText}</span>
                    <span><CalendarDays size={14} /> อัปเดต {formatDateThai(p.postedAt)}</span>
                  </div>
                </div>
                {p.bts.length > 0 && (
                  <div className="pd-transit-chips">
                    {p.bts.map((b) => {
                      const stationName = b.replace(/\s+\d.*$/, '')
                      return (
                        <Link key={b} to={`/search?q=${encodeURIComponent(stationName.replace(/^(BTS|MRT)\s/, ''))}`} className="pd-transit-chip">
                          <TrainFront size={14} /> {b}
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            </article>

            {/* KEY INFO */}
            <article className="pd-card">
              <h2 className="pd-card-title">ข้อมูลอสังหาริมทรัพย์</h2>
              <div className="pd-keyinfo">
                <div><span className="pd-keyinfo-icon"><BedDouble size={20} /></span><span>ห้องนอน</span><strong>{p.beds > 0 ? `${p.beds} ห้อง` : '—'}</strong></div>
                <div><span className="pd-keyinfo-icon"><Bath size={20} /></span><span>ห้องน้ำ</span><strong>{p.baths > 0 ? `${p.baths} ห้อง` : '—'}</strong></div>
                <div><span className="pd-keyinfo-icon"><Maximize size={20} /></span><span>พื้นที่ใช้สอย</span><strong>{p.areaSqm.toLocaleString('en-US')} ตร.ม.</strong></div>
                <div><span className="pd-keyinfo-icon"><Layers size={20} /></span><span>{p.type === 'land' ? 'สถานะที่ดิน' : 'ชั้น'}</span><strong>{p.type === 'land' ? 'ถมแล้วบางส่วน' : p.floor ? `ชั้น ${p.floor}` : '—'}</strong></div>
                <div><span className="pd-keyinfo-icon"><Car size={20} /></span><span>ที่จอดรถ</span><strong>{p.parking > 0 ? `${p.parking} คัน` : '—'}</strong></div>
              </div>
            </article>

            {/* DESCRIPTION */}
            <article className="pd-card">
              <h2 className="pd-card-title">รายละเอียดประกาศ</h2>
              <div className="pd-facts">
                <div><span>โครงการ</span><strong>{p.project}</strong></div>
                <div><span>ประเภทอสังหาฯ</span><strong>{TYPE_LABELS[p.type]} · {PURPOSE_LABELS[p.purpose]}</strong></div>
                <div><span>ทำเลที่ตั้ง</span><strong>{p.subdistrict}, {p.district}, {p.province}</strong></div>
                <div><span>การตกแต่ง</span><strong>{p.furnishing}</strong></div>
                {p.landSqWah && <div><span>เนื้อที่ดิน</span><strong>{p.landSqWah.toLocaleString()} ตร.ว.</strong></div>}
                {p.purpose === 'sale' && p.rentPrice && <div><span>ราคาเช่า</span><strong>{thb(p.rentPrice)}/เดือน</strong></div>}
                {p.type !== 'land' && p.type !== 'commercial' && <div><span>เจ้าของประกาศ</span><strong>{agent.name}</strong></div>}
              </div>
              <div className="pd-description">
                {(showFullDesc ? p.description : p.description.slice(0, 2)).map((para, idx) => <p key={idx}>{para}</p>)}
              </div>
              {p.description.length > 2 && (
                <button type="button" className="pd-readmore" onClick={() => setShowFullDesc((v) => !v)}>
                  {showFullDesc ? 'ย่อรายละเอียด' : 'อ่านรายละเอียดเพิ่มเติม'}
                </button>
              )}
              {p.highlights.length > 0 && (
                <div className="pd-highlights">
                  <h3>จุดเด่นของทรัพย์สิน</h3>
                  <div className="pd-highlights-grid">
                    {p.highlights.map((h) => <div key={h}><CheckCircle2 size={17} /> <span>{h}</span></div>)}
                  </div>
                </div>
              )}
            </article>

            {/* AMENITIES */}
            <article className="pd-card">
              <h2 className="pd-card-title">สิ่งอำนวยความสะดวก</h2>
              <div className="pd-amenities">
                {p.amenities.map((a) => <div key={a}><span><CheckCircle2 size={15} /></span>{a}</div>)}
              </div>
            </article>

            {/* LOCATION */}
            <article className="pd-card">
              <div className="pd-card-head-row">
                <h2 className="pd-card-title">ทำเลและสถานที่ใกล้เคียง</h2>
                <span className="pd-location-label"><MapPin size={14} /> {p.district}, {p.province}</span>
              </div>
              <div className="pd-near-tabs" role="tablist">
                {NEAR_TABS.map((tab) => (
                  <button type="button" key={tab.key} role="tab" aria-selected={nearTab === tab.key} className={nearTab === tab.key ? 'active' : ''} onClick={() => setNearTab(tab.key)}>
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="pd-near-grid">
                {filteredNearby.map((n) => (
                  <div className="pd-near-item" key={n.name}>
                    <span className={`pd-near-icon cat-${n.category}`}>{nearIcon(n.category)}</span>
                    <span className="pd-near-name">{n.name}</span>
                    <span className="pd-near-dot" />
                    <span className="pd-near-distance">{n.distance}</span>
                  </div>
                ))}
              </div>
              <div className="pd-map" aria-label="แผนที่ทำเลโดยสังเขป">
                <div className="pd-map-grid" />
                <span className="pd-map-road road-1">ถนนสุขุมวิท</span>
                <span className="pd-map-road road-2">ทางด่วน</span>
                <span className="pd-map-road road-3">ถนนรัชดาภิเษก</span>
                <div className="pd-map-pin pin-main"><Home size={16} /><span>{p.project}</span></div>
                <div className="pd-map-pin pin-bts"><TrainFront size={13} /><span>{p.bts[0]}</span></div>
                <div className="pd-map-pin pin-mall"><ShoppingBag size={13} /><span>แหล่งช้อปปิ้ง</span></div>
                <div className="pd-map-pin pin-park"><Trees size={13} /><span>สวนสาธารณะ</span></div>
                <div className="pd-map-foot">
                  <span><MapPin size={14} /> แผนที่โดยสังเขป · ตำแหน่งอาจคลาดเคลื่อนเล็กน้อย</span>
                  <a href={googleMapsUrl} target="_blank" rel="noreferrer" className="btn btn-sm btn-primary">เปิดใน Google Maps</a>
                </div>
              </div>
            </article>

            {/* MORTGAGE CALCULATOR */}
            <article className="pd-card pd-calc" id="calculator">
              <div className="pd-card-head-row">
                <div>
                  <h2 className="pd-card-title"><Calculator size={20} /> คำนวณค่างวดสินเชื่อเบื้องต้น</h2>
                  <p className="pd-calc-sub">ประมาณการสำหรับสินเชื่อบ้านหรือคอนโด ใช้ประกอบการวางแผนเท่านั้น</p>
                </div>
              </div>
              <div className="calc-grid">
                <div className="calc-inputs">
                  <label className="calc-field">
                    <div><span>วงเงินกู้</span><strong>{thb(loan)}</strong></div>
                    <input type="range" min={500000} max={Math.max(20000000, Math.ceil((p.price * 1.2) / 100000) * 100000)} step={100000} value={Math.min(loan, Math.max(20000000, Math.ceil((p.price * 1.2) / 100000) * 100000))} onChange={(e) => setLoan(Number(e.target.value))} style={{ accentColor: '#0f8b8d' }} />
                    <div className="calc-range-labels"><span>฿ 500,000</span><span>เงินดาวน์ {thb(downPayment)} ({p.price > 0 ? Math.round((downPayment / p.price) * 100) : 0}%)</span></div>
                  </label>
                  <label className="calc-field">
                    <div><span>อัตราดอกเบี้ยเฉลี่ย (%/ปี)</span><strong>{rate.toFixed(1)}%</strong></div>
                    <input type="range" min={2} max={10} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} style={{ accentColor: '#0f8b8d' }} />
                    <div className="calc-range-labels"><span>2%</span><span>10%</span></div>
                  </label>
                  <label className="calc-field">
                    <div><span>ระยะเวลากู้</span><strong>{years} ปี</strong></div>
                    <input type="range" min={5} max={40} step={1} value={years} onChange={(e) => setYears(Number(e.target.value))} style={{ accentColor: '#0f8b8d' }} />
                    <div className="calc-range-labels"><span>5 ปี</span><span>40 ปี</span></div>
                  </label>
                </div>
                <div className="calc-result">
                  <span>ค่างวดประมาณการต่อเดือน</span>
                  <strong>{thb(monthly)}<small>/เดือน</small></strong>
                  <div className="calc-result-rows">
                    <div><span>ดอกเบี้ยรวมทั้งสัญญา</span><b>{thb(totalInterest)}</b></div>
                    <div><span>ยอดชำระรวมทั้งหมด</span><b>{thb(totalPay + downPayment)}</b></div>
                    <div><span>เงินดาวน์ (20%)</span><b>{thb(downPayment)}</b></div>
                  </div>
                  <button type="button" className="btn btn-white btn-block" onClick={() => showToast('ส่งข้อมูลให้ที่ปรึกษาสินเชื่อติดต่อกลับแล้ว')}>ให้ที่ปรึกษาสินเชื่อติดต่อฉัน</button>
                </div>
              </div>
            </article>

            {/* MORE FROM AGENT */}
            {moreFromAgent.length > 0 && (
              <section className="pd-more">
                <div className="pd-section-head">
                  <div>
                    <h2>{moreTitle}</h2>
                    <p>ประกาศอื่นที่อาจตรงกับความต้องการของคุณ</p>
                  </div>
                  <Link to={`/search?agent=${agent.id}`}>ดูทั้งหมด <ChevronRight size={15} /></Link>
                </div>
                <div className="pd-more-grid">
                  {moreFromAgent.map((item) => <MiniPropertyCard key={item.id} property={item} />)}
                </div>
              </section>
            )}

            {/* SIMILAR */}
            <section className="pd-similar">
              <div className="pd-section-head">
                <div>
                  <h2>ประกาศที่คล้ายกัน</h2>
                  <p>อสังหาริมทรัพย์ในทำเลและช่วงราคาใกล้เคียง</p>
                </div>
                <Link to={`/search?purpose=${p.purpose}&type=${p.type}`}>ดูเพิ่มเติม <ChevronRight size={15} /></Link>
              </div>
              <div className="property-grid cols-3">
                {similar.map((item) => <PropertyCard key={item.id} property={item} />)}
              </div>
            </section>

            <div className="pd-back-wrap">
              <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}><ArrowLeft size={16} /> ย้อนกลับ</button>
              <span>ประกาศนี้อยู่ระหว่างการดูแลโดย LivingInsider Trust & Safety</span>
            </div>
          </main>

          {/* SIDEBAR */}
          <aside className="pd-aside">
            <div className="pd-card agent-box" id="agent-card">
              <div className="agent-box-cover" />
              <div className="agent-box-head">
                <AgentAvatar agent={agent} size="lg" />
                <div className="agent-box-meta">
                  <h2>{agent.name} <BadgeCheck size={18} className="verified" /></h2>
                  <span>{agent.company}</span>
                  <div className="agent-box-rating">
                    <span className="stars"><Star size={13} fill="currentColor" /><Star size={13} fill="currentColor" /><Star size={13} fill="currentColor" /><Star size={13} fill="currentColor" /><Star size={13} fill="currentColor" /></span>
                    <strong>{agent.rating.toFixed(1)}</strong>
                    <small>({agent.reviews} รีวิว)</small>
                  </div>
                </div>
              </div>
              <div className="agent-box-tags">
                <span><CheckCircle2 size={13} /> ยืนยันตัวตนแล้ว</span>
                <span><Clock3 size={13} /> ตอบกลับ{agent.responseTime}</span>
                <span><Building2 size={13} /> ประกาศ {agent.listings} รายการ</span>
              </div>
              <p className="agent-box-about">{agent.about}</p>

              <form className="lead-form" onSubmit={submitLead} noValidate>
                <label htmlFor="lead-phone">สนใจประกาศนี้?</label>
                <div className={cls('lead-input', leadSent && 'sent')}>
                  <Phone size={17} />
                  <input
                    id="lead-phone"
                    inputMode="tel"
                    value={leadPhone}
                    onChange={(e) => { setLeadPhone(e.target.value); setLeadError('') }}
                    placeholder="กรอกเบอร์โทรศัพท์ของคุณ"
                    disabled={leadSent}
                    aria-invalid={Boolean(leadError)}
                  />
                  <button type="submit" aria-label="ส่งข้อมูลให้ติดต่อกลับ" disabled={leadSent}><Send size={16} /></button>
                </div>
                {leadError && <span className="lead-error" role="alert">{leadError}</span>}
                {leadSent ? (
                  <div className="lead-success" role="status"><CheckCircle2 size={17} /><span>ส่งข้อมูลสำเร็จ! {agent.name} จะติดต่อกลับภายใน 24 ชั่วโมง</span></div>
                ) : (
                  <small className="lead-hint">ฟรี! ไม่มีค่าใช้จ่าย เจ้าหน้าที่จะติดต่อกลับโดยเร็วที่สุด</small>
                )}
              </form>

              <div className="agent-contact-btns">
                <button type="button" className="btn btn-primary btn-block btn-lg" onClick={handleCall}>
                  <Phone size={18} /> {phoneRevealed ? `โทร ${agent.phone}` : `โทร ${agent.phoneDisplay}`}
                </button>
                <div className="agent-contact-two">
                  <button type="button" className="btn btn-line" onClick={handleCopyLine}><MessageCircle size={17} /> แชท LINE</button>
                  <a className="btn btn-outline" href={`mailto:${agent.email}?subject=${encodeURIComponent(`สอบถามประกาศ ${p.title}`)}`}><Mail size={17} /> อีเมล</a>
                </div>
                {phoneRevealed && (
                  <div className="agent-revealed">
                    <span>LINE: <strong>{agent.line}</strong></span>
                    <span>อีเมล: <strong>{agent.email}</strong></span>
                  </div>
                )}
              </div>

              <Link to={`/search?agent=${agent.id}`} className="agent-all-link">
                ดูประกาศทั้งหมดของ {agent.name} <ChevronRight size={16} />
              </Link>
              <div className="agent-safe"><ShieldCheck size={15} /> ประกาศนี้ได้รับการตรวจสอบจาก LivingInsider</div>
            </div>

            <div className="pd-card aside-tip">
              <h3><ShieldCheck size={18} /> ข้อแนะนำก่อนตัดสินใจ</h3>
              <ul>
                <li><span>1</span> นัดชมทรัพย์กับเอเจนต์ก่อนตกลงซื้อหรือเช่า</li>
                <li><span>2</span> ตรวจสอบกรรมสิทธิ์และหนังสือสัญญาให้ครบถ้วน</li>
                <li><span>3</span> หลีกเลี่ยงการโอนเงินมัดจำก่อนทำสัญญา</li>
              </ul>
            </div>

            <div className="aside-promo">
              <span className="aside-promo-kicker">สำหรับเจ้าของทรัพย์สิน</span>
              <h3>มีบ้านหลังนี้ให้ขาย?<br />ให้เราช่วยหาผู้ซื้อที่ใช่</h3>
              <p>ลงประกาศฟรี รับความสนใจจากผู้ซื้อมากกว่า 2 ล้านคนต่อเดือน</p>
              <Link to="/post" className="btn btn-white btn-block">ลงประกาศฟรี <ChevronRight size={16} /></Link>
            </div>
          </aside>
        </div>
      </div>

      {/* MOBILE STICKY ACTION BAR */}
      <div className="pd-mobile-bar">
        <div className="pd-mobile-price">
          <span>{purposeLabel(p.purpose)}</span>
          <strong>{primaryPrice(p)}<small>{priceSuffix(p.purpose)}</small></strong>
        </div>
        <button type="button" className={cls('pd-mobile-fav', fav && 'active')} onClick={() => toggleFavorite(p.id)} aria-label="บันทึกประกาศ"><Heart size={20} fill={fav ? 'currentColor' : 'none'} /></button>
        <button type="button" className="btn btn-line" onClick={handleCopyLine} aria-label="แชทผ่าน LINE"><MessageCircle size={18} /></button>
        <button type="button" className="btn btn-primary" onClick={handleCall}><Phone size={17} /> {phoneRevealed ? 'โทรเลย' : 'ติดต่อเอเจนต์'}</button>
      </div>

      {/* LIGHTBOX */}
      {galleryOpen && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`รูปภาพ ${p.title}`}>
          <div className="lightbox-top">
            <span><Images size={17} /> รูปภาพ {galleryIndex + 1} / {images.length}</span>
            <button type="button" onClick={() => setGalleryOpen(false)} aria-label="ปิดแกลเลอรี"><X size={24} /></button>
          </div>
          <div className="lightbox-stage">
            <button type="button" className="lightbox-nav prev" onClick={() => moveGallery(-1)} aria-label="รูปก่อนหน้า"><ArrowLeft size={24} /></button>
            <img src={images[galleryIndex]} alt={`${p.title} รูปที่ ${galleryIndex + 1}`} />
            <button type="button" className="lightbox-nav next" onClick={() => moveGallery(1)} aria-label="รูปถัดไป"><ArrowRight size={24} /></button>
          </div>
          <div className="lightbox-thumbs">
            {images.map((img, idx) => (
              <button type="button" key={img + idx} className={idx === galleryIndex ? 'active' : ''} onClick={() => setGalleryIndex(idx)} aria-label={`ไปรูปที่ ${idx + 1}`}>
                <img src={img} alt="" />
              </button>
            ))}
          </div>
          <div className="lightbox-caption">
            <div><strong>{p.project}</strong><span>{p.title}</span></div>
            <div className="lightbox-actions">
              <button type="button" onClick={() => toggleFavorite(p.id)}><Heart size={16} fill={fav ? 'currentColor' : 'none'} /> {fav ? 'บันทึกแล้ว' : 'บันทึกประกาศ'}</button>
              <button type="button" onClick={() => { setGalleryOpen(false); document.getElementById('agent-card')?.scrollIntoView({ behavior: 'smooth' }) }}><MessageCircle size={16} /> สอบถามเอเจนต์</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
