import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeftRight,
  ArrowRight,
  BadgeCheck,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  FileSignature,
  Handshake,
  Home,
  KeyRound,
  Repeat2,
  Scale,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { PropertyCard } from '../components/PropertyCard'
import { thb, thbShort } from '../lib/format'

const STEPS = [
  { icon: Home, title: '1. แจ้งทรัพย์และความต้องการ', desc: 'ลงประกาศทรัพย์สินของคุณ พร้อมระบุสิ่งที่อยากได้และงบส่วนต่างที่รับได้' },
  { icon: Repeat2, title: '2. จับคู่และเจรจา', desc: 'ทีมงานช่วยจับคู่กับเจ้าของอีกฝ่ายที่น่าสนใจ นัดชมทรัพย์ทั้งสองฝั่งก่อนตัดสินใจ' },
  { icon: FileSignature, title: '3. ทำสัญญาและโอน', desc: 'ตกลงเงื่อนไขส่วนต่าง ทำสัญญาแลกเปลี่ยนและโอนกรรมสิทธิ์อย่างถูกต้องตามกฎหมาย' },
]

const FAQS = [
  { q: 'แลกเปลี่ยนบ้านต้องใช้เงินสดไหม?', a: 'ไม่จำเป็น หากมูลค่าทรัพย์สินทั้งสองฝ่ายไม่เท่ากัน ฝ่ายที่ได้ทรัพย์มูลค่าสูงกว่าจะจ่ายส่วนต่างเป็นเงินสดหรือทรัพย์สินอื่นเพิ่มเติมได้ตามข้อตกลง ทั้งนี้ขึ้นอยู่กับเงื่อนไขที่ทั้งสองฝ่ายยอมรับร่วมกัน' },
  { q: 'ค่าใช้จ่ายในการโอนกรรมสิทธิ์ใครเป็นคนจ่าย?', a: 'โดยปกติค่าธรรมเนียมการโอน 2% ของราคาประเมินและค่าภาษีธุรกิจเฉพาะจะแบ่งกันตามข้อตกลง ซึ่งส่วนใหญ่ฝ่ายละ 50% หรือแล้วแต่การเจรจา LivingInsider แนะนำให้ระบุให้ชัดเจนในสัญญาแลกเปลี่ยนก่อนดำเนินการ' },
  { q: 'สามารถแลกบ้านที่ยังผ่อนอยู่ได้หรือไม่?', a: 'ได้ แต่ต้องแจ้งให้ธนาคารทราบและดำเนินการ refinance หรือโอนสินเชื่อให้ครบถ้วนก่อนโอนกรรมสิทธิ์ ทีมงานและเอเจนต์จะช่วยประสานงานกับสถาบันการเงินให้คุณ' },
  { q: 'ลงประกาศแลกเปลี่ยนมีค่าใช้จ่ายไหม?', a: 'ลงประกาศแลกเปลี่ยนบ้านกับ LivingInsider ฟรี ไม่มีค่าใช้จ่าย และคุณสามารถอัปเดตรายละเอียดได้ตลอดจนกว่าจะปิดดีล' },
]

