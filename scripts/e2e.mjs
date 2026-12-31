import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const base = (process.env.E2E_BASE_URL || 'http://localhost:5173').replace(/\/$/, '')
let passed = 0
let failed = 0
const failures = []
const expect = (cond, msg) => { if (!cond) throw new Error(msg) }
const step = async (name, fn) => {
  try {
    await fn()
    passed++
    console.log(`PASS  ${name}`)
  } catch (error) {
    failed++
    failures.push(`${name}: ${error.message}`)
    console.log(`FAIL  ${name} -> ${error.message.split('\n')[0]}`)
  }
}

const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] })
const page = await context.newPage()
const errors = []
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()) })
page.on('pageerror', (err) => errors.push(String(err)))

const setRange = async (locator, value) => {
  await locator.evaluate((el, v) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    setter.call(el, String(v))
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
  }, value)
}

await step('Home: hero, featured, latest tabs & load more', async () => {
  await page.goto(`${base}/`, { waitUntil: 'networkidle' })
  expect((await page.locator('.hero-copy h1').innerText()).includes('บ้านหลังต่อไปของคุณ'), 'hero heading missing')
  expect((await page.locator('.featured-section .prop-card').count()) === 6, 'featured should have 6 cards')
  await page.locator('.latest-section .filter-tabs button', { hasText: 'คอนโด' }).click()
  await page.waitForTimeout(200)
  expect((await page.locator('.latest-section .prop-card').count()) === 9, 'condo latest page should show 9 cards')
  await page.getByRole('button', { name: /ดูประกาศเพิ่มเติม/ }).click()
  await page.waitForTimeout(200)
  expect((await page.locator('.latest-section .prop-card').count()) === 18, 'condo latest after load more should show 18 cards')
  expect((await page.locator('.latest-section .prop-card').first().innerText()).includes('คอนโด 2 ห้องนอน'), 'card title should not repeat project name')
})

await step('Header search navigates to results', async () => {
  await page.goto(`${base}/`, { waitUntil: 'networkidle' })
  await page.locator('.header-search input').fill('อารีย์')
  await page.locator('.header-search-btn').click()
  await page.waitForURL(/\/search\?purpose=sale&q=/)
  await page.waitForTimeout(250)
  expect((await page.locator('.results-head h2').innerText()).includes('อารีย์'), 'search heading missing keyword')
  expect((await page.locator('.search-grid .prop-card').count()) >= 1, 'search should have results')
})

await step('Home featured card opens detail page', async () => {
  await page.goto(`${base}/`, { waitUntil: 'networkidle' })
  await page.locator('.featured-section .prop-card').first().click()
  await page.waitForURL(/\/property\/1$/)
  await page.waitForTimeout(300)
  expect((await page.locator('.pd-title-row h1').innerText()).includes('89 Residence'), 'detail title missing')
  expect(await page.locator('.pd-gallery-main img').isVisible(), 'gallery image not visible')
})

await step('Detail: gallery lightbox, next & Escape', async () => {
  await page.locator('.pd-gallery-main').click()
  await page.locator('.lightbox').waitFor({ state: 'visible' })
  expect((await page.locator('.lightbox-top').innerText()).includes('1 / 6'), 'lightbox should open at image 1')
  await page.locator('.lightbox-nav.next').click()
  expect((await page.locator('.lightbox-top').innerText()).includes('2 / 6'), 'lightbox next should show image 2')
  await page.keyboard.press('Escape')
  await page.locator('.lightbox').waitFor({ state: 'hidden' })
})

await step('Detail: share toast, favorite persists after reload', async () => {
  await page.locator('.pd-top-actions .pd-action-btn').first().click()
  await page.locator('.toast').waitFor({ state: 'visible' })
  const favBtn = page.locator('.pd-top-actions .pd-action-btn').nth(1)
  await favBtn.click()
  expect((await favBtn.innerText()).includes('บันทึกแล้ว'), 'favorite button should switch to saved')
  await page.reload({ waitUntil: 'networkidle' })
  expect((await page.locator('.pd-top-actions .pd-action-btn').nth(1).innerText()).includes('บันทึกแล้ว'), 'favorite should persist after reload')
})

await step('Detail: lead form validation and success', async () => {
  await page.locator('#lead-phone').fill('123')
  await page.locator('.lead-input button').click()
  await page.locator('.lead-error').waitFor({ state: 'visible' })
  await page.locator('#lead-phone').fill('0812345678')
  await page.locator('.lead-input button').click()
  await page.locator('.lead-success').waitFor({ state: 'visible' })
  expect((await page.locator('.lead-success').innerText()).includes('ส่งข้อมูลสำเร็จ'), 'lead success message missing')
})

