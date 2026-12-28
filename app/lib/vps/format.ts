const TZ = 'Asia/Shanghai'

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

const PRICE_RE = /(?:[A-Z]{1,2})?\$\s?[\d.,]+|[€¥£₩]\s?[\d.,]+|\d[\d.,]*\s?元/g

/** 把文本里的价格段（$21.99、€5.76、¥49、36元…）标出来，用于卡片内强调展示 */
export function priceParts(text: string): { text: string; price: boolean }[] {
  const parts: { text: string; price: boolean }[] = []
  let last = 0
  for (const m of text.matchAll(PRICE_RE)) {
    const i = m.index ?? 0
    if (i > last) parts.push({ text: text.slice(last, i), price: false })
    parts.push({ text: m[0], price: true })
    last = i + m[0].length
  }
  if (last < text.length) parts.push({ text: text.slice(last), price: false })
  return parts
}
