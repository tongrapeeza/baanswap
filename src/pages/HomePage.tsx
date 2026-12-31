import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BedDouble,
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Home,
  LandPlot,
  Newspaper,
  Rows3,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  UserRoundCheck,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { AgentCard } from '../components/AgentCard'
import { PropertyCard } from '../components/PropertyCard'
import { AGENTS, POSTS, PROJECTS, TYPE_LABELS } from '../data'
import type { PropertyType } from '../data'
import { thbShort } from '../lib/format'

const QUICK_CATS = [
  { label: 'คอนโด', count: '42,580 ประกาศ', icon: Building2, tone: 'blue', to: '/search?purpose=sale&type=condo' },
  { label: 'บ้านเดี่ยว', count: '18,240 ประกาศ', icon: Home, tone: 'orange', to: '/search?purpose=sale&type=house' },
  { label: 'ทาวน์โฮม', count: '9,610 ประกาศ', icon: Rows3, tone: 'violet', to: '/search?purpose=sale&type=townhome' },
  { label: 'ที่ดิน', count: '6,480 ประกาศ', icon: LandPlot, tone: 'green', to: '/search?purpose=sale&type=land' },
  { label: 'โครงการใหม่', count: '1,250 โครงการ', icon: Building2, tone: 'pink', to: '/#projects' },
  { label: 'แลกเปลี่ยน', count: '850 ประกาศ', icon: ArrowLeftRight, tone: 'purple', to: '/exchange' },
  { label: 'เอเจนต์', count: '3,200 คน', icon: UserRoundCheck, tone: 'teal', to: '/agents' },
  { label: 'ข่าวสาร', count: 'บทความใหม่', icon: Newspaper, tone: 'amber', to: '/news' },
]

const LATEST_TABS: Array<{ key: 'all' | PropertyType; label: string }> = [
  { key: 'all', label: 'ทั้งหมด' },
  { key: 'condo', label: 'คอนโด' },
  { key: 'house', label: 'บ้านเดี่ยว' },
  { key: 'townhome', label: 'ทาวน์โฮม' },
  { key: 'land', label: 'ที่ดิน' },
  { key: 'commercial', label: 'อาคารพาณิชย์' },
]

