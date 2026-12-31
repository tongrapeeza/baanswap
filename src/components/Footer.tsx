import { Link } from 'react-router-dom'
import {
  ArrowLeftRight,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Smartphone,
  Youtube,
} from 'lucide-react'
import { Logo } from './Logo'
import { POPULAR_LOCATIONS } from '../data'

const FOOTER_COLS: Array<{ title: string; links: Array<{ label: string; to: string }> }> = [
  {
    title: 'ซื้ออสังหาริมทรัพย์',
    links: [
      { label: 'คอนโดสำหรับซื้อ', to: '/search?purpose=sale&type=condo' },
      { label: 'บ้านเดี่ยวสำหรับซื้อ', to: '/search?purpose=sale&type=house' },
      { label: 'ทาวน์โฮมสำหรับซื้อ', to: '/search?purpose=sale&type=townhome' },
      { label: 'ที่ดินสำหรับซื้อ', to: '/search?purpose=sale&type=land' },
      { label: 'อาคารพาณิชย์', to: '/search?purpose=sale&type=commercial' },
    ],
  },
  {
    title: 'เช่าอสังหาริมทรัพย์',
    links: [
      { label: 'คอนโดให้เช่า', to: '/search?purpose=rent&type=condo' },
      { label: 'บ้านเดี่ยวให้เช่า', to: '/search?purpose=rent&type=house' },
      { label: 'ทาวน์โฮมให้เช่า', to: '/search?purpose=rent&type=townhome' },
      { label: 'แลกเปลี่ยนบ้าน', to: '/exchange' },
      { label: 'ประกาศทั้งหมด', to: '/search' },
    ],
  },
  {
    title: 'ทำเลยอดนิยม',
    links: POPULAR_LOCATIONS.slice(0, 6).map((loc) => ({ label: `อสังหาฯ ${loc}`, to: `/search?q=${encodeURIComponent(loc)}` })),
  },
  {
    title: 'บริการและช่วยเหลือ',
    links: [
      { label: 'ลงประกาศฟรี', to: '/post' },
      { label: 'Agent Finder', to: '/agents' },
      { label: 'ข่าวสารและบทความ', to: '/news' },
      { label: 'รายการโปรดของฉัน', to: '/favorites' },
      { label: 'คำนวณสินเชื่อบ้าน', to: '/property/1#calculator' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Logo light />
            <p>
              ศูนย์รวมประกาศซื้อ ขาย เช่า และแลกเปลี่ยนอสังหาริมทรัพย์ครบวงจร
              คัดสรรข้อมูลคุณภาพจากเจ้าของและตัวแทนมืออาชีพทั่วประเทศไทย
            </p>
            <div className="footer-contact">
              <span><Phone size={15} /> 02-123-4567</span>
              <span><Mail size={15} /> support@livinginsider.co.th</span>
              <span><MapPin size={15} /> อาคารสิงห์ ทาวเวอร์ ชั้น 18 ถ.สุขุมวิท 24 กรุงเทพฯ</span>
            </div>
            <div className="social-row">
              <a href="#facebook" aria-label="Facebook" onClick={(e) => e.preventDefault()}><Facebook size={17} /></a>
              <a href="#instagram" aria-label="Instagram" onClick={(e) => e.preventDefault()}><Instagram size={17} /></a>
              <a href="#youtube" aria-label="YouTube" onClick={(e) => e.preventDefault()}><Youtube size={18} /></a>
              <a href="#line" aria-label="LINE" onClick={(e) => e.preventDefault()}><Send size={16} /></a>
            </div>
          </div>

          <div className="footer-cols">
            {FOOTER_COLS.map((col) => (
              <div className="footer-col" key={col.title}>
                <h4>{col.title}</h4>
                <ul>
                  {col.links.map((link) => (
                    <li key={link.label}><Link to={link.to}>{link.label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="footer-apps">
          <div className="footer-app-copy">
            <span className="footer-app-icon"><Smartphone size={20} /></span>
            <div>
              <strong>ค้นหาบ้านที่ใช่ได้ทุกที่ ทุกเวลา</strong>
              <span>ดาวน์โหลดแอป LivingInsider รับแจ้งเตือนประกาศใหม่ก่อนใคร</span>
            </div>
          </div>
          <div className="store-buttons">
            <a href="#appstore" onClick={(e) => e.preventDefault()} className="store-btn">
              <span className="store-logo"></span>
              <span><small>ดาวน์โหลดบน</small><strong>App Store</strong></span>
            </a>
            <a href="#googleplay" onClick={(e) => e.preventDefault()} className="store-btn">
              <span className="store-logo play"></span>
              <span><small>ดาวน์โหลดบน</small><strong>Google Play</strong></span>
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 LivingInsider Co., Ltd. สงวนลิขสิทธิ์ทั้งหมด</span>
          <div className="footer-legal">
            <a href="#terms" onClick={(e) => e.preventDefault()}>ข้อกำหนดการใช้งาน</a>
            <a href="#privacy" onClick={(e) => e.preventDefault()}>นโยบายความเป็นส่วนตัว</a>
            <a href="#cookies" onClick={(e) => e.preventDefault()}>นโยบายคุกกี้</a>
            <span className="footer-safe"><ShieldCheck size={15} /> ประกาศปลอดภัย การันตีโดย LivingInsider</span>
          </div>
        </div>
      </div>
      <div className="footer-watermark" aria-hidden="true">
        <ArrowLeftRight size={14} /> ซื้อ ขาย เช่า แลกเปลี่ยน ครบจบในที่เดียว
      </div>
    </footer>
  )
}