await step('Detail: reveal phone, copy LINE, mortgage calculator, nearby tabs', async () => {
  const callBtn = page.locator('.agent-contact-btns .btn-primary')
  expect((await callBtn.innerText()).includes('097-953-XXXX'), 'phone should be masked initially')
  await callBtn.click()
  expect((await callBtn.innerText()).includes('097-953-2489'), 'phone should reveal after click')
  await page.locator('.agent-contact-two .btn-line').click()
  await page.locator('.toast').waitFor({ state: 'visible' })
  const before = await page.locator('.calc-result > strong').innerText()
  await setRange(page.locator('.calc-field input[type=range]').nth(0), 1000000)
  await page.waitForTimeout(150)
  const after = await page.locator('.calc-result > strong').innerText()
  expect(before !== after, 'mortgage monthly payment should change when loan amount changes')
  await page.locator('.pd-near-tabs button', { hasText: 'โรงพยาบาล' }).click()
  const nearText = await page.locator('.pd-near-grid').innerText()
  expect(nearText.includes('โรงพยาบาลปิยะเวท') && !nearText.includes('Central Plaza'), 'nearby tab should filter places')
  await page.locator('.pd-more .mini-prop').first().click()
  await page.waitForURL(/\/property\/\d+$/)
  expect((await page.locator('.pd-title-row h1').count()) === 1, 'clicking mini card should open another property')
})

await step('Search: rent results, type filter, sort, keyword, reset, pagination, empty', async () => {
  await page.goto(`${base}/search?purpose=rent`, { waitUntil: 'networkidle' })
  expect((await page.locator('.results-head h2').innerText()).includes('ให้เช่า'), 'rent heading missing')
  expect((await page.locator('.search-grid .prop-card').count()) === 9, 'rent first page should have 9 cards')
  await page.locator('.filter-checks .check-row', { hasText: 'คอนโด' }).click()
  await page.waitForTimeout(250)
  expect(page.url().includes('type=condo'), 'type should sync to URL')
  expect((await page.locator('.results-head p').innerText()).includes('9'), 'rent condo results should be 9')
  await page.locator('.sort-select select').selectOption('price-asc')
  await page.waitForTimeout(250)
  const prices = await page.locator('.search-grid .prop-price').allInnerTexts()
  const nums = prices.map((t) => Number(t.replace(/[^0-9]/g, '')))
  expect(nums.every((n, i) => i === 0 || nums[i - 1] <= n), 'prices should be sorted ascending')
  await page.locator('.search-main-input input').fill('อารีย์')
  await page.locator('.search-main-input button[type=submit]').click()
  await page.waitForTimeout(300)
  expect((await page.locator('.results-head p').innerText()).includes('2'), 'keyword + condo + rent for อารีย์ should be 2 results')
  await page.locator('.reset-link').click()
  await page.waitForTimeout(300)
  expect((await page.locator('.results-head h2').innerText()).includes('อสังหาริมทรัพย์ทั้งหมด'), 'reset should clear purpose filter')
  expect((await page.locator('.search-grid .prop-card').count()) === 9, 'all results first page should have 9 cards')
  await page.locator('.pagination button', { hasText: /^2$/ }).click()
  await page.waitForTimeout(450)
  expect(page.url().includes('page=2'), 'pagination should update URL page')
  expect((await page.locator('.search-grid .prop-card').count()) > 0, 'page 2 should have cards')
  await page.locator('.search-main-input input').fill('zzzz-no-result')
  await page.locator('.search-main-input button[type=submit]').click()
  await page.waitForTimeout(300)
  await page.locator('.search-empty').waitFor({ state: 'visible' })
  await page.locator('.search-empty .btn-primary').click()
  await page.waitForTimeout(300)
  expect((await page.locator('.search-empty').count()) === 0, 'empty reset should restore results')
})

await step('Search: agent filter and project filter', async () => {
  await page.goto(`${base}/search?agent=mint`, { waitUntil: 'networkidle' })
  expect((await page.locator('.search-results').innerText()).includes('มิ้นท์'), 'agent chip should show Mint')
  expect((await page.locator('.results-head p').innerText()).includes('7'), 'Mint should have 7 listings')
  await page.goto(`${base}/search?q=${encodeURIComponent('Ideo Mobi Sukhumvit 40')}`, { waitUntil: 'networkidle' })
  expect((await page.locator('.search-grid .prop-card').count()) === 1, 'project keyword should match one listing')
})

