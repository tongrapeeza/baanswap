import { Link } from 'react-router-dom'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`brand ${light ? 'brand-light' : ''}`} aria-label="ThaiHome หน้าหลัก">
      <svg className="brand-icon" viewBox="0 0 48 48" aria-hidden="true">
        <defs>
          <linearGradient id="brandGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1cb5ad" />
            <stop offset="1" stopColor="#0d7f88" />
          </linearGradient>
        </defs>
        <path d="M7 22.5 24 8l17 14.5" fill="none" stroke="url(#brandGrad)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 21.5V39h24V21.5" fill="none" stroke="url(#brandGrad)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18.5 26.5h10.5m0 0-3-3m3 3-3 3" fill="none" stroke="#ff9a3d" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M29.5 34H19m0 0 3-3m-3 3 3 3" fill="none" stroke="#0d7f88" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="brand-copy">
        <span className="brand-name">Thai<span>Home</span></span>
        <span className="brand-tag">ศูนย์รวมข้อมูลอสังหาริมทรัพย์</span>
      </span>
    </Link>
  )
}
