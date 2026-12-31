import { useNavigate } from 'react-router-dom'
import { Bath, BedDouble, Camera, Heart, Maximize, MapPin, ArrowLeftRight, TrainFront } from 'lucide-react'
import type { Property } from '../data'
import { useApp } from '../context/AppContext'
import { thb, primaryPrice, priceSuffix, propertyPath, purposeLabel, cls } from '../lib/format'

interface Props {
  property: Property
  className?: string
}

const cardTitle = (p: Property) => {
  if (p.project && p.title.startsWith(p.project)) {
    const rest = p.title.slice(p.project.length).replace(/^[\s\-:|–]+/, '').trim()
    if (rest.length >= 8) return rest.charAt(0).toUpperCase() + rest.slice(1)
  }
  return p.title
}

export function PropertyCard({ property: p, className }: Props) {
  const navigate = useNavigate()
  const { isFavorite, toggleFavorite } = useApp()
  const fav = isFavorite(p.id)
  const go = () => navigate(propertyPath(p.id))
  const shownTitle = cardTitle(p)

  return (
    <article
      className={cls('prop-card', className)}
      onClick={go}
      onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) go() }}
      role="link"
      tabIndex={0}
      aria-label={`${p.title} ราคา ${primaryPrice(p)} บาท`}
    >
      <div className="prop-media">
        <img src={p.images[0]} alt={p.title} loading="lazy" />
        <div className="prop-badges">
          <span className={`badge badge-${p.purpose}`}>{purposeLabel(p.purpose)}</span>
          {p.isNew && <span className="badge badge-new">ใหม่</span>}
          {p.isUserListing && <span className="badge badge-user">ประกาศของคุณ</span>}
        </div>
        <button
          type="button"
          className={cls('fav-btn', fav && 'active')}
          aria-label={fav ? 'นำออกจากรายการโปรด' : 'บันทึกไว้ในรายการโปรด'}
          aria-pressed={fav}
          onClick={(e) => { e.stopPropagation(); toggleFavorite(p.id) }}
        >
          <Heart size={18} fill={fav ? 'currentColor' : 'none'} />
        </button>
        <span className="photo-count"><Camera size={13} /> {p.images.length}</span>
      </div>
      <div className="prop-body">
        <div className="prop-project">{p.project}</div>
        <h3 className="prop-title">{shownTitle}</h3>
        <div className="prop-loc"><MapPin size={14} /> {p.district}, {p.province}</div>
        <div className="prop-specs">
          {(p.beds > 0 || p.baths > 0) && (
            <>
              <span><BedDouble size={15} /> {p.beds} ห้องนอน</span>
              <span><Bath size={15} /> {p.baths} ห้องน้ำ</span>
            </>
          )}
          <span><Maximize size={15} /> {p.areaSqm.toLocaleString('en-US')} ตร.ม.</span>
        </div>
        {p.purpose === 'exchange' && p.exchangeFor && (
          <div className="prop-exchange"><ArrowLeftRight size={14} /><span>{p.exchangeFor}</span></div>
        )}
        <div className="prop-price-row">
          <div className="prop-price">
            {p.purpose === 'exchange' && <small className="price-prefix">มูลค่าโดยประมาณ </small>}
            {primaryPrice(p)}
            {p.purpose !== 'exchange' && <small>{priceSuffix(p.purpose)}</small>}
          </div>
          {p.purpose === 'sale' && p.rentPrice && (
            <div className="prop-rent">เช่า {thb(p.rentPrice)}/เดือน</div>
          )}
        </div>
        <div className="prop-foot">
          <div className="prop-chips">
            {p.bts.slice(0, 2).map((b) => (
              <span className="chip-bts" key={b}><TrainFront size={12} /> {b.replace(' 600 ม.', '').replace(' 450 ม.', '')}</span>
            ))}
          </div>
          <span className="prop-posted">{p.postedLabel}</span>
        </div>
      </div>
    </article>
  )
}

export function MiniPropertyCard({ property: p, onClick }: { property: Property; onClick?: () => void }) {
  const navigate = useNavigate()
  const go = onClick ?? (() => navigate(propertyPath(p.id)))
  const shownTitle = cardTitle(p)
  return (
    <article
      className="mini-prop"
      onClick={go}
      role="link"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') go() }}
    >
      <div className="mini-prop-media">
        <img src={p.images[0]} alt={p.title} loading="lazy" />
        <span className={`badge badge-${p.purpose}`}>{purposeLabel(p.purpose)}</span>
      </div>
      <div className="mini-prop-body">
        <strong>{shownTitle}</strong>
        <span className="mini-prop-loc"><MapPin size={12} /> {p.district}, {p.province}</span>
        {(p.beds > 0 || p.baths > 0) && (
          <span className="mini-prop-spec"><BedDouble size={13} /> {p.beds} <Bath size={13} /> {p.baths} <Maximize size={13} /> {p.areaSqm} ตร.ม.</span>
        )}
        <span className="mini-prop-price">{primaryPrice(p)}<small>{priceSuffix(p.purpose)}</small></span>
      </div>
    </article>
  )
}
