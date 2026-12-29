import type { SiteKey } from './parse'

export interface SiteMeta {
  key: SiteKey
  label: string
  short: string
  href: string
  color: string
  soft: string
  icon: string
}

export const SITE_KEYS: SiteKey[] = ['esim', 'sms', 'vps', 'cards']

export const SITE_META: Record<SiteKey, SiteMeta> = {
  esim: {
    key: 'esim',
    label: 'eSIM 全网汇总',
    short: 'eSIM',
    href: '/esim',
    color: '#007aff',
    soft: 'rgba(0, 122, 255, 0.12)',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/>',
  },
  sms: {
    key: 'sms',
    label: '接码雷达',
    short: '接码',
    href: '/sms',
    color: '#34c759',
    soft: 'rgba(52, 199, 89, 0.14)',
    icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/><path d="M8 9h8M8 13h5"/>',
  },
  vps: {
    key: 'vps',
    label: '便宜 VPS 全网汇总',
    short: 'VPS',
    href: '/vps',
    color: '#ff9500',
    soft: 'rgba(255, 149, 0, 0.14)',
    icon: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/>',
  },
  cards: {
    key: 'cards',
    label: '港卡 / 国际卡汇总',
    short: '港卡',
    href: '/cards',
    color: '#af52de',
    soft: 'rgba(175, 82, 222, 0.14)',
    icon: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/><path d="M6.5 15h4"/>',
  },
}

export function isSiteKey(value: unknown): value is SiteKey {
  return value === 'esim' || value === 'sms' || value === 'vps' || value === 'cards'
}

export interface CompareItem {
  id: string
  name: string
  subtitle?: string
  url?: string
  rows: Array<{ label: string; value: string }>
}

export function feedbackUrl(site: SiteKey, name: string, url: string): string {
  const meta = SITE_META[site]
  const title = `[纠错] ${meta.short} · ${name}`
  const body = [
    `页面：${meta.href}`,
    `条目：${name}`,
    `官网：${url}`,
    '',
    '问题描述：',
    '（请说明价格、链接、条款等哪里不对，方便我们核查）',
    '',
  ].join('\n')
  return `https://github.com/ice-a/chuhai-kit/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`
}

export function generalFeedbackUrl(): string {
  const title = '[反馈] 出海补给站'
  const body = ['页面：', '问题描述：', ''].join('\n')
  return `https://github.com/ice-a/chuhai-kit/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`
}

export function formatUsd(value: number): string {
  const abs = Math.abs(value)
  if (abs >= 100) return `$${abs.toFixed(0)}`
  if (abs >= 10) return `$${abs.toFixed(1)}`
  if (abs >= 1) return `$${abs.toFixed(2)}`
  return `$${abs.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}`
}

export function formatDateLabel(date: string): string {
  if (!date) return ''
  const parts = date.split('-')
  if (parts.length !== 3) return date
  return `${Number(parts[1])} 月 ${Number(parts[2])} 日`
}
