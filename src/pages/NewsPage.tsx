import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, ChevronRight, Clock3, Home, Mail, Newspaper, Send, Sparkles, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { POSTS } from '../data'
import type { Post } from '../data'

const CATEGORIES = ['ทั้งหมด', ...Array.from(new Set(POSTS.map((p) => p.category)))]

const POST_BODIES: Record<string, string[]> = {
  '1': [
    'การซื้อบ้านหลังแรกเป็นทั้งความฝันและความรับผิดชอบครั้งใหญ่ สิ่งแรกที่ควรทำคือประเมินสถานะการเงินของตัวเองอย่างตรงไปตรงมา ไม่ว่าจะเป็นรายได้ประจำ หนี้สินที่มีอยู่ เงินออมสำหรับเงินดาวน์ และเงินสำรองฉุกเฉินอย่างน้อย 6 เดือน',
    'จากนั้นจึงเริ่มกำหนดงบประมาณที่เหมาะกับความสามารถในการผ่อนชำระ พร้อมขออนุมัติสินเชื่อเบื้องต้นจากธนาคารก่อนมองหาบ้าน วิธีนี้จะช่วยให้รู้วงเงินที่กู้ได้จริง และไม่เสียเวลาไปกับบ้านที่เกินงบ',
    'ขั้นตอนถัดมาคือเลือกทำเลที่เหมาะกับไลฟ์สไตล์และเส้นทางเดินทางของสมาชิกในครอบครัว อย่าลืมสำรวจสภาพแวดล้อม ทั้งปัญหาน้ำท่วม เสียงรบกวน และสิ่งอำนวยความสะดวกในระยะเดินถึง',
    'เมื่อพบบ้านที่ถูกใจ ควรนัดชมบ้านอย่างน้อย 2 ครั้ง ในเวลาที่ต่างกัน ตรวจสอบโครงสร้าง ระบบไฟฟ้า ประปา และหลังคาอย่างละเอียด ก่อนยื่นข้อเสนอและทำสัญญาจอง',
    'สุดท้าย อย่าลืมตรวจบ้านก่อนโอน (Defect Check) และเก็บเอกสารสำคัญทั้งหมดไว้เป็นหลักฐาน การเตรียมตัวที่ดีจะทำให้การซื้อบ้านหลังแรกเป็นเรื่องน่าตื่นเต้นและปลอดภัยมากที่สุด',
  ],
  '2': [
    'ดอกเบี้ยบ้านเป็นปัจจัยที่ส่งผลต่อค่างวดรายเดือนตลอดอายุสัญญา โดยทั่วไปสินเชื่อบ้านในไทยมีให้เลือกทั้งแบบดอกเบี้ยลอยตัว (MRR/MLR/MOR) และแบบดอกเบี้ยคงที่ในช่วงปีแรก ๆ',
    'แบบดอกเบี้ยคงที่เหมาะกับผู้ที่ต้องการวางแผนงบประมาณรายเดือนให้แน่นอน เพราะรู้ค่างวดล่วงหน้าในช่วง 1-3 ปีแรก ขณะที่แบบลอยตัวมักมีอัตราเริ่มต้นต่ำกว่า แต่ค่างวดอาจเปลี่ยนแปลงตามตลาด',
    'ก่อนเลือก ควรเปรียบเทียบ APR หรืออัตราดอกเบี้ยที่แท้จริงตลอดช่วงโปรโมชั่น และสอบถามเงื่อนไขหลังหมดโปรฯ รวมถึงค่าธรรมเนียมการยื่นกู้ ค่าประเมิน และค่าจดจำนอง',
    'อีกกลยุทธ์ที่ช่วยประหยัดดอกเบี้ยคือการโปะเงินต้นเพิ่มเมื่อมีโบนัส หรือเลือกทำสัญญาระยะเวลาที่สั้นลงหากค่างวดไม่หนักเกินไป เพราะยิ่งกู้สั้น ดอกเบี้ยรวมก็ยิ่งน้อยลง',
  ],
  '3': [
    'ทำเลใกล้รถไฟฟ้ายังคงเป็นปัจจัยอันดับหนึ่งในการตัดสินใจเช่าคอนโดในกรุงเทพฯ โดยเฉพาะกลุ่มคนทำงานที่ต้องการประหยัดเวลาและค่าเดินทาง',
    'จากการสำรวจราคาและอัตราการเช่าในปี 2026 แนวสายสีน้ำเงินช่วงรัชดาฯ-พระราม 9 ยังมีอุปทานใหม่จำนวนมาก แต่ความต้องการเช่าก็เติบโตตามการกลับมาของนักท่องเที่ยวและแรงงานต่างชาติ',
    'สายสีเขียวช่วงอ่อนนุช-สำโรงมีราคาเข้าถึงง่ายกว่า แต่ได้ผลตอบแทนค่าเช่าที่น่าสนใจเมื่อเทียบกับราคาซื้อ ขณะที่ทองหล่อ-เอกมัยยังครองตำแหน่งทำเลพรีเมียมสำหรับกลุ่มผู้เช่าระดับบน',
    'นักลงทุนควรคำนวณผลตอบแทนสุทธิหลังหักค่าส่วนกลาง ภาษี และค่าดูแลรักษา รวมถึงศึกษาอุปสงค์ในอาคารนั้น ๆ ก่อนตัดสินใจซื้อเพื่อปล่อยเช่า',
  ],
  '4': [
    'การตรวจรับบ้านก่อนโอนเป็นขั้นตอนสำคัญที่เจ้าของบ้านมือใหม่ไม่ควรมองข้าม เพราะเป็นโอกาสสุดท้ายที่จะแจ้งผู้ประกอบการให้แก้ไขข้อบกพร่องได้โดยไม่มีค่าใช้จ่าย',
    'เริ่มจากตรวจพื้นที่ส่วนกลางและภายนอก เช่น หลังคา รางน้ำ ผนังภายนอก ประตูรั้ว และระบบระบายน้ำ ก่อนเข้าตรวจภายในห้องทีละห้อง ทั้งพื้น ผนัง ประตู หน้าต่าง และสุขภัณฑ์',
    'อย่าลืมทดสอบระบบไฟฟ้า โดยเสียบปลั๊กทดสอบทุกจุด เปิดสวิตช์ไฟทุกดวง และทดสอบระบบประปาโดยเปิดก๊อกทุกจุดพร้อมกันเพื่อเช็กแรงดันน้ำ',
    'ควรถ่ายรูปและวิดีโอข้อบกพร่องทุกจุด พร้อมจดบันทึกในเอกสารตรวจรับ และเก็บสำเนาไว้เป็นหลักฐานก่อนนัดตรวจซ้ำ การตรวจอย่างละเอียดจะช่วยลดค่าใช้จ่ายในการซ่อมแซมในอนาคต',
  ],
  '5': [
    'การแลกเปลี่ยนอสังหาริมทรัพย์เป็นทางเลือกที่น่าสนใจสำหรับเจ้าของบ้านที่ต้องการเปลี่ยนทำเลหรือขนาดที่อยู่อาศัย โดยไม่ต้องผ่านขั้นตอนการขายแล้วซื้อใหม่ให้ยุ่งยาก',
    'หัวใจสำคัญของการแลกเปลี่ยนคือการประเมินมูลค่าทรัพย์สินทั้งสองฝ่ายอย่างเป็นธรรม โดยอาจใช้ผู้ประเมินราคาอิสระหรือเปรียบเทียบราคาตลาดจากประกาศใกล้เคียงในทำเลเดียวกัน',
    'เมื่อตกลงมูลค่าได้แล้ว ทั้งสองฝ่ายควรทำสัญญาแลกเปลี่ยนเป็นลายลักษณ์อักษร ระบุรายละเอียดทรัพย์สิน ภาระผูกพัน ส่วนต่างที่ต้องชำระ และกำหนดวันโอนกรรมสิทธิ์ให้ชัดเจน',
    'ขั้นตอนสุดท้ายคือการชำระค่าธรรมเนียมการโอนและภาษีตามกฎหมาย ซึ่งโดยทั่วไปฝ่ายที่รับทรัพย์สินที่มีมูลค่าสูงกว่าจะเป็นผู้ชำระค่าธรรมเนียมในสัดส่วนที่มากกว่า แนะนำให้ปรึกษานิติกรหรือเอเจนต์ก่อนลงนามทุกครั้ง',
  ],
}