await step('Favorites: shows saved card and removes it', async () => {
  await page.goto(`${base}/favorites`, { waitUntil: 'networkidle' })
  expect((await page.locator('.favorites-content .prop-card').count()) === 1, 'favorites should contain 1 saved property')
  expect((await page.locator('.favorites-content .prop-title').innerText()).includes('คอนโด 2 ห้องนอน'), 'saved property should be 89 Residence')
  await page.locator('.favorites-content .fav-btn').click()
  await page.locator('.favorites-empty').waitFor({ state: 'visible' })
})

await step('Login modal signs in and updates header, logout works', async () => {
  await page.goto(`${base}/`, { waitUntil: 'networkidle' })
  await page.locator('.login-link').click()
  await page.locator('.login-modal').waitFor({ state: 'visible' })
  await page.locator('.login-form-wrap input').nth(0).fill('test@example.com')
  await page.locator('.login-form-wrap input').nth(1).fill('123456')
  await page.locator('.login-form-wrap button[type=submit]').click()
  await page.locator('.login-modal').waitFor({ state: 'hidden' })
  expect((await page.locator('.account-btn').innerText()).includes('test'), 'header should show logged in user')
  await page.locator('.account-btn').click()
  await page.locator('.account-menu button', { hasText: 'ออกจากระบบ' }).click()
  await page.locator('.login-link').waitFor({ state: 'visible' })
})

await step('Agents: search and specialty filter', async () => {
  await page.goto(`${base}/agents`, { waitUntil: 'networkidle' })
  expect((await page.locator('.agents-grid .agent-card').count()) === 9, 'should list 9 agents')
  await page.locator('.agents-search-input input').fill('พลอย')
  await page.waitForTimeout(200)
  expect((await page.locator('.agents-grid .agent-card').count()) === 1, 'search should narrow to 1 agent')
  await page.locator('.agents-search-input input').fill('')
  await page.locator('.agents-chips button', { hasText: 'แลกเปลี่ยน' }).click()
  await page.waitForTimeout(200)
  expect((await page.locator('.agents-grid .agent-card').count()) === 1, 'exchange specialty should show 1 agent')
})

await step('News: article modal and newsletter validation', async () => {
  await page.goto(`${base}/news`, { waitUntil: 'networkidle' })
  await page.locator('.news-card').first().click()
  await page.locator('.article-modal').waitFor({ state: 'visible' })
  expect((await page.locator('.article-modal').innerText()).includes('อ่าน'), 'article modal should show meta')
  await page.keyboard.press('Escape')
  await page.locator('.article-modal').waitFor({ state: 'hidden' })
  await page.locator('.newsletter-input input').fill('bad-email')
  await page.locator('.newsletter-input button').click()
  await page.locator('.newsletter-form .field-error').waitFor({ state: 'visible' })
  await page.locator('.newsletter-input input').fill('reader@example.com')
  await page.locator('.newsletter-input button').click()
  await page.locator('.newsletter-done').waitFor({ state: 'visible' })
})

await step('Exchange: listings and difference calculator', async () => {
  await page.goto(`${base}/exchange`, { waitUntil: 'networkidle' })
  expect((await page.locator('.exchange-listings-section .prop-card').count()) === 3, 'should show 3 exchange listings')
  const sliders = page.locator('.exchange-calc-card input[type=range]')
  await setRange(sliders.nth(1), 3000000)
  await page.waitForTimeout(200)
  expect((await page.locator('.calc-diff-result strong').innerText()).includes('คู่แลกต้องจ่ายส่วนต่าง'), 'lower target value should mean the other party pays')
  await setRange(sliders.nth(0), 1000000)
  await page.waitForTimeout(200)
  expect((await page.locator('.calc-diff-result strong').innerText()).includes('คุณต้องจ่ายส่วนต่าง'), 'higher target value should mean you pay')
})

