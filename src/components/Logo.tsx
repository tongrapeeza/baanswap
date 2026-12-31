import { Link } from 'react-router-dom'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`brand ${light ? 'brand-light' : ''}`} aria-label="LivingInsider หน้าหลัก">
      <svg className="brand-icon" viewBox="0 0 48 48" aria-hidden="true">
        <defs>
          <linearGradient id="brandGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1cb5ad" />
            <stop offset="1" stopColor="#0d7f88" />
          </linearGradient>
        </defs>
        <path d="M7 22.5 24 8l17 14.5" fill="none" stroke="url(#brandGrad)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 21.5V39h24V21.5" fill="none" stroke="url(#brandGrad)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M20.5 39V29.5h7V39" fill="none" stroke="#ff9a3d" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="37.5" cy="11.5" r="4.5" fill="#ff9a3d" />
        <path d="M37.5 9.4v4.2M35.4 11.5h4.2" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span className="brand-copy">
        <span className="brand-name">Living<span>Insider</span></span>
        <span className="brand-tag">ศูนย์รวมข้อมูลอสังหาริมทรัพย์</span>
      </span>
    </Link>
  )
}
