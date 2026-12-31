import { Link } from 'react-router-dom'
import { ArrowLeft, Home, Search } from 'lucide-react'

export function NotFoundPage() {
  return (
    <div className="notfound-page container">
      <span className="notfound-code">404</span>
      <h1>ไม่พบหน้าที่คุณกำลังค้นหา</h1>
      <p>หน้าเว็บนี้อาจถูกย้ายหรือไม่มีอยู่จริง กลับไปเริ่มค้นหาบ้านหลังที่ใช่ของคุณได้เลย</p>
      <div className="empty-actions">
        <Link to="/" className="btn btn-primary btn-lg"><Home size={17} /> กลับหน้าหลัก</Link>
        <Link to="/search" className="btn btn-outline btn-lg"><Search size={17} /> ค้นหาอสังหาริมทรัพย์</Link>
      </div>
      <Link to="/" className="notfound-back"><ArrowLeft size={14} /> ย้อนกลับ</Link>
    </div>
  )
}
