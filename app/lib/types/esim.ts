export type Category = 'data' | 'real' | 'virtual'
export type Capability = 'data' | 'sms' | 'voice'
export type LinkStatus = 'ok' | 'blocked' | 'error' | 'unknown'
export type SortKey = 'default' | 'name' | 'plans' | 'value'
export type PriceRange = 'all' | '5' | '10' | '20' | 'high'
export type DaysRange = 'all' | 'short' | 'mid' | 'long'
export type RegionKey = 'all' | 'global' | 'china' | 'asia' | 'japan' | 'usa' | 'europe'

export interface PlanItemObject {
  text: string
  url?: string
}

export type PlanItem = string | PlanItemObject

export interface Provider {
  id: string
  name: string
  category: Category
  capabilities: Capability[]
  tagline: string
  plans: PlanItem[]
  note: string
  url: string
  productUrl?: string
}

export interface Referral {
  program?: string
  programUrl?: string
  url?: string
  code?: string
  codeParam?: string
  label?: string
  note?: string
}

export type ReferralMap = Record<string, Referral>

export interface EsimMeta {
  title: string
  subtitle: string
  lastUpdated: string
  lastChecked: string
  lastRefreshAt?: string
  checkFrequency: string
  priceNote: string
  sourceNote: string
}

export interface EsimData {
  meta: EsimMeta
  providers: Provider[]
}

export interface Recommendation {
  id: string
  icon: string
  tone: 'blue' | 'amber' | 'teal' | 'rose'
  title: string
  body: string
}

export interface GuidesData {
  recommendations: Recommendation[]
  readingGuide: string
  mainlandTips: string
}

export interface LinkResult {
  status: Exclude<LinkStatus, 'unknown'>
  httpStatus: number | null
  checkedAt: string
  finalUrl: string
  redirected: boolean
  title: string
  titleHash: string
  titleChanged: boolean
  durationMs: number | null
  error?: string
}

export interface RefreshSummary {
  ok: number
  blocked: number
  error: number
  unknown: number
  titleChanged: number
}

export interface RefreshReport {
  generatedAt: string
  date: string
  timezone: string
  total: number
  checked: number
  summary: RefreshSummary
  results: Record<string, LinkResult>
}
