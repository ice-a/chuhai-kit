import type {
  Capability,
  Category,
  DaysRange,
  LinkStatus,
  PlanItem,
  PriceRange,
  Referral,
  RegionKey,
  SortKey,
} from '~/lib/types/esim'

export const ALL_CATEGORIES: Array<Category | 'all'> = ['all', 'data', 'real', 'virtual']
export const ALL_CAPABILITIES: Capability[] = ['data', 'sms', 'voice']

export const CATEGORY_META: Record<
  Category | 'all',
  { label: string; short: string; icon: string; description: string }
> = {
  all: { label: '全部', short: '全部', icon: 'layers', description: '全部服务商' },
  data: { label: '纯流量', short: '纯流量', icon: 'globe', description: '没有号码，不能收短信验证码' },
  real: { label: '真号码', short: '真号码', icon: 'phone', description: '运营商 / MVNO 线路号码' },
  virtual: { label: '虚拟号码', short: '虚拟号码', icon: 'ghost', description: 'App 里的 VoIP 号，不是 eSIM 线路' },
}

export const CAPABILITY_META: Record<Capability, { label: string; icon: string }> = {
  data: { label: '流量', icon: 'wifi' },
  sms: { label: '短信', icon: 'message' },
  voice: { label: '通话', icon: 'phone' },
}

export const LINK_STATUS_META: Record<LinkStatus, { label: string; tone: 'ok' | 'warn' | 'bad' | 'muted' }> = {
  ok: { label: '链接正常', tone: 'ok' },
  blocked: { label: '站点限制核查', tone: 'warn' },
  error: { label: '本次未连上', tone: 'bad' },
  unknown: { label: '待核查', tone: 'muted' },
}

export const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'default', label: '默认排序（推广优先）' },
  { value: 'name', label: '名称 A–Z' },
  { value: 'plans', label: '套餐数多 → 少' },
  { value: 'value', label: '性价比优先（$/GB 低 → 高）' },
]

export const PRICE_OPTIONS: Array<{ value: PriceRange; label: string }> = [
  { value: 'all', label: '价格不限' },
  { value: '5', label: '≤ $5' },
  { value: '10', label: '≤ $10' },
  { value: '20', label: '≤ $20' },
  { value: 'high', label: '> $20' },
]

export const DAYS_OPTIONS: Array<{ value: DaysRange; label: string }> = [
  { value: 'all', label: '天数不限' },
  { value: 'short', label: '≤ 7 天' },
  { value: 'mid', label: '8–30 天' },
  { value: 'long', label: '> 30 天' },
]

export const REGION_OPTIONS: Array<{ value: RegionKey; label: string }> = [
  { value: 'all', label: '覆盖不限' },
  { value: 'global', label: '全球' },
  { value: 'china', label: '含中国' },
  { value: 'asia', label: '亚洲' },
  { value: 'japan', label: '日本' },
  { value: 'usa', label: '美国' },
  { value: 'europe', label: '欧洲' },
]

export function isPriceRange(value: string | null): value is PriceRange {
  return value === 'all' || value === '5' || value === '10' || value === '20' || value === 'high'
}

export function isDaysRange(value: string | null): value is DaysRange {
  return value === 'all' || value === 'short' || value === 'mid' || value === 'long'
}

export function isRegionKey(value: string | null): value is RegionKey {
  return (
    value === 'all' ||
    value === 'global' ||
    value === 'china' ||
    value === 'asia' ||
    value === 'japan' ||
    value === 'usa' ||
    value === 'europe'
  )
}

export function isHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function hasActiveReferral(referral: Referral | undefined | null): boolean {
  if (!referral) return false
  const rawUrl = typeof referral.url === 'string' ? referral.url.trim() : ''
  const code = typeof referral.code === 'string' ? referral.code.trim() : ''
  if (rawUrl) {
    if (rawUrl.includes('{code}')) {
      return Boolean(code) && isHttpUrl(rawUrl.replaceAll('{code}', encodeURIComponent(code)))
    }
    return isHttpUrl(rawUrl)
  }
  return Boolean(code)
}

export function resolveReferralUrl(
  referral: Referral | undefined | null,
  fallbackUrl: string,
): string {
  if (!referral) return fallbackUrl
  const rawUrl = typeof referral.url === 'string' ? referral.url.trim() : ''
  const code = typeof referral.code === 'string' ? referral.code.trim() : ''
  if (rawUrl) {
    if (rawUrl.includes('{code}')) {
      if (!code) return fallbackUrl
      const filled = rawUrl.replaceAll('{code}', encodeURIComponent(code))
      return isHttpUrl(filled) ? filled : fallbackUrl
    }
    return isHttpUrl(rawUrl) ? rawUrl : fallbackUrl
  }
  const param = typeof referral.codeParam === 'string' ? referral.codeParam.trim() : ''
  if (code && param) {
    try {
      const url = new URL(fallbackUrl)
      url.searchParams.set(param, code)
      return url.toString()
    } catch {
      return fallbackUrl
    }
  }
  return fallbackUrl
}

export function normalizePlanItem(item: PlanItem): { text: string; url?: string } {
  if (typeof item === 'string') return { text: item }
  return { text: item.text, url: item.url }
}

export function resolveItemUrl(
  referral: Referral | undefined | null,
  itemUrl: string | undefined,
  fallbackUrl: string,
): string {
  if (itemUrl && isHttpUrl(itemUrl)) {
    const code = typeof referral?.code === 'string' ? referral.code.trim() : ''
    const param = typeof referral?.codeParam === 'string' ? referral.codeParam.trim() : ''
    if (code && param) {
      try {
        const url = new URL(itemUrl)
        url.searchParams.set(param, code)
        return url.toString()
      } catch {
        return itemUrl
      }
    }
    return itemUrl
  }
  return resolveReferralUrl(referral, fallbackUrl)
}

export function isCategory(value: string | null): value is Category | 'all' {
  return value === 'all' || value === 'data' || value === 'real' || value === 'virtual'
}

export function isCapability(value: string): value is Capability {
  return value === 'data' || value === 'sms' || value === 'voice'
}

export function isSortKey(value: string | null): value is SortKey {
  return value === 'default' || value === 'name' || value === 'plans' || value === 'value'
}

const PRICE_RE =
  /((?:HK\$|US\$|NT\$|CHF|€|£|\$)\s?\d+(?:\.\d+)?(?:\s?[–\-~]\s?(?:(?:HK\$|US\$|NT\$|CHF|€|£|\$)\s?)?\d+(?:\.\d+)?)?)/g

export interface PlanToken {
  text: string
  price: boolean
}

export function tokenizePlan(text: string): PlanToken[] {
  const tokens: PlanToken[] = []
  let last = 0
  for (const match of text.matchAll(PRICE_RE)) {
    const index = match.index ?? 0
    if (index > last) tokens.push({ text: text.slice(last, index), price: false })
    tokens.push({ text: match[0], price: true })
    last = index + match[0].length
  }
  if (last < text.length) tokens.push({ text: text.slice(last), price: false })
  return tokens
}

export function providerInitial(name: string): string {
  const match = name.match(/[A-Za-z0-9\u4e00-\u9fff]/)
  return (match ? match[0] : name.slice(0, 1)).toUpperCase()
}

export function formatShortDate(iso: string | undefined): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

export function formatDateTime(iso: string | undefined): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}
