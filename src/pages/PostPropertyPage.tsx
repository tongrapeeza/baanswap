import { useMemo, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BadgeCheck,
  Bath,
  BedDouble,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Eye,
  FileText,
  Home,
  ImagePlus,
  Info,
  KeyRound,
  LandPlot,
  MapPin,
  PartyPopper,
  Phone,
  Rows3,
  ShieldCheck,
  Sparkles,
  Store,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { NEARBY_CONDO, NEARBY_HOUSE, TYPE_LABELS } from '../data'
import type { Furnishing, Property, PropertyType, Purpose } from '../data'
import { cls, primaryPrice, priceSuffix, purposeLabel } from '../lib/format'

const STEPS = [
  { label: 'ประเภทประกาศ', short: 'ประเภท' },
  { label: 'รายละเอียดทรัพย์', short: 'รายละเอียด' },
  { label: 'รูปภาพและข้อมูลติดต่อ', short: 'รูปภาพ' },
  { label: 'ตรวจสอบและเผยแพร่', short: 'ตรวจสอบ' },
]

const PURPOSE_OPTIONS: Array<{ key: Purpose; title: string; desc: string; icon: typeof Home }> = [
  { key: 'sale', title: 'ขาย', desc: 'ขายทรัพย์สินของคุณให้ผู้ซื้อที่สนใจ', icon: Home },
  { key: 'rent', title: 'ให้เช่า', desc: 'ปล่อยเช่าบ้านหรือคอนโดระยะยาว', icon: KeyRound },
  { key: 'exchange', title: 'แลกเปลี่ยน', desc: 'รับแลกเปลี่ยนกับทรัพย์สินอื่น', icon: ArrowLeftRight },
]

const TYPE_OPTIONS: Array<{ key: PropertyType; label: string; icon: typeof Home }> = [
  { key: 'condo', label: 'คอนโด', icon: Building2 },
  { key: 'house', label: 'บ้านเดี่ยว', icon: Home },
  { key: 'townhome', label: 'ทาวน์โฮม', icon: Rows3 },
  { key: 'land', label: 'ที่ดิน', icon: LandPlot },
  { key: 'commercial', label: 'อาคารพาณิชย์', icon: Store },
]

const PRESETS: Record<string, { label: string; images: string[] }> = {
  condo: {
    label: 'คอนโด / ห้องชุด',
    images: ['img/condos/c04.jpg', 'img/condos/c08.jpg', 'img/condos/c10.jpg', 'img/condos/c11.jpg'],
  },
  house: {
    label: 'บ้านเดี่ยว',
    images: ['img/properties/h01.jpg', 'img/interiors/i01.jpg', 'img/properties/h30.jpg', 'img/interiors/i14.jpg'],
  },
  townhome: {
    label: 'ทาวน์โฮม',
    images: ['img/condos/c02.jpg', 'img/interiors/i13.jpg', 'img/interiors/i16.jpg', 'img/interiors/i12.jpg'],
  },
  land: {
    label: 'ที่ดิน',
    images: ['img/land/l01.jpg', 'img/land/l02.jpg', 'img/land/l03.jpg'],
  },
  commercial: {
    label: 'อาคารพาณิชย์',
    images: ['img/commercial/s03.jpg', 'img/commercial/s01.jpg', 'img/commercial/s02.jpg', 'img/commercial/s04.jpg'],
  },
}

const PROVINCES = ['กรุงเทพมหานคร', 'ปทุมธานี', 'สมุทรปราการ', 'นนทบุรี', 'ชลบุรี', 'เชียงใหม่', 'ภูเก็ต', 'ขอนแก่น']
const FURNISHINGS: Furnishing[] = ['แต่งครบ', 'บางส่วน', 'ไม่รวมเฟอร์นิเจอร์']

const inputValue = (value: string) => value.replace(/[^0-9]/g, '')

export function PostPropertyPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { addProperty, user, showToast } = useApp()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const initialPurpose = (['sale', 'rent', 'exchange'].includes(searchParams.get('purpose') ?? '') ? searchParams.get('purpose') : 'sale') as Purpose
  const initialType = (['condo', 'house', 'townhome', 'land', 'commercial'].includes(searchParams.get('type') ?? '') ? searchParams.get('type') : 'condo') as PropertyType

  const [step, setStep] = useState(0)
  const [purpose, setPurpose] = useState<Purpose>(initialPurpose)
  const [type, setType] = useState<PropertyType>(initialType)
  const [title, setTitle] = useState('')
  const [project, setProject] = useState('')
  const [province, setProvince] = useState('กรุงเทพมหานคร')
  const [district, setDistrict] = useState('')
  const [subdistrict, setSubdistrict] = useState('')
  const [bts, setBts] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [rent, setRent] = useState('')
  const [exchangeFor, setExchangeFor] = useState('')
  const [beds, setBeds] = useState(initialType === 'condo' ? '1' : '3')
  const [baths, setBaths] = useState(initialType === 'condo' ? '1' : '2')
  const [area, setArea] = useState('')
  const [land, setLand] = useState('')
  const [floor, setFloor] = useState('')
  const [parking, setParking] = useState('1')
  const [furnishing, setFurnishing] = useState<Furnishing>('แต่งครบ')
  const [images, setImages] = useState<string[]>([])
  const [preset, setPreset] = useState('')
  const [contactName, setContactName] = useState(user?.name ?? '')
  const [contactPhone, setContactPhone] = useState('')
  const [contactEmail, setContactEmail] = useState(user?.email ?? '')
  const [contactLine, setContactLine] = useState('')
  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [imageError, setImageError] = useState('')
  const [submittedId, setSubmittedId] = useState<string | null>(null)

  const isLand = type === 'land'
  const isCommercial = type === 'commercial'
  const isHouseLike = type === 'house' || type === 'townhome'

  const draftPrice = useMemo(() => {
    if (purpose === 'rent') return Number(rent) > 0 ? Number(rent) * 150 : 0
    return Number(price) || 0
  }, [purpose, price, rent])

  const draftProperty: Property | null = useMemo(() => {
    if (!title && !area && images.length === 0) return null
    const fallbackImage = PRESETS[type]?.images[0] ?? 'img/properties/h01.jpg'
    return {
      id: 'preview',
      title: title || 'ชื่อประกาศของคุณจะแสดงที่นี่',
      project: project || 'ชื่อโครงการหรือประกาศโดยเจ้าของ',
      type,
      purpose,
      price: draftPrice || 1000000,
      rentPrice: purpose === 'rent' ? Number(rent) || undefined : rent ? Number(rent) || undefined : undefined,
      exchangeFor: purpose === 'exchange' ? exchangeFor || 'ระบุสิ่งที่ต้องการแลกเปลี่ยน' : undefined,
      province,
      district: district || 'ระบุเขต / อำเภอ',
      subdistrict: subdistrict || 'ระบุแขวง / ตำบล',
      bts: bts ? [bts] : [],
      beds: isLand ? 0 : Number(beds) || 0,
      baths: isLand ? 0 : Number(baths) || 0,
      areaSqm: Number(area) || 0,
      floor: isLand ? 0 : Number(floor) || 0,
      parking: isLand ? 0 : Number(parking) || 0,
      furnishing: isLand ? 'ไม่รวมเฟอร์นิเจอร์' : furnishing,
      images: images.length > 0 ? images : [fallbackImage],
      agentId: 'me',
      postedAt: new Date().toISOString().slice(0, 10),
      postedLabel: 'เมื่อสักครู่',
      description: [],
      highlights: [],
      amenities: [],
      nearby: [],
      views: 1,
    }
  }, [title, project, type, purpose, draftPrice, rent, exchangeFor, province, district, subdistrict, bts, beds, baths, area, floor, parking, furnishing, images, isLand])

  const validateStep = (target: number) => {
    const next: Record<string, string> = {}
    if (target === 1) {
      if (title.trim().length < 10) next.title = 'กรุณากรอกชื่อประกาศอย่างน้อย 10 ตัวอักษร'
      if (!province) next.province = 'กรุณาเลือกจังหวัด'
      if (district.trim().length < 2) next.district = 'กรุณากรอกเขต / อำเภอ'
      if (subdistrict.trim().length < 2) next.subdistrict = 'กรุณากรอกแขวง / ตำบล'
      if (!(Number(area) > 0)) next.area = 'กรุณากรอกพื้นที่ใช้สอยเป็นตัวเลข'
      if (purpose === 'sale' && !(Number(price) >= 100000)) next.price = 'กรุณากรอกราคาขายอย่างน้อย 100,000 บาท'
      if (purpose === 'rent' && !(Number(rent) >= 1000)) next.rent = 'กรุณากรอกราคาเช่าอย่างน้อย 1,000 บาท/เดือน'
      if (purpose === 'exchange') {
        if (!(Number(price) >= 100000)) next.price = 'กรุณากรอกมูลค่าทรัพย์สินโดยประมาณ'
        if (exchangeFor.trim().length < 5) next.exchangeFor = 'กรุณาระบุสิ่งที่ต้องการแลกเปลี่ยน'
      }
      if (description.trim().length < 20) next.description = 'กรุณาเล่ารายละเอียดทรัพย์สินอย่างน้อย 20 ตัวอักษร'
    }
    if (target === 2) {
      if (images.length === 0) setImageError('กรุณาเลือกรูปภาพอย่างน้อย 1 รูป (เลือกชุดตัวอย่างหรืออัปโหลดของคุณเอง)')
      if (contactName.trim().length < 2) next.contactName = 'กรุณากรอกชื่อผู้ติดต่อ'
      if (!/^0[0-9]{8,9}$/.test(contactPhone.replace(/[\s-]/g, ''))) next.contactPhone = 'กรุณากรอกเบอร์โทร 9-10 หลัก ขึ้นต้นด้วย 0'
      if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) next.contactEmail = 'รูปแบบอีเมลไม่ถูกต้อง'
      if (!consent) next.consent = 'กรุณายอมรับเงื่อนไขการเผยแพร่ประกาศ'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const goNext = () => {
    if (step === 0) {
      if (isLand && Number(beds) > 0) { setBeds('0'); setBaths('0'); setParking('0') }
      setErrors({})
      setStep(1)
      window.scrollTo({ top: 120, behavior: 'smooth' })
      return
    }
    if (!validateStep(step)) return
    if (step === 2) setImageError('')
    setStep((s) => Math.min(s + 1, 3))
    window.scrollTo({ top: 120, behavior: 'smooth' })
  }

  const goBack = () => {
    setErrors({})
    setStep((s) => Math.max(s - 1, 0))
    window.scrollTo({ top: 120, behavior: 'smooth' })
  }

  const selectType = (nextType: PropertyType) => {
    setType(nextType)
    if (nextType === 'land') { setBeds('0'); setBaths('0'); setParking('0') }
    else if (type === 'land') { setBeds(nextType === 'condo' ? '1' : '3'); setBaths(nextType === 'condo' ? '1' : '2'); setParking('1') }
    setPreset('')
    setImages([])
  }

  const choosePreset = (key: string) => {
    setPreset(key)
    setImages(PRESETS[key].images)
    setImageError('')
  }

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    if (files.length === 0) return
    setImageError('')
    const room = 6 - images.length
    if (room <= 0) {
      setImageError('อัปโหลดได้สูงสุด 6 รูปต่อประกาศ')
      event.target.value = ''
      return
    }
    files.slice(0, room).forEach((file) => {
      if (!file.type.startsWith('image/')) {
        setImageError('ไฟล์ที่เลือกต้องเป็นรูปภาพเท่านั้น')
        return
      }
      if (file.size > 1.5 * 1024 * 1024) {
        setImageError('รูปภาพแต่ละไฟล์ต้องมีขนาดไม่เกิน 1.5 MB')
        return
      }
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImages((prev) => (prev.length < 6 ? [...prev, reader.result as string] : prev))
        }
      }
      reader.readAsDataURL(file)
    })
    setPreset('')
    event.target.value = ''
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
    setPreset('')
  }

  const buildProperty = (): Property => {
    const numericPrice = purpose === 'rent'
      ? (Number(rent) || 0) * 150
      : Number(price) || 0
    const numericRent = purpose === 'rent' ? Number(rent) || undefined : Number(rent) || undefined
    const areaNum = Number(area) || 0
    const landNum = Number(land) || undefined
    const isCondo = type === 'condo'
    const now = new Date()
    const id = `u${now.getTime().toString(36)}`
    const descParts = description.split(/\n+/).map((s) => s.trim()).filter(Boolean)
    const defaultHighlights = [
      isLand ? `เนื้อที่ ${areaNum.toLocaleString()} ตร.ม.` : `พื้นที่ใช้สอย ${areaNum.toLocaleString()} ตร.ม.`,
      bts ? `เดินทางสะดวก ใกล้ ${bts}` : `ทำเลดีใน${district}`,
      purpose === 'exchange' ? 'พร้อมแลกเปลี่ยนและเจรจาส่วนต่าง' : purpose === 'rent' ? 'พร้อมเข้าอยู่ สัญญาเช่ามาตรฐาน' : 'ราคาเจ้าของประกาศโดยตรง',
      `ติดต่อเจ้าของประกาศได้โดยตรงผ่าน LivingInsider`,
    ]
    return {
      id,
      title: title.trim(),
      project: project.trim() || 'ประกาศโดยเจ้าของ',
      type,
      purpose,
      price: numericPrice,
      rentPrice: numericRent,
      exchangeFor: purpose === 'exchange' ? exchangeFor.trim() : undefined,
      province,
      district: district.trim(),
      subdistrict: subdistrict.trim(),
      bts: bts.trim() ? [bts.trim()] : [],
      beds: isCondo || isHouseLike || isCommercial ? Number(beds) || 0 : 0,
      baths: isCondo || isHouseLike || isCommercial ? Number(baths) || 0 : 0,
      areaSqm: areaNum,
      landSqWah: landNum,
      floor: Number(floor) || 0,
      parking: isLand ? 0 : Number(parking) || 0,
      furnishing: isLand ? 'ไม่รวมเฟอร์นิเจอร์' : furnishing,
      images,
      agentId: 'me',
      postedAt: now.toISOString().slice(0, 10),
      postedLabel: 'เมื่อสักครู่',
      isUserListing: true,
      isNew: true,
      views: 1,
      description: descParts,
      highlights: defaultHighlights,
      amenities: isCondo
        ? ['ลิฟต์', 'ที่จอดรถ', 'รปภ. 24 ชม.', 'กล้องวงจรปิด', 'สระว่ายน้ำ', 'ฟิตเนส']
        : isLand
          ? ['ถนนเข้าถึง', 'ไฟฟ้าเข้าถึง', 'น้ำประปา']
          : ['ที่จอดรถ', 'รปภ. 24 ชม.', 'กล้องวงจรปิด', 'สวนส่วนตัว', 'แอร์ทุกห้อง'],
      nearby: isCondo ? NEARBY_CONDO : NEARBY_HOUSE,
    }
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (images.length === 0) {
      setImageError('กรุณาเลือกรูปภาพอย่างน้อย 1 รูป')
      setStep(2)
      return
    }
    const property = buildProperty()
    addProperty(property)
    setSubmittedId(property.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (submittedId) {
    return (
      <div className="post-success-page">
        <div className="container">
          <div className="post-success-card">
            <div className="success-burst" aria-hidden="true"><span /><span /><span /><span /><span /></div>
            <span className="success-icon"><PartyPopper size={36} /></span>
            <span className="eyebrow"><CheckCircle2 size={14} /> ลงประกาศสำเร็จ</span>
            <h1>ประกาศของคุณเผยแพร่แล้ว!</h1>
            <p>ประกาศจะแสดงบนหน้าค้นหาและหน้าหลักทันที ทีมงานจะตรวจสอบความถูกต้องภายใน 24 ชั่วโมง</p>
            {draftProperty && (
              <div className="success-listing">
                <img src={images[0] ?? 'img/properties/h01.jpg'} alt="" />
                <div>
                  <span className="badge badge-sale">{purposeLabel(purpose)} · {TYPE_LABELS[type]}</span>
                  <h3>{title}</h3>
                  <p><MapPin size={14} /> {subdistrict}, {district}, {province}</p>
                  <strong>{primaryPrice({ purpose, price: draftPrice, rentPrice: purpose === 'rent' ? Number(rent) : Number(rent) || undefined })}{priceSuffix(purpose)}</strong>
                </div>
              </div>
            )}
            <div className="success-meta">
              <span><BadgeCheck size={16} /> รหัสประกาศ LI{submittedId.toUpperCase()}</span>
              <span><Clock3 size={16} /> สถานะ: รอตรวจสอบ (แสดงผลแล้ว)</span>
            </div>
            <div className="success-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => navigate(`/property/${submittedId}`)}>ดูประกาศของฉัน <ArrowRight size={17} /></button>
              <button type="button" className="btn btn-outline btn-lg" onClick={() => {
                setSubmittedId(null); setStep(0); setTitle(''); setProject(''); setDistrict(''); setSubdistrict(''); setBts(''); setDescription(''); setPrice(''); setRent(''); setExchangeFor(''); setArea(''); setLand(''); setFloor(''); setImages([]); setPreset(''); setConsent(false); setContactPhone(''); setContactLine('')
              }}>ลงประกาศใหม่</button>
            </div>
            <div className="success-tips">
              <h4><Sparkles size={16} /> เคล็ดลับให้ประกาศขายไวขึ้น</h4>
              <ul>
                <li>เพิ่มรูปภาพอย่างน้อย 8 รูป ถ่ายในเวลากลางวันและเปิดไฟทุกดวง</li>
                <li>ตอบกลับข้อความอย่างรวดเร็ว เพื่อเพิ่มโอกาสปิดการขายมากถึง 3 เท่า</li>
                <li>แชร์ลิงก์ประกาศของคุณให้เพื่อนทาง LINE และ Facebook</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const previewPurposePrice = draftProperty
    ? `${primaryPrice({ purpose, price: draftPrice || 1000000, rentPrice: purpose === 'rent' ? Number(rent) || undefined : undefined })}${priceSuffix(purpose)}`
    : ''

  return (
    <div className="post-page">
      <section className="post-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="เส้นทางนำทาง">
            <Link to="/"><Home size={14} /> หน้าแรก</Link>
            <ChevronRight size={14} />
            <span>ลงประกาศฟรี</span>
          </nav>
          <div className="post-hero-row">
            <div>
              <span className="eyebrow"><Sparkles size={13} /> ลงประกาศฟรี ไม่มีค่าใช้จ่าย</span>
              <h1>ลงประกาศขาย เช่า หรือแลกเปลี่ยนบ้านของคุณ</h1>
              <p>กรอกข้อมูลเพียง 4 ขั้นตอนง่าย ๆ ประกาศของคุณจะปรากฏต่อผู้ซื้อและผู้เช่ากว่า 2.4 ล้านคนต่อเดือน</p>
            </div>
            <div className="post-hero-badges">
              <span><ShieldCheck size={17} /> ฟรีทุกขั้นตอน</span>
              <span><Clock3 size={17} /> ใช้เวลาไม่ถึง 5 นาที</span>
              <span><BadgeCheck size={17} /> ตรวจสอบโดยทีมงาน</span>
            </div>
          </div>
        </div>
      </section>

      <div className="container post-container">
        <div className="post-stepper" aria-label="ขั้นตอนการลงประกาศ">
          {STEPS.map((s, i) => (
            <button
              type="button"
              key={s.label}
              className={cls('post-step', i === step && 'active', i < step && 'done')}
              onClick={() => { if (i < step) setStep(i) }}
              disabled={i > step}
            >
              <span className="post-step-num">{i < step ? <Check size={16} /> : i + 1}</span>
              <span className="post-step-label"><small>ขั้นตอนที่ {i + 1}</small><strong>{s.label}</strong></span>
            </button>
          ))}
        </div>

        <div className="post-layout">
          <form className="post-main" onSubmit={submit} noValidate>
            {step === 0 && (
              <div className="post-card">
                <div className="post-card-head">
                  <h2><span>1</span> คุณต้องการลงประกาศแบบไหน?</h2>
                  <p>เลือกประเภทการประกาศและประเภทอสังหาริมทรัพย์ที่ต้องการ</p>
                </div>
                <div className="purpose-cards">
                  {PURPOSE_OPTIONS.map(({ key, title: optTitle, desc, icon: Icon }) => (
                    <button type="button" key={key} className={cls('purpose-card', purpose === key && 'active')} onClick={() => setPurpose(key)} aria-pressed={purpose === key}>
                      <span className={`purpose-card-icon purpose-${key}`}><Icon size={24} /></span>
                      <strong>{optTitle}</strong>
                      <small>{desc}</small>
                      <span className="purpose-radio">{purpose === key && <Check size={13} />}</span>
                    </button>
                  ))}
                </div>
                <div className="post-field-group">
                  <label className="post-label">ประเภทอสังหาริมทรัพย์ <em>*</em></label>
                  <div className="type-cards">
                    {TYPE_OPTIONS.map(({ key, label, icon: Icon }) => (
                      <button type="button" key={key} className={cls('type-card', type === key && 'active')} onClick={() => selectType(key)} aria-pressed={type === key}>
                        <Icon size={22} />
                        <span>{label}</span>
                        {type === key && <Check size={14} className="type-check" />}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="post-info-box">
                  <Info size={18} />
                  <div>
                    <strong>ไม่แน่ใจว่าควรเลือกประเภทไหน?</strong>
                    <span>คอนโดคือห้องชุดในอาคารสูง ทาวน์โฮมคือบ้านแถวที่มีกรรมสิทธิ์ในที่ดินของตนเอง ส่วนบ้านเดี่ยวคือบ้านพร้อมที่ดินแยกหลังชัดเจน</span>
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <>
                <div className="post-card">
                  <div className="post-card-head">
                    <h2><span>2</span> ข้อมูลพื้นฐานของทรัพย์สิน</h2>
                    <p>ยิ่งระบุรายละเอียดครบถ้วน ผู้สนใจจะยิ่งค้นพบประกาศของคุณง่ายขึ้น</p>
                  </div>
                  <div className="form-grid">
                    <label className={cls('form-field span-2', errors.title && 'has-error')}>
                      <span>ชื่อประกาศ <em>*</em></span>
                      <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={110} placeholder="เช่น คอนโด 2 ห้องนอน ใจกลางสุขุมวิท ใกล้ BTS พร้อมเข้าอยู่" />
                      <small className="field-counter">{title.length}/110</small>
                      {errors.title && <small className="field-error">{errors.title}</small>}
                    </label>
                    <label className="form-field">
                      <span>ชื่อโครงการ / หมู่บ้าน</span>
                      <input value={project} onChange={(e) => setProject(e.target.value)} placeholder={isLand ? 'เช่น ที่ดินรังสิต-คลอง 3' : 'เช่น Ideo Mobi Sukhumvit 40'} />
                    </label>
                    <label className="form-field">
                      <span>การตกแต่ง</span>
                      <select value={furnishing} onChange={(e) => setFurnishing(e.target.value as Furnishing)} disabled={isLand}>
                        {FURNISHINGS.map((f) => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </label>
                    <label className={cls('form-field', errors.province && 'has-error')}>
                      <span>จังหวัด <em>*</em></span>
                      <select value={province} onChange={(e) => setProvince(e.target.value)}>
                        {PROVINCES.map((pr) => <option key={pr} value={pr}>{pr}</option>)}
                      </select>
                    </label>
                    <label className={cls('form-field', errors.district && 'has-error')}>
                      <span>เขต / อำเภอ <em>*</em></span>
                      <input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="เช่น วัฒนา, บางนา" />
                      {errors.district && <small className="field-error">{errors.district}</small>}
                    </label>
                    <label className={cls('form-field', errors.subdistrict && 'has-error')}>
                      <span>แขวง / ตำบล <em>*</em></span>
                      <input value={subdistrict} onChange={(e) => setSubdistrict(e.target.value)} placeholder="เช่น คลองตันเหนือ, บางนาเหนือ" />
                      {errors.subdistrict && <small className="field-error">{errors.subdistrict}</small>}
                    </label>
                    <label className="form-field">
                      <span>ใกล้รถไฟฟ้า / สถานที่สำคัญ</span>
                      <input value={bts} onChange={(e) => setBts(e.target.value)} placeholder="เช่น BTS เอกมัย 450 ม." />
                    </label>
                  </div>
                </div>

                <div className="post-card">
                  <div className="post-card-head">
                    <h2><span>2.1</span> รายละเอียดและราคา</h2>
                    <p>ระบุพื้นที่ ห้อง และราคาที่ต้องการให้ชัดเจน</p>
                  </div>
                  <div className="form-grid three">
                    {!isLand && (
                      <>
                        <label className="form-field">
                          <span><BedDouble size={14} /> ห้องนอน</span>
                          <select value={beds} onChange={(e) => setBeds(e.target.value)}>
                            {['0', '1', '2', '3', '4', '5', '6'].map((n) => <option key={n} value={n}>{n} ห้อง</option>)}
                          </select>
                        </label>
                        <label className="form-field">
                          <span><Bath size={14} /> ห้องน้ำ</span>
                          <select value={baths} onChange={(e) => setBaths(e.target.value)}>
                            {['0', '1', '2', '3', '4', '5', '6'].map((n) => <option key={n} value={n}>{n} ห้อง</option>)}
                          </select>
                        </label>
                      </>
                    )}
                    <label className={cls('form-field', errors.area && 'has-error')}>
                      <span><Camera size={14} /> พื้นที่ใช้สอย (ตร.ม.) <em>*</em></span>
                      <input inputMode="decimal" value={area} onChange={(e) => setArea(inputValue(e.target.value))} placeholder="เช่น 63.31" />
                      {errors.area && <small className="field-error">{errors.area}</small>}
                    </label>
                    {(isHouseLike || isLand) && (
                      <label className="form-field">
                        <span><LandPlot size={14} /> เนื้อที่ดิน (ตร.ว.)</span>
                        <input inputMode="numeric" value={land} onChange={(e) => setLand(inputValue(e.target.value))} placeholder="เช่น 70" />
                      </label>
                    )}
                    {!isLand && (
                      <>
                        <label className="form-field">
                          <span><Building2 size={14} /> ชั้น</span>
                          <input inputMode="numeric" value={floor} onChange={(e) => setFloor(inputValue(e.target.value))} placeholder="เช่น 7" />
                        </label>
                        <label className="form-field">
                          <span><Home size={14} /> ที่จอดรถ (คัน)</span>
                          <select value={parking} onChange={(e) => setParking(e.target.value)}>
                            {['0', '1', '2', '3', '4', '5'].map((n) => <option key={n} value={n}>{n} คัน</option>)}
                          </select>
                        </label>
                      </>
                    )}
                  </div>

                  <div className="form-grid price-grid">
                    {purpose === 'sale' && (
                      <>
                        <label className={cls('form-field', errors.price && 'has-error')}>
                          <span>ราคาขาย (บาท) <em>*</em></span>
                          <div className="input-prefix"><span>฿</span><input inputMode="numeric" value={price} onChange={(e) => setPrice(inputValue(e.target.value))} placeholder="เช่น 4270000" /></div>
                          {errors.price && <small className="field-error">{errors.price}</small>}
                        </label>
                        <label className="form-field">
                          <span>ค่าเช่าต่อเดือน (ถ้ามี)</span>
                          <div className="input-prefix"><span>฿</span><input inputMode="numeric" value={rent} onChange={(e) => setRent(inputValue(e.target.value))} placeholder="ไม่บังคับ" /></div>
                        </label>
                      </>
                    )}
                    {purpose === 'rent' && (
                      <label className={cls('form-field', errors.rent && 'has-error')}>
                        <span>ค่าเช่าต่อเดือน (บาท) <em>*</em></span>
                        <div className="input-prefix"><span>฿</span><input inputMode="numeric" value={rent} onChange={(e) => setRent(inputValue(e.target.value))} placeholder="เช่น 25000" /></div>
                        {errors.rent && <small className="field-error">{errors.rent}</small>}
                      </label>
                    )}
                    {purpose === 'exchange' && (
                      <>
                        <label className={cls('form-field', errors.price && 'has-error')}>
                          <span>มูลค่าทรัพย์สินโดยประมาณ (บาท) <em>*</em></span>
                          <div className="input-prefix"><span>฿</span><input inputMode="numeric" value={price} onChange={(e) => setPrice(inputValue(e.target.value))} placeholder="เช่น 8200000" /></div>
                          {errors.price && <small className="field-error">{errors.price}</small>}
                        </label>
                        <label className={cls('form-field', errors.exchangeFor && 'has-error')}>
                          <span>ต้องการแลกกับ <em>*</em></span>
                          <input value={exchangeFor} onChange={(e) => setExchangeFor(e.target.value)} placeholder="เช่น ทาวน์โฮมในเมือง 3 ห้องนอน + ส่วนต่าง" />
                          {errors.exchangeFor && <small className="field-error">{errors.exchangeFor}</small>}
                        </label>
                      </>
                    )}
                  </div>

                  <label className={cls('form-field post-textarea', errors.description && 'has-error')}>
                    <span>รายละเอียดเพิ่มเติม <em>*</em></span>
                    <textarea rows={5} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1500} placeholder="เล่าจุดเด่นของทรัพย์สิน สภาพห้อง สิ่งอำนวยความสะดวก ทำเล และเงื่อนไขการขายหรือเช่า เช่น ห้องมุม ชั้น 7 วิวเมือง เฟอร์นิเจอร์ครบ พร้อมเข้าอยู่..." />
                    <small className="field-counter">{description.length}/1500</small>
                    {errors.description && <small className="field-error">{errors.description}</small>}
                  </label>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="post-card">
                  <div className="post-card-head">
                    <h2><span>3</span> รูปภาพประกอบประกาศ</h2>
                    <p>เพิ่มรูปภาพอย่างน้อย 1 รูป สูงสุด 6 รูป เพื่อให้ผู้สนใจเห็นทรัพย์สินชัดเจนขึ้น</p>
                  </div>
                  <div className="preset-grid">
                    {Object.entries(PRESETS).map(([key, presetData]) => (
                      <button type="button" key={key} className={cls('preset-card', preset === key && 'active')} onClick={() => choosePreset(key)}>
                        <span className="preset-thumbs">
                          {presetData.images.slice(0, 3).map((img) => <img key={img} src={img} alt="" />)}
                        </span>
                        <span className="preset-info"><strong>{presetData.label}</strong><small>{presetData.images.length} รูปตัวอย่าง</small></span>
                        {preset === key && <span className="preset-check"><Check size={14} /></span>}
                      </button>
                    ))}
                  </div>

                  <div className="upload-zone">
                    <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFiles} hidden />
                    <span className="upload-icon"><Upload size={24} /></span>
                    <div>
                      <strong>หรืออัปโหลดรูปภาพของคุณเอง</strong>
                      <small>รองรับ JPG, PNG หรือ WEBP ขนาดไม่เกิน 1.5 MB ต่อรูป (สูงสุด 6 รูป)</small>
                    </div>
                    <button type="button" className="btn btn-outline" onClick={() => fileInputRef.current?.click()}><ImagePlus size={17} /> เลือกรูปภาพ</button>
                  </div>

                  {imageError && <div className="form-error" role="alert">{imageError}</div>}

                  <div className="image-manager">
                    <div className="image-manager-head">
                      <strong>รูปภาพในประกาศ <span>{images.length}/6</span></strong>
                      {images.length > 0 && <button type="button" className="link-btn danger" onClick={() => { setImages([]); setPreset('') }}><Trash2 size={14} /> ลบทั้งหมด</button>}
                    </div>
                    {images.length === 0 ? (
                      <div className="image-empty"><ImagePlus size={26} /><span>ยังไม่มีรูปภาพ เลือกชุดตัวอย่างด้านบนหรืออัปโหลดของคุณเอง</span></div>
                    ) : (
                      <div className="image-thumbs">
                        {images.map((img, idx) => (
                          <div className="image-thumb" key={`${img.slice(0, 50)}-${idx}`}>
                            <img src={img} alt={`รูปที่ ${idx + 1}`} />
                            {idx === 0 && <span className="cover-tag">รูปปก</span>}
                            <button type="button" onClick={() => removeImage(idx)} aria-label={`ลบรูปที่ ${idx + 1}`}><X size={14} /></button>
                          </div>
                        ))}
                        {images.length < 6 && (
                          <button type="button" className="image-add" onClick={() => fileInputRef.current?.click()}><ImagePlus size={22} /><span>เพิ่มรูป</span></button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="post-card">
                  <div className="post-card-head">
                    <h2><span>3.1</span> ข้อมูลผู้ติดต่อ</h2>
                    <p>ผู้สนใจจะติดต่อคุณผ่านช่องทางที่ระบุไว้ด้านล่าง</p>
                  </div>
                  <div className="form-grid">
                    <label className={cls('form-field', errors.contactName && 'has-error')}>
                      <span>ชื่อผู้ติดต่อ <em>*</em></span>
                      <input value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="เช่น สมชาย ใจดี" />
                      {errors.contactName && <small className="field-error">{errors.contactName}</small>}
                    </label>
                    <label className={cls('form-field', errors.contactPhone && 'has-error')}>
                      <span><Phone size={14} /> เบอร์โทรศัพท์ <em>*</em></span>
                      <input inputMode="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="เช่น 0812345678" />
                      {errors.contactPhone && <small className="field-error">{errors.contactPhone}</small>}
                    </label>
                    <label className={cls('form-field', errors.contactEmail && 'has-error')}>
                      <span>อีเมล (ไม่บังคับ)</span>
                      <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="name@email.com" />
                      {errors.contactEmail && <small className="field-error">{errors.contactEmail}</small>}
                    </label>
                    <label className="form-field">
                      <span>LINE ID (ไม่บังคับ)</span>
                      <input value={contactLine} onChange={(e) => setContactLine(e.target.value)} placeholder="เช่น @mylineid" />
                    </label>
                  </div>
                  <label className={cls('consent-row', errors.consent && 'has-error')}>
                    <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                    <span className="check-box" />
                    <span>ข้าพเจ้ายินยอมให้เผยแพร่ประกาศและข้อมูลติดต่อข้างต้นบน LivingInsider และยอมรับ <a href="#terms" onClick={(e) => e.preventDefault()}>ข้อกำหนดการใช้งาน</a> รวมถึงนโยบายความเป็นส่วนตัว</span>
                  </label>
                  {errors.consent && <small className="field-error">{errors.consent}</small>}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className="post-card">
                  <div className="post-card-head">
                    <h2><span>4</span> ตรวจสอบความถูกต้องก่อนเผยแพร่</h2>
                    <p>โปรดตรวจสอบข้อมูลอีกครั้ง คุณสามารถย้อนกลับไปแก้ไขได้ทุกขั้นตอน</p>
                  </div>
                  <div className="review-grid">
                    <div className="review-block">
                      <div className="review-head"><h3>ประเภทประกาศ</h3><button type="button" onClick={() => setStep(0)}>แก้ไข</button></div>
                      <dl>
                        <div><dt>ประเภทการประกาศ</dt><dd><span className={`badge badge-${purpose}`}>{purposeLabel(purpose)}</span></dd></div>
                        <div><dt>ประเภทอสังหาฯ</dt><dd>{TYPE_LABELS[type]}</dd></div>
                      </dl>
                    </div>
                    <div className="review-block">
                      <div className="review-head"><h3>รายละเอียดและราคา</h3><button type="button" onClick={() => setStep(1)}>แก้ไข</button></div>
                      <dl>
                        <div><dt>ชื่อประกาศ</dt><dd>{title}</dd></div>
                        <div><dt>โครงการ</dt><dd>{project || 'ประกาศโดยเจ้าของ'}</dd></div>
                        <div><dt>ทำเล</dt><dd>{subdistrict}, {district}, {province}</dd></div>
                        <div><dt>พื้นที่ใช้สอย</dt><dd>{Number(area).toLocaleString()} ตร.ม.{land ? ` · เนื้อที่ดิน ${Number(land).toLocaleString()} ตร.ว.` : ''}</dd></div>
                        {!isLand && <div><dt>ห้องนอน / ห้องน้ำ</dt><dd>{beds} ห้องนอน / {baths} ห้องน้ำ</dd></div>}
                        <div>
                          <dt>{purpose === 'rent' ? 'ค่าเช่า' : purpose === 'exchange' ? 'มูลค่าโดยประมาณ' : 'ราคาขาย'}</dt>
                          <dd className="review-price">{primaryPrice({ purpose, price: draftPrice, rentPrice: purpose === 'rent' ? Number(rent) : Number(rent) || undefined })}{priceSuffix(purpose)}</dd>
                        </div>
                        {purpose === 'exchange' && <div><dt>ต้องการแลกกับ</dt><dd>{exchangeFor}</dd></div>}
                        {purpose === 'sale' && rent && <div><dt>ค่าเช่า (ถ้ามี)</dt><dd>฿ {Number(rent).toLocaleString()}/เดือน</dd></div>}
                        <div><dt>รายละเอียด</dt><dd className="review-desc">{description}</dd></div>
                      </dl>
                    </div>
                    <div className="review-block">
                      <div className="review-head"><h3>รูปภาพและผู้ติดต่อ</h3><button type="button" onClick={() => setStep(2)}>แก้ไข</button></div>
                      <div className="review-images">
                        {images.map((img, idx) => <img key={idx} src={img} alt="" />)}
                      </div>
                      <dl>
                        <div><dt>ผู้ติดต่อ</dt><dd>{contactName}</dd></div>
                        <div><dt>เบอร์โทรศัพท์</dt><dd>{contactPhone}</dd></div>
                        {contactEmail && <div><dt>อีเมล</dt><dd>{contactEmail}</dd></div>}
                        {contactLine && <div><dt>LINE ID</dt><dd>{contactLine}</dd></div>}
                      </dl>
                    </div>
                  </div>
                  <div className="post-info-box green">
                    <ShieldCheck size={18} />
                    <div>
                      <strong>ประกาศของคุณปลอดภัยกับ LivingInsider</strong>
                      <span>เราไม่เปิดเผยข้อมูลส่วนตัวของคุณแก่บุคคลภายนอก และทีมงานจะตรวจสอบประกาศก่อนเผยแพร่อย่างเป็นทางการภายใน 24 ชั่วโมง</span>
                    </div>
                  </div>
                </div>
              </>
            )}

            <div className="post-nav">
              {step > 0 ? (
                <button key="post-back" type="button" className="btn btn-outline btn-lg" onClick={goBack}><ArrowLeft size={17} /> ย้อนกลับ</button>
              ) : (
                <Link key="post-home" to="/" className="btn btn-outline btn-lg"><ArrowLeft size={17} /> กลับหน้าหลัก</Link>
              )}
              {step < 3 ? (
                <button key="post-next" type="button" className="btn btn-primary btn-lg" onClick={goNext}>ดำเนินการต่อ <ArrowRight size={17} /></button>
              ) : (
                <button key="post-submit" type="submit" className="btn btn-success btn-lg"><CheckCircle2 size={18} /> ยืนยันและเผยแพร่ประกาศ</button>
              )}
            </div>
          </form>

          <aside className="post-side">
            <div className="post-side-card">
              <div className="post-side-head"><Eye size={17} /><h3>ตัวอย่างประกาศของคุณ</h3></div>
              {draftProperty ? (
                <div className="post-preview">
                  <div className="post-preview-img">
                    <img src={draftProperty.images[0]} alt="" />
                    <span className={`badge badge-${purpose}`}>{purposeLabel(purpose)}</span>
                    <span className="photo-count"><Camera size={13} /> {images.length || 1}</span>
                  </div>
                  <div className="post-preview-body">
                    <small>{draftProperty.project}</small>
                    <strong>{draftProperty.title}</strong>
                    <span className="post-preview-loc"><MapPin size={13} /> {draftProperty.district}, {draftProperty.province}</span>
                    <div className="post-preview-specs">
                      {!isLand && <span><BedDouble size={14} /> {draftProperty.beds}</span>}
                      {!isLand && <span><Bath size={14} /> {draftProperty.baths}</span>}
                      <span><Camera size={14} /> {draftProperty.areaSqm ? `${draftProperty.areaSqm.toLocaleString()} ตร.ม.` : 'ระบุพื้นที่'}</span>
                    </div>
                    <div className="post-preview-price">{previewPurposePrice}</div>
                  </div>
                </div>
              ) : (
                <div className="post-preview-empty">
                  <FileText size={28} />
                  <strong>ตัวอย่างประกาศจะแสดงที่นี่</strong>
                  <span>เริ่มกรอกรายละเอียดด้านซ้าย เพื่อดูว่าประกาศของคุณจะปรากฏอย่างไร</span>
                </div>
              )}
              <p className="post-preview-note"><Info size={13} /> นี่เป็นเพียงตัวอย่าง เจ้าหน้าที่อาจปรับรูปแบบให้เหมาะสมก่อนเผยแพร่</p>
            </div>

            <div className="post-side-card">
              <div className="post-side-head"><Sparkles size={17} /><h3>ทำไมต้องลงประกาศกับเรา?</h3></div>
              <ul className="post-benefits">
                <li><span><Check size={14} /></span><div><strong>เข้าถึงผู้ซื้อกว่า 2.4 ล้านคน/เดือน</strong><small>ทั้งผู้ซื้อในประเทศและชาวต่างชาติ</small></div></li>
                <li><span><Check size={14} /></span><div><strong>ลงประกาศฟรี ไม่มีค่าใช้จ่ายแอบแฝง</strong><small>ไม่มีค่าคอมมิชชันแอบแฝง</small></div></li>
                <li><span><Check size={14} /></span><div><strong>ทีมงานช่วยแนะนำให้ประกาศขายไว</strong><small>พร้อมให้คำปรึกษาตลอด 7 วัน</small></div></li>
              </ul>
              <div className="post-help">
                <Phone size={17} />
                <div><small>ต้องการความช่วยเหลือ?</small><strong>โทร 02-123-4567</strong></div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
