import { Link } from 'react-router-dom'
import { ArrowRight, ChevronRight, Heart, Home, Search, Sparkles } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { PropertyCard } from '../components/PropertyCard'

export function FavoritesPage() {
  const { properties, favorites } = useApp()
  const saved = properties.filter((p) => favorites.includes(p.id))

  return (
    <div className="favorites-page">
      <section className="listing-hero favorites-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="เส้นทางนำทาง">
            <Link to="/"><Home size={14} /> หน้าแรก</Link>
            <ChevronRight size={14} />
            <span>รายการโปรดของฉัน</span>
          </nav>
          <div className="favorites-head">
            <div>
              <span className="eyebrow"><Heart size={13} /> รายการโปรดของฉัน</span>
              <h1>บ้านที่คุณบันทึกไว้</h1>
              <p>เก็บประกาศที่ถูกใจไว้เปรียบเทียบได้ทุกที่ ทุกเวลา และกลับมาดูต่อได้แม้ปิดเบราว์เซอร์</p>
            </div>
            {saved.length > 0 && <span className="favorites-count"><Heart size={18} fill="currentColor" /> {saved.length} ประกาศ</span>}
          </div>
        </div>
      </section>

      <section className="section favorites-content">
        <div className="container">
          {saved.length > 0 ? (
            <>
              <div className="favorites-toolbar">
                <span>แสดงรายการที่คุณบันทึกไว้ทั้งหมด {saved.length} ประกาศ</span>
                <Link to="/search" className="see-all">ค้นหาประกาศเพิ่ม <ArrowRight size={16} /></Link>
              </div>
              <div className="property-grid cols-3">
                {saved.map((p) => <PropertyCard key={p.id} property={p} />)}
              </div>
            </>
          ) : (
            <div className="empty-state favorites-empty">
              <span className="empty-icon"><Heart size={36} /></span>
              <h2>ยังไม่มีรายการโปรด</h2>
              <p>กดไอคอนหัวใจที่ประกาศที่คุณสนใจ แล้วกลับมาดูเปรียบเทียบได้ง่าย ๆ ที่นี่</p>
              <div className="empty-actions">
                <Link to="/search?purpose=sale" className="btn btn-primary btn-lg"><Search size={17} /> เริ่มค้นหาบ้านที่ใช่</Link>
                <Link to="/exchange" className="btn btn-outline btn-lg">ดูประกาศแลกเปลี่ยน</Link>
              </div>
              <div className="favorites-tip"><Sparkles size={15} /> เคล็ดลับ: บันทึกไว้ 3-5 ประกาศเพื่อเปรียบเทียบทำเลและราคาได้ง่ายขึ้น</div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