export function ExchangePage() {
  const { properties } = useApp()
  const [myValue, setMyValue] = useState(5200000)
  const [targetValue, setTargetValue] = useState(6800000)
  const exchanges = properties.filter((p) => p.purpose === 'exchange')

  const diff = targetValue - myValue
  const diffText = diff > 0
    ? `คุณต้องจ่ายส่วนต่างประมาณ ${thb(diff)}`
    : diff < 0
      ? `คู่แลกต้องจ่ายส่วนต่างให้คุณประมาณ ${thb(Math.abs(diff))}`
      : 'มูลค่าใกล้เคียงกัน ไม่ต้องจ่ายส่วนต่าง'
  const ratio = targetValue > 0 ? Math.min((myValue / targetValue) * 100, 100) : 50

  return (
    <div className="exchange-page">
      <section className="exchange-hero">
        <div className="container exchange-hero-inner">
          <div className="exchange-hero-copy">
            <span className="eyebrow"><Sparkles size={13} /> LivingInsider Exchange</span>
            <h1>เปลี่ยนบ้านหลังเดิม<br />ให้เป็น<em>บ้านหลังใหม่</em><br />โดยไม่ต้องใช้เงินสด</h1>
            <p>มีบ้านหรือคอนโดที่อยากเปลี่ยน? ลงประกาศแลกเปลี่ยนฟรี จับคู่กับเจ้าของทรัพย์ที่สนใจทั้งสองฝ่าย พร้อมทีมงานช่วยดูแลตั้งแต่ต้นจนจบโอน</p>
            <div className="exchange-hero-actions">
              <Link to="/post?purpose=exchange" className="btn btn-primary btn-lg"><ArrowLeftRight size={18} /> ลงประกาศแลกเปลี่ยนฟรี</Link>
              <a href="#exchange-listings" className="btn btn-outline btn-lg">ดูประกาศแลกเปลี่ยน <ArrowRight size={17} /></a>
            </div>
            <div className="exchange-trust">
              <span><ShieldCheck size={16} /> ตรวจสอบเอกสารทุกดีล</span>
              <span><BadgeCheck size={16} /> เอเจนต์มืออาชีพดูแล</span>
              <span><Handshake size={16} /> เจรจาเป็นกลางทั้งสองฝ่าย</span>
            </div>
          </div>

          <div className="exchange-visual" aria-hidden="true">
            <div className="swap-card swap-card-back">
              <img src="img/condos/c04.jpg" alt="" />
              <div><small>บ้านที่ต้องการ</small><strong>Ideo Mobi อโศก</strong><span>2 ห้องนอน · 55 ตร.ม.</span><b>{thb(5600000)}</b></div>
            </div>
            <div className="swap-card swap-card-front">
              <img src="img/properties/h01.jpg" alt="" />
              <div><small>บ้านของคุณ</small><strong>Perfect Place บางนา</strong><span>3 ห้องนอน · 63 ตร.ว.</span><b>{thb(8200000)}</b></div>
            </div>
            <span className="swap-arrow"><ArrowLeftRight size={24} /></span>
            <div className="swap-diff-pill"><Wallet size={15} /> ส่วนต่างที่ต้องจ่าย <strong>{thb(2600000)}</strong></div>
            <div className="swap-match-pill"><CheckCircle2 size={15} /> จับคู่สำเร็จ 96%</div>
          </div>
        </div>
      </section>

      <section className="exchange-types">
        <div className="container">
          <div className="exchange-types-grid">
            {[
              { icon: Home, title: 'บ้านแลกบ้าน', desc: 'บ้านเดี่ยวหรือทาวน์โฮม แลกกับบ้านอีกหลังในทำเลที่ต้องการ' },
              { icon: Building2, title: 'คอนโดแลกบ้าน', desc: 'ขายฝันเมืองกับบ้านพร้อมที่ดิน แลกเปลี่ยนเพื่อครอบครัวที่ใหญ่ขึ้น' },
              { icon: KeyRound, title: 'แลกพร้อมส่วนต่าง', desc: 'ไม่ต้องรอมูลค่าเท่ากัน จ่ายหรือรับส่วนต่างตามที่ตกลงกันได้' },
              { icon: Scale, title: 'มีทีมช่วยประเมิน', desc: 'ประเมินมูลค่าทรัพย์ทั้งสองฝ่ายอย่างโปร่งใสก่อนตัดสินใจ' },
            ].map(({ icon: Icon, title, desc }) => (
              <div className="exchange-type-card" key={title}>
                <span><Icon size={22} /></span>
                <div><strong>{title}</strong><p>{desc}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section exchange-steps-section">
        <div className="container">
          <div className="section-head center">
            <div>
              <span className="eyebrow"><Sparkles size={13} /> ง่ายเพียง 3 ขั้นตอน</span>
              <h2>แลกเปลี่ยนบ้านอย่างไรให้ปลอดภัย</h2>
              <p>เราช่วยดูแลทุกขั้นตอนตั้งแต่การประกาศ จับคู่ เจรจา ไปจนถึงการโอนกรรมสิทธิ์</p>
            </div>
          </div>
          <div className="exchange-steps">
            {STEPS.map(({ icon: Icon, title, desc }, i) => (
              <div className="exchange-step" key={title}>
                <span className="exchange-step-icon"><Icon size={24} /></span>
                <span className="exchange-step-num">0{i + 1}</span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section exchange-listings-section" id="exchange-listings">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow"><ArrowLeftRight size={14} /> ประกาศแลกเปลี่ยน</span>
              <h2>ทรัพย์ที่พร้อมแลกเปลี่ยนตอนนี้</h2>
              <p>เจ้าของทรัพย์เหล่านี้พร้อมเจรจาแลกเปลี่ยนกับทรัพย์สินของคุณ</p>
            </div>
            <Link to="/search?purpose=exchange" className="see-all">ดูทั้งหมด <ArrowRight size={16} /></Link>
          </div>
          <div className="property-grid cols-3">
            {exchanges.map((p) => <PropertyCard key={p.id} property={p} />)}
          </div>
        </div>
      </section>

      <section className="section exchange-calc-section">
        <div className="container">
          <div className="exchange-calc">
            <div className="exchange-calc-info">
              <span className="eyebrow light"><Calculator size={14} /> เครื่องมือช่วยตัดสินใจ</span>
              <h2>คำนวณส่วนต่างการแลกเปลี่ยน</h2>
              <p>ลองเปรียบเทียบมูลค่าทรัพย์สินของคุณกับทรัพย์ที่อยากได้ เพื่อวางแผนการเงินก่อนเจรจาจริง</p>
              <ul>
                <li><CheckCircle2 size={17} /> รู้ทันทีว่าต้องเตรียมเงินส่วนต่างเท่าไหร่</li>
                <li><CheckCircle2 size={17} /> ใช้เป็นข้อมูลตั้งต้นในการเจรจากับคู่แลก</li>
                <li><CheckCircle2 size={17} /> ปรึกษาเอเจนต์เพื่อประเมินราคาตลาดได้ฟรี</li>
              </ul>
              <Link to="/agents" className="btn btn-ghost-light">ปรึกษาเอเจนต์มืออาชีพ <ArrowRight size={16} /></Link>
            </div>
            <div className="exchange-calc-card">
              <div className="calc-slider-block">
                <div className="calc-slider-head">
                  <label htmlFor="my-value">มูลค่าทรัพย์สินของคุณ</label>
                  <strong>{thb(myValue)} <small>({thbShort(myValue)})</small></strong>
                </div>
                <input id="my-value" type="range" min={1000000} max={30000000} step={100000} value={myValue} onChange={(e) => setMyValue(Number(e.target.value))} />
                <div className="calc-slider-scale"><span>1 ล้าน</span><span>30 ล้าน</span></div>
              </div>
              <div className="calc-vs"><span /><ArrowLeftRight size={17} /><span /></div>
              <div className="calc-slider-block">
                <div className="calc-slider-head">
                  <label htmlFor="target-value">มูลค่าทรัพย์สินที่ต้องการแลก</label>
                  <strong>{thb(targetValue)} <small>({thbShort(targetValue)})</small></strong>
                </div>
                <input id="target-value" type="range" min={1000000} max={30000000} step={100000} value={targetValue} onChange={(e) => setTargetValue(Number(e.target.value))} />
                <div className="calc-slider-scale"><span>1 ล้าน</span><span>30 ล้าน</span></div>
              </div>
              <div className="calc-ratio">
                <div className="calc-ratio-bar"><span style={{ width: `${ratio}%` }} /></div>
                <small>สัดส่วนมูลค่าทรัพย์ของคุณเทียบกับทรัพย์ที่ต้องการ: {Math.round(ratio)}%</small>
              </div>
              <div className={`calc-diff-result ${diff > 0 ? 'pay' : diff < 0 ? 'receive' : 'equal'}`}>
                <span>ผลการคำนวณ</span>
                <strong>{diffText}</strong>
                {diff !== 0 && <small>หรือเทียบเท่า {diff > 0 ? 'ฝ่ายคุณ' : 'คู่แลก'}สามารถชำระเป็นทรัพย์สินอื่นเพิ่มเติมได้ตามข้อตกลง</small>}
              </div>
              <Link to="/post?purpose=exchange" className="btn btn-primary btn-block btn-lg">เริ่มลงประกาศแลกเปลี่ยน <ArrowRight size={17} /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section exchange-faq-section">
        <div className="container exchange-faq-layout">
          <div className="exchange-faq-intro">
            <span className="eyebrow"><Sparkles size={13} /> คำถามที่พบบ่อย</span>
            <h2>เรื่องที่ควรรู้ก่อนแลกบ้าน</h2>
            <p>รวมคำตอบสำหรับคำถามยอดนิยม دربارهการแลกเปลี่ยนอสังหาริมทรัพย์ หากยังมีข้อสงสัย ทีมงานพร้อมให้คำปรึกษาฟรี</p>
            <Link to="/agents" className="btn btn-outline">คุยกับเอเจนต์แลกเปลี่ยน <ArrowRight size={16} /></Link>
          </div>
          <div className="faq-list">
            {FAQS.map((faq, i) => (
              <details key={faq.q} open={i === 0}>
                <summary>{faq.q}<ChevronDown size={19} /></summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="exchange-cta">
        <div className="container">
          <div className="exchange-cta-card">
            <div>
              <h2>พร้อมเปลี่ยนบ้านหลังเดิมหรือยัง?</h2>
              <p>ลงประกาศแลกเปลี่ยนฟรีวันนี้ มีเจ้าของทรัพย์ที่สนใจรอจับคู่อยู่แล้ว</p>
            </div>
            <div className="exchange-cta-actions">
              <Link to="/post?purpose=exchange" className="btn btn-white btn-lg"><ArrowLeftRight size={18} /> ลงประกาศแลกเปลี่ยนฟรี</Link>
              <Link to="/search?purpose=exchange" className="btn btn-ghost-light btn-lg">ดูประกาศทั้งหมด</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
