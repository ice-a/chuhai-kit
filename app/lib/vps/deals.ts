import type {
  CategoryKey,
  DiskRange,
  LinkState,
  PriceRange,
  RamRange,
  TrafficRange,
} from '~/lib/types/vps'

export const CATEGORY_KEYS: CategoryKey[] = ['cheap', 'asia', 'cloud']

export const PRICE_OPTIONS: Array<{ value: PriceRange; label: string }> = [
  { value: 'all', label: '价格不限' },
  { value: '10', label: '≤ $10/月' },
  { value: '20', label: '≤ $20/月' },
  { value: '50', label: '≤ $50/月' },
  { value: 'high', label: '> $50/月' },
]

export const RAM_OPTIONS: Array<{ value: RamRange; label: string }> = [
  { value: 'all', label: '内存不限' },
  { value: '1', label: '≥ 1GB' },
  { value: '2', label: '≥ 2GB' },
  { value: '4', label: '≥ 4GB' },
  { value: '8', label: '≥ 8GB' },
]

export const DISK_OPTIONS: Array<{ value: DiskRange; label: string }> = [
  { value: 'all', label: '硬盘不限' },
  { value: '20', label: '≥ 20GB' },
  { value: '40', label: '≥ 40GB' },
  { value: '80', label: '≥ 80GB' },
  { value: '160', label: '≥ 160GB' },
]

export const TRAFFIC_OPTIONS: Array<{ value: TrafficRange; label: string }> = [
  { value: 'all', label: '流量不限' },
  { value: '1', label: '≥ 1TB' },
  { value: '2', label: '≥ 2TB' },
  { value: '5', label: '≥ 5TB' },
  { value: 'unlimited', label: '不限流量' },
]

export function isPriceRange(value: string | null): value is PriceRange {
  return value === 'all' || value === '10' || value === '20' || value === '50' || value === 'high'
}

export function isRamRange(value: string | null): value is RamRange {
  return value === 'all' || value === '1' || value === '2' || value === '4' || value === '8'
}

export function isDiskRange(value: string | null): value is DiskRange {
  return value === 'all' || value === '20' || value === '40' || value === '80' || value === '160'
}

export function isTrafficRange(value: string | null): value is TrafficRange {
  return (
    value === 'all' ||
    value === '1' ||
    value === '2' ||
    value === '5' ||
    value === 'unlimited'
  )
}

export const LINK_STATE_META: Record<
  LinkState,
  { label: string; tone: 'ok' | 'warn' | 'danger' | 'muted' }
> = {
  ok: { label: '链接正常', tone: 'ok' },
  restricted: { label: '访问受限', tone: 'warn' },
  dead: { label: '链接失效', tone: 'danger' },
  error: { label: '无法访问', tone: 'danger' },
  skipped: { label: '未检测', tone: 'muted' },
}
