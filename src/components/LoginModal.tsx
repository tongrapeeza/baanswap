import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, Phone, ShieldCheck, UserRound, X } from 'lucide-react'
import { useApp } from '../context/AppContext'

export function LoginModal() {
  const { loginOpen, setLoginOpen, login } = useApp()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [identity, setIdentity] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!loginOpen) return
    setError('')
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setLoginOpen(false) }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [loginOpen, setLoginOpen])

  if (!loginOpen) return null

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (mode === 'register' && name.trim().length < 2) return setError('กรุณากรอกชื่อ-นามสกุลของคุณ')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity.trim()) && !/^0[0-9]{8,9}$/.test(identity.trim())) {
      return setError('กรุณากรอกอีเมลหรือเบอร์โทรศัพท์ให้ถูกต้อง')
    }
    if (password.length < 6) return setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร')
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      const displayName = mode === 'register'
        ? name.trim()
        : identity.includes('@') ? identity.split('@')[0] : 'สมาชิก LivingInsider'
      login({ name: displayName, email: identity.includes('@') ? identity.trim() : `${identity.trim()}@member.co.th` })
      setPassword('')
    }, 650)
  }

  return (
    <div className="modal-root" role="dialog" aria-modal="true" aria-label="เข้าสู่ระบบ">
      <div className="modal-overlay" onClick={() => setLoginOpen(false)} />
      <div className="login-modal">
        <button className="modal-close" onClick={() => setLoginOpen(false)} aria-label="ปิด"><X size={20} /></button>
        <div className="login-visual">
          <div className="login-visual-inner">
            <span className="login-kicker">LivingInsider Member</span>
            <h3>บ้านในฝัน<br />อยู่ใกล้แค่คลิกเดียว</h3>
            <p>บันทึกประกาศที่ชอบ แจ้งเตือนเมื่อมีบ้านใหม่ถูกใจ และติดตามดีลจากเอเจนต์ของคุณได้ในที่เดียว</p>
            <ul>
              <li><CheckCircle2 size={17} /> บันทึกประกาศโปรดได้ไม่จำกัด</li>
              <li><CheckCircle2 size={17} /> รับแจ้งเตือนบ้านใหม่ก่อนใคร</li>
              <li><CheckCircle2 size={17} /> ลงประกาศขาย-เช่าฟรี</li>
            </ul>
            <div className="login-visual-house" aria-hidden="true">
              <img src="img/properties/h07.jpg" alt="" />
            </div>
          </div>
        </div>
        <div className="login-form-wrap">
          <div className="login-tabs">
            <button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError('') }}>เข้าสู่ระบบ</button>
            <button className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setError('') }}>สมัครสมาชิก</button>
          </div>
          <h2>{mode === 'login' ? 'ยินดีต้อนรับกลับมา' : 'สร้างบัญชีใหม่'}</h2>
          <p className="login-sub">{mode === 'login' ? 'เข้าสู่ระบบเพื่อจัดการประกาศและรายการโปรดของคุณ' : 'สมัครฟรี ใช้เวลาน้อยกว่า 1 นาที'}</p>
          <form onSubmit={submit} noValidate>
            {mode === 'register' && (
              <label className="form-field">
                <span>ชื่อ-นามสกุล</span>
                <div className="input-icon"><UserRound size={17} /><input value={name} onChange={(e) => setName(e.target.value)} placeholder="เช่น สมชาย ใจดี" autoComplete="name" /></div>
              </label>
            )}
            <label className="form-field">
              <span>อีเมลหรือเบอร์โทรศัพท์</span>
              <div className="input-icon">
                {identity.includes('@') || identity === '' ? <Mail size={17} /> : <Phone size={17} />}
                <input value={identity} onChange={(e) => setIdentity(e.target.value)} placeholder="name@email.com หรือ 0812345678" autoComplete="username" />
              </div>
            </label>
            <label className="form-field">
              <span>รหัสผ่าน</span>
              <div className="input-icon">
                <LockKeyhole size={17} />
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="อย่างน้อย 6 ตัวอักษร" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
                <button type="button" className="input-action" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}>
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>
            {error && <div className="form-error" role="alert">{error}</div>}
            {mode === 'login' && (
              <div className="login-row">
                <label className="check-label"><input type="checkbox" defaultChecked /><span>จดจำฉัน</span></label>
                <button type="button" className="link-btn" onClick={() => setError('ลิงก์รีเซ็ตรหัสผ่านถูกส่งไปยังอีเมลของคุณแล้ว (ตัวอย่าง)')}>ลืมรหัสผ่าน?</button>
              </div>
            )}
            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
              {loading ? 'กำลังดำเนินการ...' : mode === 'login' ? 'เข้าสู่ระบบ' : 'สมัครสมาชิกฟรี'}
            </button>
          </form>
          <div className="login-trust"><ShieldCheck size={15} /> ข้อมูลของคุณถูกเข้ารหัสและได้รับการคุ้มครองตามนโยบายความเป็นส่วนตัว</div>
        </div>
      </div>
    </div>
  )
}