export function NewsPage() {
  const { showToast } = useApp()
  const [category, setCategory] = useState('ทั้งหมด')
  const [selected, setSelected] = useState<Post | null>(null)
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const filtered = useMemo(() => category === 'ทั้งหมด' ? POSTS : POSTS.filter((p) => p.category === category), [category])
  const featured = filtered[0]
  const rest = filtered.slice(1)

  useEffect(() => {
    if (!selected) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelected(null) }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [selected])

  const subscribe = (event: FormEvent) => {
    event.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('กรุณากรอกอีเมลให้ถูกต้อง')
      return
    }
    setError('')
    setSubscribed(true)
    showToast('สมัครรับข่าวสารเรียบร้อยแล้ว')
  }

  return (
    <div className="news-page">
      <section className="listing-hero news-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="เส้นทางนำทาง">
            <Link to="/"><Home size={14} /> หน้าแรก</Link>
            <ChevronRight size={14} />
            <span>ข่าวสารและบทความ</span>
          </nav>
          <div className="listing-hero-row">
            <div>
              <span className="eyebrow"><Newspaper size={14} /> LivingInsider Knowledge</span>
              <h1>เรื่องน่ารู้เรื่องบ้าน<br />จากผู้เชี่ยวชาญตัวจริง</h1>
              <p>คู่มือการซื้อ ขาย เช่า และลงทุนอสังหาริมทรัพย์ ที่อ่านง่าย นำไปใช้ได้จริง อัปเดตทุกสัปดาห์</p>
            </div>
            <div className="news-hero-card">
              <span><Sparkles size={18} /></span>
              <div><strong>บทความใหม่ทุกสัปดาห์</strong><small>กว่า 480 บทความโดยทีมผู้เชี่ยวชาญ</small></div>
            </div>
          </div>
          <div className="news-tabs">
            {CATEGORIES.map((cat) => (
              <button type="button" key={cat} className={category === cat ? 'active' : ''} onClick={() => setCategory(cat)}>{cat}</button>
            ))}
          </div>
        </div>
      </section>

      <section className="section news-content">
        <div className="container">
          {featured && (
            <button type="button" className="news-featured" onClick={() => setSelected(featured)}>
              <div className="news-featured-media">
                <img src={featured.image} alt={featured.title} />
                <span className="blog-cat">{featured.category}</span>
              </div>
              <div className="news-featured-copy">
                <span className="news-pick"><Sparkles size={14} /> บทความแนะนำ</span>
                <h2>{featured.title}</h2>
                <p>{featured.excerpt}</p>
                <div className="blog-meta">
                  <span><CalendarDays size={14} /> {featured.date}</span>
                  <span><Clock3 size={14} /> อ่าน {featured.readTime}</span>
                  <span>โดย {featured.author}</span>
                </div>
                <span className="news-read-btn">อ่านบทความฉบับเต็ม <ArrowRight size={17} /></span>
              </div>
            </button>
          )}

          {rest.length > 0 && (
            <div className="news-grid">
              {rest.map((post) => (
                <button type="button" className="blog-card news-card" key={post.id} onClick={() => setSelected(post)}>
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
                </button>
              ))}
            </div>
          )}

          <div className="newsletter-card">
            <div className="newsletter-copy">
              <span className="newsletter-icon"><Mail size={22} /></span>
              <div>
                <h3>Stay in the know — รับเรื่องบ้านก่อนใคร</h3>
                <p>สมัครรับจดหมายข่าวรายสัปดาห์ กับบทความเคล็ดลับการซื้อขาย และประกาศบ้านใหม่ที่คัดมาแล้ว</p>
              </div>
            </div>
            {subscribed ? (
              <div className="newsletter-done"><Sparkles size={18} /> สมัครเรียบร้อย! โปรดเช็กอีเมลของคุณ</div>
            ) : (
              <form className="newsletter-form" onSubmit={subscribe} noValidate>
                <div className="newsletter-input">
                  <Mail size={17} />
                  <input value={email} onChange={(e) => { setEmail(e.target.value); setError('') }} placeholder="กรอกอีเมลของคุณ" aria-label="อีเมลสำหรับรับข่าวสาร" />
                  <button type="submit">สมัครรับข่าวสาร <Send size={15} /></button>
                </div>
                {error && <span className="field-error">{error}</span>}
              </form>
            )}
          </div>
        </div>
      </section>

      {selected && (
        <div className="article-modal-root" role="dialog" aria-modal="true" aria-label={selected.title}>
          <div className="modal-overlay" onClick={() => setSelected(null)} />
          <article className="article-modal">
            <button type="button" className="modal-close" onClick={() => setSelected(null)} aria-label="ปิดบทความ"><X size={21} /></button>
            <div className="article-modal-media">
              <img src={selected.image} alt={selected.title} />
              <span className="blog-cat">{selected.category}</span>
            </div>
            <div className="article-modal-body">
              <div className="blog-meta">
                <span><CalendarDays size={14} /> {selected.date}</span>
                <span><Clock3 size={14} /> อ่าน {selected.readTime}</span>
                <span>โดย {selected.author}</span>
              </div>
              <h2>{selected.title}</h2>
              <p className="article-lead">{selected.excerpt}</p>
              {(POST_BODIES[selected.id] ?? [selected.excerpt]).map((para, idx) => <p key={idx}>{para}</p>)}
              <div className="article-modal-foot">
                <span><Sparkles size={15} /> ต้องการคำปรึกษาเรื่องบ้านเพิ่มเติม?</span>
                <Link to="/agents" className="btn btn-primary" onClick={() => setSelected(null)}>คุยกับเอเจนต์มืออาชีพ <ArrowRight size={16} /></Link>
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  )
}
