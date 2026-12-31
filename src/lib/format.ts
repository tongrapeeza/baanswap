import type { Property, Purpose } from '../data'
import { PURPOSE_LABELS, TYPE_LABELS } from '../data'

export const thb = (value: number) => `฿ ${Math.round(value).toLocaleString('en-US')}`

export const thbShort = (value: number) => {
  if (value >= 1000000) {
    const m = value / 1000000
    return `฿ ${Number.isInteger(m) ? m : m.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')} ล้าน`
  }
  return thb(value)
}

export const effectivePrice = (p: Pick<Property, 'purpose' | 'price' | 'rentPrice'>) =>
  p.purpose === 'rent' && p.rentPrice ? p.rentPrice : p.price

export const primaryPrice = (p: Pick<Property, 'purpose' | 'price' | 'rentPrice'>) => {
  if (p.purpose === 'rent' && p.rentPrice) return thb(p.rentPrice)
  return thb(p.price)
}

export const priceSuffix = (purpose: Purpose) => (purpose === 'rent' ? '/เดือน' : '')

export const purposeLabel = (purpose: Purpose) => PURPOSE_LABELS[purpose]

export const typeLabel = (type: Property['type']) => TYPE_LABELS[type]

export const propertyPath = (id: string) => `/property/${id}`

export const formatCompact = (n: number) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n)

export const cls = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

export const priceRanges = [
  { key: 'any', label: 'ไม่จำกัด', min: 0, max: Infinity },
  { key: '0-2', label: 'ต่ำกว่า 2 ล้าน', min: 0, max: 2_000_000 },
  { key: '2-4', label: '2 - 4 ล้าน', min: 2_000_000, max: 4_000_000 },
  { key: '4-6', label: '4 - 6 ล้าน', min: 4_000_000, max: 6_000_000 },
  { key: '6-10', label: '6 - 10 ล้าน', min: 6_000_000, max: 10_000_000 },
  { key: '10-20', label: '10 - 20 ล้าน', min: 10_000_000, max: 20_000_000 },
  { key: '20+', label: 'มากกว่า 20 ล้าน', min: 20_000_000, max: Infinity },
]

export const rentRanges = [
  { key: 'any', label: 'ไม่จำกัด', min: 0, max: Infinity },
  { key: '0-15', label: 'ต่ำกว่า 15,000', min: 0, max: 15_000 },
  { key: '15-25', label: '15,000 - 25,000', min: 15_000, max: 25_000 },
  { key: '25-40', label: '25,000 - 40,000', min: 25_000, max: 40_000 },
  { key: '40-70', label: '40,000 - 70,000', min: 40_000, max: 70_000 },
  { key: '70+', label: 'มากกว่า 70,000', min: 70_000, max: Infinity },
]