await step('Post: full 4-step exchange listing flow, validation & publishing', async () => {
  await page.goto(`${base}/post`, { waitUntil: 'networkidle' })
  await page.locator('.purpose-card', { hasText: 'แลกเปลี่ยน' }).click()
  await page.locator('.type-card', { hasText: 'ทาวน์โฮม' }).click()
  await page.getByRole('button', { name: /ดำเนินการต่อ/ }).click()
  await page.locator('.post-card', { hasText: 'ข้อมูลพื้นฐานของทรัพย์สิน' }).waitFor({ state: 'visible' })
  await page.getByRole('button', { name: /ดำเนินการต่อ/ }).click()
  expect((await page.locator('.field-error').count()) >= 5, 'empty required fields should show validation errors')
  const title = 'ทาวน์โฮม 3 ชั้น ใจกลางรัชดา ใกล้ MRT ลาดพร้าว พร้อมแลกเปลี่ยน'
  await page.getByPlaceholder('เช่น คอนโด 2 ห้องนอน').fill(title)
  await page.getByPlaceholder('เช่น Ideo Mobi Sukhumvit 40').fill('Town Plus Ratchada')
  await page.getByPlaceholder('เช่น วัฒนา, บางนา').fill('จตุจักร')
  await page.getByPlaceholder('เช่น คลองตันเหนือ, บางนาเหนือ').fill('จอมพล')
  await page.getByPlaceholder('เช่น BTS เอกมัย 450 ม.').fill('MRT ลาดพร้าว 500 ม.')
  await page.getByPlaceholder('เช่น 63.31').fill('165')
  await page.getByPlaceholder('เช่น 70').fill('24')
  await page.getByPlaceholder('เช่น 7', { exact: true }).fill('3')
  await page.getByPlaceholder('เช่น 8200000').fill('5200000')
  await page.getByPlaceholder('เช่น ทาวน์โฮมในเมือง 3 ห้องนอน + ส่วนต่าง').fill('บ้านเดี่ยว 4 ห้องนอน มูลค่า 5-7 ล้านบาท')
  await page.getByPlaceholder(/เล่าจุดเด่นของทรัพย์สิน/).fill('ทาวน์โฮม 3 ชั้น 3 ห้องนอน 3 ห้องน้ำ พื้นที่ใช้สอย 165 ตารางเมตร ใกล้ MRT ลาดพร้าว เดินทางสะดวก ต้องการแลกกับบ้านเดี่ยวที่มีพื้นที่มากกว่า')
  await page.getByRole('button', { name: /ดำเนินการต่อ/ }).click()
  await page.locator('.preset-grid').waitFor({ state: 'visible' })
  await page.getByRole('button', { name: /ดำเนินการต่อ/ }).click()
  await page.locator('.form-error').waitFor({ state: 'visible' })
  expect((await page.locator('.form-error').innerText()).includes('รูปภาพ'), 'image validation error should show')
  await page.locator('.preset-card', { hasText: 'ทาวน์โฮม' }).click()
  expect((await page.locator('.image-thumb').count()) === 4, 'preset should add 4 images')
  await page.getByPlaceholder('เช่น สมชาย ใจดี').fill('สมหญิง แลกบ้าน')
  await page.getByPlaceholder('เช่น 0812345678').fill('0891234567')
  await page.locator('.consent-row .check-box').click()
  await page.getByRole('button', { name: /ดำเนินการต่อ/ }).click()
  await page.locator('.review-grid').waitFor({ state: 'visible' })
  const review = await page.locator('.review-grid').innerText()
  expect(review.includes(title) && review.includes('฿ 5,200,000'), 'review should show title and price')
  await page.getByRole('button', { name: /ยืนยันและเผยแพร่ประกาศ/ }).click()
  await page.locator('.post-success-card').waitFor({ state: 'visible' })
  expect((await page.locator('.post-success-card h1').innerText()).includes('เผยแพร่แล้ว'), 'success heading missing')
  await page.getByRole('button', { name: /ดูประกาศของฉัน/ }).click()
  await page.waitForURL(/\/property\/u[a-z0-9]+$/)
  await page.waitForTimeout(300)
  expect((await page.locator('.pd-title-row h1').innerText()).includes(title), 'custom listing detail should open')
  expect((await page.locator('.pd-summary-top').innerText()).includes('แลกเปลี่ยน'), 'custom listing badge should be exchange')
  expect((await page.locator('.pd-gallery-main img').count()) === 1, 'custom listing image should render')
})