export function HomePage() {
  const { properties } = useApp()
  const location = useLocation()
  const [latestTab, setLatestTab] = useState<'all' | PropertyType>('all')
  const [visibleCount, setVisibleCount] = useState(9)
  const agentScroller = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (location.hash === '#projects') {
      const timer = window.setTimeout(() => {
        document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 80)
      return () => window.clearTimeout(timer)
    }
  }, [location.hash, location.key])

  useEffect(() => {
    setVisibleCount(9)
  }, [latestTab])

  const featured = useMemo(() => properties.filter((p) => p.featured).slice(0, 6), [properties])

  const latest = useMemo(() => {
    const filtered = latestTab === 'all'
      ? properties.filter((p) => !p.featured)
      : properties.filter((p) => p.type === latestTab)
    return filtered
  }, [properties, latestTab])

  const scrollAgents = (direction: number) => {
    agentScroller.current?.scrollBy({ left: direction * 360, behavior: 'smooth' })
  }

  return (
    <div className="home-page">
      {/* HERO */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-main">
              <div className="hero-copy">
                <span className="hero-eyebrow"><Sparkles size={14} /> ศูนย์รวมอสังหาฯ ครบวงจร</span>
                <h1>บ้านหลังต่อไปของคุณ<br /><em>เริ่มต้นที่นี่</em></h1>
                <p>ซื้อ ขาย เช่า หรือแลกเปลี่ยนบ้าน คอนโด และที่ดิน<br className="only-wide" /> คัดสรรจากเจ้าของและตัวแทนมืออาชีพทั่วประเทศ</p>
                <div className="hero-actions">
                  <Link to="/search?purpose=sale" className="btn hero-btn-primary">ค้นหาทรัพย์เลย <ArrowRight size={17} /></Link>
                  <Link to="/post" className="btn hero-btn-ghost">ลงประกาศฟรี</Link>
                </div>
                <div className="hero-stats">
                  <div><strong>120K+</strong><span>ประกาศคุณภาพ</span></div>
                  <span className="hero-stat-divider" />
                  <div><strong>2.4 ล้าน</strong><span>ผู้เข้าชม/เดือน</span></div>
                  <span className="hero-stat-divider" />
                  <div><strong>4.9/5</strong><span>คะแนนจากผู้ใช้</span></div>
                </div>
              </div>
              <div className="hero-visual" aria-hidden="true">
                <img src="img/properties/h07.jpg" alt="" />
                <div className="hero-visual-shade" />
                <div className="hero-float hero-float-listing">
                  <img src="img/condos/c04.jpg" alt="" />
                  <div>
                    <strong>Ideo Mobi สุขุมวิท 40</strong>
                    <span>1 ห้องนอน · ใกล้ BTS เอกมัย</span>
                    <b>฿ 3,650,000</b>
                  </div>
                </div>
                <div className="hero-float hero-float-live">
                  <span className="live-dot" /> ประกาศใหม่วันนี้ <strong>1,240</strong> รายการ
                </div>
                <div className="hero-float hero-float-rating">
                  <span className="rating-stars"><Star size={12} fill="currentColor" /><Star size={12} fill="currentColor" /><Star size={12} fill="currentColor" /><Star size={12} fill="currentColor" /><Star size={12} fill="currentColor" /></span>
                  <strong>4.9</strong>
                  <span>จาก 12,400+ รีวิว</span>
                </div>
              </div>
            </div>

            <aside className="hero-side" aria-label="โปรโมชั่น">
              <div className="promo-privilege">
                <div className="promo-privilege-top">
                  <span className="promo-brand"><span className="promo-brand-mark">L</span> LivingInsider</span>
                  <span className="promo-tier">MEMBER</span>
                </div>
                <div className="promo-chip" />
                <div className="promo-number">0812  ••••  ••••  2026</div>
                <div className="promo-holder">
                  <span>สมาชิกพิเศษ</span>
                  <strong>UNLOCK YOUR DREAM HOME</strong>
                </div>
                <div className="promo-privilege-foot">
                  <span>สิทธิประโยชน์พิเศษสำหรับสมาชิก</span>
                  <Link to="/agents" aria-label="สมัครสมาชิก"><ArrowUpRight size={16} /></Link>
                </div>
              </div>

              <Link to="/post" className="promo-care">
                <div className="promo-care-copy">
                  <span className="promo-care-tag"><ShieldCheck size={14} /> ฟรี! บริการช่วยเหลือ</span>
                  <h3>ประเมินราคาบ้าน<br />และคำนวณสินเชื่อ</h3>
                  <p>โดยผู้เชี่ยวชาญด้านอสังหาฯ</p>
                  <span className="promo-care-link">ปรึกษาเลย <ArrowRight size={15} /></span>
                </div>
                <div className="promo-care-art">
                  <img src="img/properties/h01.jpg" alt="" />
                  <span className="promo-care-badge"><TrendingUp size={14} /> ราคาตลาดวันนี้</span>
                </div>
              </Link>
            </aside>
          </div>

          {/* QUICK CATEGORIES */}
          <div className="quick-cats">
            {QUICK_CATS.map((cat) => {
              const Icon = cat.icon
              return (
                <Link to={cat.to} key={cat.label} className="quick-cat">
                  <span className={`quick-cat-icon tone-${cat.tone}`}><Icon size={22} /></span>
                  <span className="quick-cat-text">
                    <strong>{cat.label}</strong>
                    <small>{cat.count}</small>
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="section featured-section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow"><Sparkles size={13} /> คัดมาแล้วสำหรับคุณ</span>
              <h2>อสังหาริมทรัพย์แนะนำ</h2>
              <p>ประกาศคุณภาพที่ผ่านการคัดสรร ทั้งทำเล ราคา และความน่าเชื่อถือของเจ้าของประกาศ</p>
            </div>
            <Link to="/search?purpose=sale" className="see-all">ดูทั้งหมด <ArrowRight size={16} /></Link>
          </div>
          <div className="property-grid cols-3">
            {featured.map((p) => <PropertyCard key={p.id} property={p} />)}
          </div>
        </div>
      </section>

      {/* AGENTS */}
      <section className="section agents-section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow"><BadgeCheck size={14} /> LivingInsider Agent</span>
              <h2>เอเจนต์มืออาชีพที่พร้อมดูแลคุณ</h2>
              <p>ทุกคนผ่านการยืนยันตัวตน มีประสบการณ์ในพื้นที่ และมีผลงานที่ลูกค้ายืนยัน</p>
            </div>
            <div className="carousel-controls">
              <button onClick={() => scrollAgents(-1)} aria-label="เลื่อนไปก่อนหน้า"><ChevronLeft size={20} /></button>
              <button onClick={() => scrollAgents(1)} aria-label="เลื่อนไปถัดไป"><ChevronRight size={20} /></button>
            </div>
          </div>
          <div className="agent-scroller" ref={agentScroller}>
            {AGENTS.filter((a) => a.id !== 'me').map((agent) => <AgentCard key={agent.id} agent={agent} />)}
          </div>
        </div>
      </section>

      {/* PROJECTS */}
      <section className="section projects-section" id="projects">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow"><Building2 size={14} /> โครงการแนะนำ</span>
              <h2>โครงการคุณภาพ น่าอยู่ น่าลงทุน</h2>
              <p>รวมโครงการคอนโดและหมู่บ้านจัดสรรชั้นนำ พร้อมราคาเริ่มต้นและทำเลที่เดินทางสะดวก</p>
            </div>
            <Link to="/search?purpose=sale&type=condo" className="see-all">ดูทุกโครงการ <ArrowRight size={16} /></Link>
          </div>
          <div className="project-grid">
            {PROJECTS.map((project) => (
              <Link to={`/search?purpose=sale&q=${encodeURIComponent(project.name)}`} className="project-card" key={project.id}>
                <div className="project-media">
                  <img src={project.image} alt={project.name} loading="lazy" />
                  <span className="project-status">{project.status}</span>
                  <span className="project-logo" style={{ background: project.color }}>{project.logo}</span>
                </div>
                <div className="project-body">
                  <h3>{project.name}</h3>
                  <span className="project-loc">{project.location}</span>
                  <div className="project-meta">
                    <span>{project.bts}</span>
                    <span>{project.listingCount} ประกาศ</span>
                  </div>
                  <div className="project-price">
                    <small>ราคาเริ่มต้น</small>
                    <strong>{thbShort(project.priceFrom)}</strong>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* LATEST */}
      <section className="section latest-section">
        <div className="container">
          <div className="section-head latest-head">
            <div>
              <span className="eyebrow"><Clock3 size={14} /> อัปเดตล่าสุด</span>
              <h2>ประกาศใหม่น่าสนใจ</h2>
              <p>รวมประกาศล่าสุดจากเจ้าของและตัวแทนทั่วประเทศ อัปเดตทุกวัน</p>
            </div>
            <div className="filter-tabs light" role="tablist" aria-label="กรองประเภทอสังหาฯ">
              {LATEST_TABS.map((tab) => (
                <button
                  key={tab.key}
                  role="tab"
                  aria-selected={latestTab === tab.key}
                  className={latestTab === tab.key ? 'active' : ''}
                  onClick={() => setLatestTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          {latest.length > 0 ? (
            <>
              <div className="property-grid cols-3">
                {latest.slice(0, visibleCount).map((p) => <PropertyCard key={p.id} property={p} />)}
              </div>
              {visibleCount < latest.length && (
                <div className="load-more-wrap">
                  <button className="btn btn-outline btn-lg" onClick={() => setVisibleCount((v) => v + 9)}>
                    ดูประกาศเพิ่มเติม <ChevronRight size={17} />
                  </button>
                  <span>แสดง {Math.min(visibleCount, latest.length)} จาก {latest.length} ประกาศ</span>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <Building2 size={36} />
              <h3>ยังไม่มีประกาศในประเภทนี้</h3>
              <p>ลองเลือกประเภทอื่น หรือกลับมาดูใหม่ภายหลัง</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-banner">
            <div className="cta-deco cta-deco-1" />
            <div className="cta-deco cta-deco-2" />
            <div className="cta-copy">
              <span className="cta-kicker"><Home size={14} /> สำหรับเจ้าของทรัพย์สิน</span>
              <h2>มีทรัพย์สินให้ขายหรือปล่อยเช่า?<br />ลงประกาศฟรีกับเรา</h2>
              <p>เข้าถึงผู้ซื้อและผู้เช่ามากกว่า 2 ล้านคนต่อเดือน พร้อมเครื่องมือช่วยให้ประกาศของคุณขายได้เร็วขึ้น</p>
              <div className="cta-actions">
                <Link to="/post" className="btn btn-white btn-lg">ลงประกาศฟรี <ArrowRight size={17} /></Link>
                <Link to="/exchange" className="btn btn-ghost-light btn-lg"><ArrowLeftRight size={17} /> แลกเปลี่ยนบ้าน</Link>
              </div>
            </div>
            <div className="cta-art">
              <img src="img/properties/h06.jpg" alt="บ้านเดี่ยวทันสมัย" loading="lazy" />
              <div className="cta-stat cta-stat-top"><span className="cta-stat-icon"><UserRoundCheck size={17} /></span><div><strong>2.4 ล้าน+</strong><small>ผู้เข้าชมต่อเดือน</small></div></div>
              <div className="cta-stat cta-stat-bottom"><span className="cta-stat-icon"><TrendingUp size={17} /></span><div><strong>98%</strong><small>ประกาศได้ผลภายใน 30 วัน</small></div></div>
            </div>
          </div>
        </div>
      </section>

      {/* BLOG */}
      <section className="section blog-section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow"><Newspaper size={14} /> LivingInsider Knowledge</span>
              <h2>เรื่องน่ารู้ก่อนซื้อ ขาย และเช่าบ้าน</h2>
              <p>บทความและคู่มือจากผู้เชี่ยวชาญ ช่วยให้ทุกการตัดสินใจเรื่องบ้านของคุณง่ายขึ้น</p>
            </div>
            <Link to="/news" className="see-all">ดูบทความทั้งหมด <ArrowRight size={16} /></Link>
          </div>
          <div className="blog-grid">
            {POSTS.slice(0, 3).map((post) => (
              <Link to="/news" className="blog-card" key={post.id}>
                <div className="blog-media">
                  <img src={post.image} alt={post.title} loading="lazy" />
                  <span className="blog-cat">{post.category}</span>
                </div>
                <div className="blog-body">
                  <div className="blog-meta"><span><CalendarDays size={13} /> {post.date}</span><span><Clock3 size={13} /> อ่าน {post.readTime}</span></div>
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <span className="blog-more">อ่านต่อ <ArrowRight size={15} /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
