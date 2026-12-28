const TZ = 'Asia/Shanghai'

function partsOf(iso: string | null | undefined): Record<string, string> | null {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  const parts: Record<string, string> = {}
  for (const part of formatter.formatToParts(date)) {
    if (part.type !== 'literal') parts[part.type] = part.value
  }
  return parts
}

export function formatDateTime(iso: string | null | undefined): string {
  const p = partsOf(iso)
  if (!p) return '—'
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`
}

export function formatDate(iso: string | null | undefined): string {
  const p = partsOf(iso)
  if (!p) return '—'
  return `${p.year}-${p.month}-${p.day}`
}

export function formatShortDate(iso: string | null | undefined): string {
  const p = partsOf(iso)
  if (!p) return '—'
  return `${p.month}-${p.day}`
}

export function formatTimeShort(iso: string | null | undefined): string {
  const p = partsOf(iso)
  if (!p) return '—'
  return `${p.hour}:${p.minute}`
}

export function todayInShanghai(): string {
  return formatDate(new Date().toISOString())
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—'
  return Math.round(value).toLocaleString('en-US')
}

export function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—'
  if (value > 0 && value < 0.1) return `$${value.toFixed(3)}`
  return `$${value.toFixed(2)}`
}

export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—'
  return `${value.toFixed(value >= 10 ? 1 : 2)}%`
}

export function initialsOf(name: string): string {
  return Array.from(name.trim()).slice(0, 2).join('').toUpperCase()
}

export function hashString(value: string): number {
  let hash = 0
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0
  }
  return hash
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function highlightText(text: string, terms: string[]): string {
  const safe = escapeHtml(text)
  const valid = terms.map((t) => t.trim()).filter((t) => t.length > 0)
  if (!valid.length) return safe
  const pattern = valid
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .sort((a, b) => b.length - a.length)
    .join('|')
  try {
    return safe.replace(new RegExp(`(${pattern})`, 'gi'), '<mark>$1</mark>')
  } catch {
    return safe
  }
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}
