# BaanSwap — เว็บไซต์ซื้อ ขาย เช่า แลกเปลี่ยนบ้าน

เว็บไซต์อสังหาริมทรัพย์ครบวงจรที่สร้างจากภาพอ้างอิงทั้ง 2 ภาพ (หน้าหลัก และหน้ารายละเอียดประกาศ) ด้วย **React + TypeScript + Vite** โดยไม่ใช้ UI framework ภายนอก ปรับแต่งดีไซน์ทั้งหมดด้วย CSS เอง รองรับการแสดงผลบนมือถือ แท็บเล็ต และเดสก์ท็อป

## เริ่มต้นใช้งาน

```bash
npm install
npm run dev
```

เปิดเบราว์เซอร์ที่ `http://localhost:5173`

```bash
npm run build     # ตรวจสอบ TypeScript และ build ไฟล์สำหรับ production ไปที่ dist/
npm run preview   # เปิดดู production build (http://localhost:4173/baanswap/)
```

## เผยแพร่บน GitHub Pages

- Repository: <https://github.com/tongrapeeza/baanswap>
- เว็บไซต์: <https://tongrapeeza.github.io/baanswap/>

โปรเจกต์ตั้งค่า `base` ของ Vite เป็น `/baanswap/` สำหรับ production (โหมด dev ใช้ `/`) และมี `scripts/postbuild.mjs` สร้าง `404.html` กับ `.nojekyll` เพื่อรองรับการเปิด URL ตรง เช่น `/baanswap/property/1` บน GitHub Pages

```bash
npm run deploy    # build แล้ว push ไฟล์ใน dist ไปยัง branch gh-pages
```

บน GitHub Pages ของ repository นี้ตั้งค่า **Settings → Pages → Build and deployment → Deploy from a branch → `gh-pages` / `(root)`** ไว้เรียบร้อยแล้ว หลังจากแก้ไขโค้ดให้รัน `npm run deploy` เพื่ออัปเดตเว็บ (สามารถกำหนด base อื่นได้ผ่าน `BASE_PATH=/`)

สถานะปัจจุบัน: `main` เก็บซอร์สโค้ด, `gh-pages` เก็บไฟล์เว็บที่ build แล้ว และเว็บออนไลน์ที่ <https://tongrapeeza.github.io/baanswap/>

## ฟีเจอร์หลัก

| หน้า | รายละเอียด |
| --- | --- |
| `/` หน้าหลัก | Hero banner, การ์ดสิทธิประโยชน์สมาชิก, หมวดค้นหายอดนิยม, อสังหาริมทรัพย์แนะนำ, สไลด์เอเจนต์, โครงการแนะนำ, ประกาศล่าสุดพร้อมแท็บประเภทและปุ่มโหลดเพิ่ม, CTA ลงประกาศ, บทความ และ footer |
| `/search` ค้นหา | ค้นหาด้วยคำสำคัญ (รองรับชื่อทำเล เช่น อารีย์, ทองหล่อ, บางนา), แท็บซื้อ/เช่า/แลกเปลี่ยน, ตัวกรองประเภท งบประมาณ ห้องนอน การตกแต่ง เอเจนต์, เรียงลำดับ, แบ่งหน้า, ตัวกรองแบบ drawer บนมือถือ และซิงก์เงื่อนไขกับ URL |
| `/property/:id` รายละเอียด | แกลเลอรีรูปพร้อม Lightbox (คีย์บอร์ดซ้าย/ขวา/Esc), ข้อมูลทรัพย์, รายละเอียดแบบอ่านต่อ, จุดเด่น, สิ่งอำนวยความสะดวก, ทำเลและสถานที่ใกล้เคียงพร้อมแท็บ, แผนที่จำลอง + ลิงก์ Google Maps, เครื่องคำนวณสินเชื่อ, ประกาศอื่นจากเอเจนต์, ประกาศคล้ายกัน, การ์ดเอเจนต์แบบ sticky, ฟอร์มฝากเบอร์โทร, เปิดเผยเบอร์โทร, คัดลอก LINE, แชร์ลิงก์ และแถบติดต่อบนมือถือ |
| `/post` ลงประกาศ | ฟอร์ม 4 ขั้นตอน (ประเภท → รายละเอียด → รูปภาพและผู้ติดต่อ → ตรวจสอบ) พร้อม validation, ตัวอย่างประกาศสด, เลือกชุดรูปตัวอย่างหรืออัปโหลดรูปเอง, เผยแพร่ประกาศแล้วแสดงในหน้าค้นหา/หน้าหลัก/หน้าแลกเปลี่ยนทันที (บันทึกใน localStorage) และมีหน้าสรุปหลังเผยแพร่สำเร็จ |
| `/exchange` แลกเปลี่ยนบ้าน | หน้าแนะนำบริการแลกเปลี่ยน, ขั้นตอน 3 สเต็ป, ประกาศแลกเปลี่ยนล่าสุด, เครื่องคำนวณส่วนต่างแบบอินเทอร์แอกทีฟ, คำถามที่พบบ่อย และ CTA |
| `/agents` Agent Finder | ค้นหาและกรองเอเจนต์ตามความเชี่ยวชาญ |
| `/news` ข่าวสาร | กรองหมวดบทความ, เปิดอ่านบทความใน modal, สมัครรับจดหมายข่าวพร้อม validation |
| `/favorites` รายการโปรด | รายการที่บันทึกไว้ (คงอยู่หลังรีเฟรช) และสถานะว่างเมื่อไม่มีรายการ |
| เข้าสู่ระบบ | Modal เข้าสู่ระบบ/สมัครสมาชิก, แสดงชื่อผู้ใช้ใน header และออกจากระบบได้ |

