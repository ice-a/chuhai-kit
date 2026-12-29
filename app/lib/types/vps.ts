export type CategoryKey = 'cheap' | 'asia' | 'cloud'
export type CapKey = 'a' | 'f' | 'h'
export type DealStatus = 'warn' | 'dead'
export type LinkState = 'ok' | 'restricted' | 'dead' | 'error' | 'skipped'
export type PriceRange = 'all' | '10' | '20' | '50' | 'high'
export type RamRange = 'all' | '1' | '2' | '4' | '8'
export type DiskRange = 'all' | '20' | '40' | '80' | '160'
export type TrafficRange = 'all' | '1' | '2' | '5' | 'unlimited'

export interface PlanItemObject {
  text: string
  url?: string
}

export type PlanItem = string | PlanItemObject

export interface Deal {
  name: string
  category: CategoryKey
  caps: CapKey[]
  tagline: string
  plans: PlanItem[]
  notes: string
  url: string
  productUrl?: string
  status: DealStatus | null
  statusLabel: string | null
}

export interface Category {
  label: string
  short: string
  icon: string
}

export interface Highlight {
  icon: string
  title: string
  text: string
}

export interface DealsData {
  updatedAt: string
  intro: { lead: string; note: string }
  categories: Record<CategoryKey, Category>
  caps: Record<CapKey, string>
  highlights: Highlight[]
  pitfalls: string[]
  deals: Deal[]
}

export interface LinkResult {
  state: LinkState
  status: number
  finalUrl?: string
  error?: string
  checkedAt: string
  durationMs?: number
}

export interface LinkStatusFile {
  generatedAt: string
  date?: string
  timezone?: string
  summary: { total: number; ok: number; restricted: number; dead: number; error: number }
  results: Record<string, LinkResult>
}

export interface Referral {
  url?: string
  code?: string
  codeParam?: string
  label?: string
  note?: string
}

export type ReferralMap = Record<string, Referral>
