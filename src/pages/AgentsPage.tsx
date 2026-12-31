import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, Building2, ChevronRight, Home, Search, ShieldCheck, Sparkles, Star, UserRoundCheck, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { AgentCard } from '../components/AgentCard'
import { AGENTS } from '../data'

const SPECIALTY_FILTERS = [
  { key: 'all', label: 'เอเจนต์ทั้งหมด' },
  { key: 'คอนโด', label: 'คอนโด' },
  { key: 'บ้านเดี่ยว', label: 'บ้านเดี่ยว' },
  { key: 'เช่า', label: 'เช่า / ต่างชาติ' },
  { key: 'แลกเปลี่ยน', label: 'แลกเปลี่ยน' },
  { key: 'ลงทุน', label: 'ลงทุน' },
]

export function AgentsPage() {
  const { showToast } = useApp()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')

  const agents = useMemo(() => {
    const kw = query.trim().toLowerCase()
    return AGENTS.filter((a) => a.id !== 'me').filter((agent) => {
      const matchFilter = filter === 'all' || agent.specialties.some((s) => s.toLowerCase().includes(filter.toLowerCase()))
      const haystack = `${agent.name} ${agent.company} ${agent.specialties.join(' ')} ${agent.about}`.toLowerCase()
      return matchFilter && (!kw || haystack.includes(kw))
    })
  }, [query, filter])

  const reset = () => { setQuery(''); setFilter('all') }

  return (
    <div className="agents-page">
      <section className="listing-hero agents-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="เส้นทางนำทาง">
            <Link to="/"><Home size={14} /> หน้าแรก</Link>
            <ChevronRight size={14} />
            <span>Agent Finder</span>
          </nav>
          <div className="listing-hero-row">
            <div>
              <span className="eyebrow"><Sparkles size={13} /> LivingInsider Agent Finder</span>
              <h1>ค้นหาเอเจนต์มืออาชีพ<br />ในทำเลที่คุณต้องการ</h1>
              <p>ทุกคนผ่านการยืนยันตัวตน ตรวจสอบผลงานจริง และพร้อมดูแลคุณตั้งแต่ค้นหาบ้านจนถึงวันโอนกรรมสิทธิ์</p>
            </div>
            <div className="agents-hero-stats">
              <div><strong>3,200+</strong><span>เอเจนต์ทั่วประเทศ</span></div>
              <div><strong>4.9/5</strong><span>คะแนนเฉลี่ยจากลูกค้า</span></div>
              <div><strong>28,000+</strong><span>ดีลสำเร็จในปี 2026</span></div>
            </div>
          </div>
          <div className="agents-search-card">
            <div className="agents-search-input">
              <Search size={19} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหาชื่อเอเจนต์ บริษัท หรือความเชี่ยวชาญ เช่น รัชดา, ทองหล่อ, ต่างชาติ" aria-label="ค้นหาเอเจนต์" />
              {query && <button type="button" onClick={() => setQuery('')} aria-label="ล้างคำค้นหา"><X size={16} /></button>}
            </div>
            <div className="agents-chips">
              {SPECIALTY_FILTERS.map((f) => (
                <button type="button" key={f.key} className={filter === f.key ? 'active' : ''} onClick={() => setFilter(f.key)}>{f.label}</button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section agents-list-section">
        <div className="container">
          <div className="section-head compact">
            <div>
              <h2>เอเจนต์ที่พร้อมดูแลคุณ <span className="count-badge">{agents.length} คน</span></h2>
              <p>เรียงตามคะแนนและผลงานที่ได้รับการยืนยันจากลูกค้าจริง</p>
            </div>
            <div className="agents-trust"><ShieldCheck size={17} /> ตรวจสอบตัวตนทุกโปรไฟล์</div>
          </div>
          {agents.length > 0 ? (
            <div className="agents-grid">
              {agents.map((agent) => <AgentCard key={agent.id} agent={agent} />)}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon"><UserRoundCheck size={32} /></span>
              <h3>ไม่พบเอเจนต์ที่ตรงกับเงื่อนไข</h3>
              <p>ลองค้นหาด้วยคำอื่น หรือดูเอเจนต์ทั้งหมดอีกครั้ง</p>
              <button type="button" className="btn btn-primary" onClick={reset}>ดูเอเจนต์ทั้งหมด</button>
            </div>
          )}
        </div>
      </section>

      <section className="agents-why-section">
        <div className="container">
          <div className="agents-why-grid">
            <div>
              <span className="eyebrow"><BadgeCheck size={14} /> ทำไมต้องเลือกเอเจนต์จาก LivingInsider</span>
              <h2>มั่นใจได้ทุกดีล เพราะเราเลือกสรรเอเจนต์อย่างดี</h2>
              <p>เราไม่เพียงแค่แสดงรายชื่อ แต่ตรวจสอบประวัติ ผลงาน และความคิดเห็นจากลูกค้าจริง เพื่อให้คุณมั่นใจว่ากำลังคุยกับมืออาชีพ</p>
              <Link to="/search" className="btn btn-primary">เริ่มค้นหาทรัพย์กับเอเจนต์ <ArrowRight size={17} /></Link>
            </div>
            <div className="agents-why-cards">
              <div><span><ShieldCheck size={21} /></span><strong>ยืนยันตัวตนแล้ว</strong><p>ตรวจสอบบัตรประชาชนและใบอนุญาตตัวแทนก่อนเผยแพร่โปรไฟล์</p></div>
              <div><span><Star size={21} /></span><strong>รีวิวจากลูกค้าจริง</strong><p>คะแนนและรีวิวมาจากผู้ใช้ที่ปิดดีลผ่านระบบเท่านั้น</p></div>
              <div><span><Building2 size={21} /></span><strong>เชี่ยวชาญเฉพาะทำเล</strong><p>เลือกเอเจนต์ที่รู้จักทุกซอยและราคาตลาดในพื้นที่ที่คุณสนใจ</p></div>
              <div><span><UserRoundCheck size={21} /></span><strong>ดูแลตั้งแต่ต้นจนจบ</strong><p>ช่วยนัดชม ตรวจสอบสัญญา และประสานงานจนถึงวันโอน</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="agents-join">
        <div className="container">
          <div className="agents-join-card">
            <div>
              <span className="eyebrow light"><Sparkles size={13} /> สำหรับตัวแทนและนายหน้า</span>
              <h2>เป็นเอเจนต์กับ LivingInsider</h2>
              <p>เข้าถึงผู้ซื้อและผู้เช่ากว่า 2.4 ล้านคนต่อเดือน ฟรีค่าสมัคร พร้อมเครื่องมือช่วยปิดการขาย</p>
            </div>
            <button type="button" className="btn btn-white btn-lg" onClick={() => showToast('ส่งคำขอสมัครเอเจนต์แล้ว ทีมงานจะติดต่อกลับภายใน 1 วันทำการ')}>สมัครเป็นเอเจนต์ <ArrowRight size={17} /></button>
          </div>
        </div>
      </section>
    </div>
  )
}