## เทคโนโลยีที่ใช้

- React 19 + TypeScript + Vite 6
- React Router 7
- Lucide React (ไอคอน)
- ฟอนต์ในเครื่องผ่าน `@fontsource/noto-sans-thai` และ `@fontsource/inter` (ไม่พึ่ง Google Fonts ขณะรัน)
- รูปภาพตัวอย่างจาก Unsplash ดาวน์โหลดเก็บไว้ใน `public/img/` ทั้งหมด
- CSS แยกตามส่วนใน `src/styles/` (base, header, cards, home, search, property, post, exchange, pages, responsive)

## โครงสร้างโปรเจกต์

```
src/
  App.tsx                 # เส้นทางทั้งหมด, layout, scroll manager, floating help
  data.ts                 # ข้อมูลเอเจนต์ โครงการ ประกาศ บทความ
  context/AppContext.tsx  # รายการโปรด ผู้ใช้ ประกาศที่ผู้ใช้สร้าง และ toast
  components/             # Header, Footer, Logo, PropertyCard, AgentCard, LoginModal, Toast
  pages/                  # Home, Search, Property, PostProperty, Exchange, Agents, News, Favorites, NotFound
  lib/format.ts           # ฟอร์แมตราคา/ช่วงราคา/ตัวช่วย
  styles/                 # ไฟล์ CSS ทั้งหมด
public/
  img/                    # รูปประกาศ คอนโด เอเจนต์ บทความ ที่ดิน อาคารพาณิชย์
scripts/
  fetch-images.mjs        # สคริปต์ดาวน์โหลดรูปต้นฉบับจาก Unsplash
  e2e.mjs                 # ชุดทดสอบการทำงานด้วย Playwright
```

## การทดสอบ

โปรเจกต์มีชุดทดสอบ end-to-end ครอบคลุมการค้นหา ตัวกรอง รายละเอียดประกาศ แกลเลอรี ฟอร์มติดต่อ เครื่องคำนวณสินเชื่อ ลงประกาศครบ 4 ขั้นตอน แลกเปลี่ยน บทความ เอเจนต์ รายการโปรด ล็อกอิน และการทำงานบนมือถือ

```bash
# รัน dev server ไว้ที่พอร์ต 5173 ก่อน แล้วเปิด terminal อีกหน้าต่าง
npm run test:e2e
```

ค่าเริ่มต้นสคริปต์จะใช้ Chrome ที่ `C:/Program Files/Google/Chrome/Application/chrome.exe` และ base URL `http://localhost:5173` สามารถกำหนดเองได้ผ่าน environment variables:

```bash
CHROME_PATH="..." E2E_BASE_URL="http://localhost:4173/baanswap/" npm run test:e2e
```

## หมายเหตุ

- ข้อมูลประกาศ เอเจนต์ และบทความเป็นข้อมูลตัวอย่างสำหรับสาธิต ไม่ใช่ประกาศขายจริง
- ฟอร์มฝากเบอร์โทร ฟอร์มสมัครข่าวสาร และการเข้าสู่ระบบเป็นการทำงานฝั่ง client เพื่อสาธิตเท่านั้น ไม่มีการส่งข้อมูลไปยังเซิร์ฟเวอร์
- ประกาศที่ผู้ใช้สร้างและรายการโปรดถูกเก็บใน `localStorage` ของเบราว์เซอร์
- รูปภาพประกอบมาจาก Unsplash ภายใต้ Unsplash License
