import { Link } from 'react-router-dom'
import { ArrowUpRight, BadgeCheck, Clock3, MessageCircle, Star } from 'lucide-react'
import type { Agent } from '../data'

export function AgentAvatar({ agent, size = 'md' }: { agent: Agent; size?: 'sm' | 'md' | 'lg' }) {
  if (agent.logo) {
    return (
      <span className={`agent-logo agent-logo-${size}`} style={{ background: agent.logoBg ?? '#17352d' }}>
        {agent.logo}
      </span>
    )
  }
  return <img className={`agent-photo agent-photo-${size}`} src={agent.avatar} alt={agent.name} loading="lazy" />
}

export function AgentCard({ agent }: { agent: Agent }) {
  return (
    <article className="agent-card">
      <div className="agent-card-top">
        <AgentAvatar agent={agent} size="lg" />
        <div>
          <h3>{agent.name} {agent.verified && <BadgeCheck size={17} className="verified" aria-label="ยืนยันตัวตนแล้ว" />}</h3>
          <p>{agent.company}</p>
          <div className="agent-rating">
            <Star size={14} fill="currentColor" /> <strong>{agent.rating.toFixed(1)}</strong>
            <span>({agent.reviews} รีวิว)</span>
          </div>
        </div>
      </div>
      <div className="agent-tags">
        {agent.specialties.map((s) => <span key={s}>{s}</span>)}
      </div>
      <div className="agent-stats">
        <div><strong>{agent.listings}</strong><span>ประกาศที่เปิดขาย</span></div>
        <div><strong><Clock3 size={14} /> {agent.responseTime.replace('ภายใน ', '')}</strong><span>เวลาตอบกลับ</span></div>
      </div>
      <Link to={`/search?agent=${agent.id}`} className="agent-card-btn">
        <MessageCircle size={16} /> ดูประกาศของเอเจนต์
        <ArrowUpRight size={16} />
      </Link>
    </article>
  )
}