await step('Custom listing appears in search, exchange page and home', async () => {
  await page.goto(`${base}/search?purpose=exchange`, { waitUntil: 'networkidle' })
  expect((await page.locator('.results-head p').innerText()).includes('4'), 'exchange search should now have 4 results')
  expect((await page.locator('.search-grid .prop-card').first().innerText()).includes('ประกาศของคุณ'), 'custom listing should be marked as user listing')
  await page.goto(`${base}/exchange`, { waitUntil: 'networkidle' })
  expect((await page.locator('.exchange-listings-section .prop-card').count()) === 4, 'exchange page should show custom listing')
  await page.goto(`${base}/`, { waitUntil: 'networkidle' })
  expect((await page.locator('.home-page').innerText()).includes('Town Plus Ratchada'), 'custom listing should appear on home')
})

await step('Post: posting a rent listing shows rent price fields and validation', async () => {
  await page.goto(`${base}/post?purpose=rent`, { waitUntil: 'networkidle' })
  expect(await page.locator('.purpose-card.active').innerText().then((t) => t.includes('ให้เช่า')), 'rent purpose should be preselected')
  await page.getByRole('button', { name: /ดำเนินการต่อ/ }).click()
  await page.locator('.post-card').nth(0).waitFor({ state: 'visible' })
  await page.getByPlaceholder('เช่น 25000').fill('18000')
  expect(await page.getByPlaceholder('เช่น 25000').inputValue() === '18000', 'rent price input should accept value')
})

// Mobile checks
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
const m = await mobile.newPage()
const mErrors = []
m.on('console', (msg) => { if (msg.type() === 'error') mErrors.push(msg.text()) })
m.on('pageerror', (err) => mErrors.push(String(err)))

await step('Mobile: drawer navigation, bottom nav, no horizontal overflow', async () => {
  await m.goto(`${base}/`, { waitUntil: 'networkidle' })
  expect(await m.locator('.mobile-nav').isVisible(), 'mobile bottom nav should be visible')
  const overflow = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow <= 0, `home has horizontal overflow ${overflow}px`)
  await m.locator('.menu-btn').click()
  await m.locator('.mobile-drawer.open').waitFor({ state: 'visible' })
  await m.locator('.drawer-panel').getByRole('link', { name: /ลงประกาศฟรี/ }).click()
  await m.waitForURL(/\/post$/)
  await m.waitForTimeout(450)
  expect(await m.locator('.mobile-drawer.open').count() === 0, 'drawer should close after navigation')
  expect(await m.evaluate(() => document.body.style.overflow) === '', 'body scroll should be restored after drawer closes')
})

await step('Mobile: search filter drawer works and closes on apply', async () => {
  await m.goto(`${base}/search?purpose=sale`, { waitUntil: 'networkidle' })
  await m.locator('.mobile-filter-btn').click()
  await m.locator('.filters-panel.open').waitFor({ state: 'visible' })
  await m.locator('.filter-checks .check-row', { hasText: 'คอนโด' }).click()
  await m.waitForTimeout(250)
  await m.locator('.filter-apply').click()
  await m.waitForTimeout(350)
  expect(await m.locator('.filters-panel.open').count() === 0, 'filter drawer should close after apply')
  expect(m.url().includes('type=condo'), 'filter should update URL on mobile')
})

await step('Mobile: detail sticky action bar and agent reveal', async () => {
  await m.goto(`${base}/property/1`, { waitUntil: 'networkidle' })
  expect(await m.locator('.pd-mobile-bar').isVisible(), 'detail mobile bar should be visible')
  expect(await m.locator('.mobile-nav').count() === 0, 'global mobile nav should be hidden on detail')
  const overflow = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow <= 0, `detail has horizontal overflow ${overflow}px`)
  const contact = m.locator('.pd-mobile-bar .btn-primary')
  await contact.click()
  expect((await contact.innerText()).includes('โทรเลย'), 'mobile contact should reveal phone')
  await m.locator('.pd-mobile-fav').click()
  expect((await m.locator('.pd-mobile-fav').getAttribute('class')).includes('active'), 'mobile favorite should toggle')
})

await step('Mobile: exchange page renders hero and cards within viewport', async () => {
  await m.goto(`${base}/exchange`, { waitUntil: 'networkidle' })
  const overflow = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow <= 0, `exchange has horizontal overflow ${overflow}px`)
  expect(await m.locator('.swap-card-front').isVisible(), 'swap visual should be visible on mobile')
})

await mobile.close()
await context.close()
await browser.close()

console.log(`\nRESULT passed=${passed} failed=${failed}`)
if (failures.length) console.log('FAILURES:\n' + failures.map((f) => ' - ' + f).join('\n'))
console.log('CONSOLE ERRORS:', errors, mErrors)
process.exit(failed > 0 ? 1 : 0)
