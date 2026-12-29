export type Category = 'foreign' | 'domestic' | 'free'

export type Capability = 'alipay' | 'rent' | 'api'

export type PlatformStatus = 'active' | 'warning' | 'discontinued'

export type LinkState = 'ok' | 'restricted' | 'dead' | 'error' | 'skipped'

export type SortKey = 'default' | 'name' | 'category' | 'price'

export type PriceRange = 'all' | 'low' | 'mid' | 'high'

export interface HighlightItemObject {
  text: string
  url?: string
}

export type HighlightItem = string | HighlightItemObject

export interface Platform {
  id: string
  name: string
  category: Category
  caps: Capability[]
  kind: string | null
  status: PlatformStatus
  statusLabel: string | null
  summary: string
  highlights: HighlightItem[]
  note: string
  url: string
  productUrl?: string
}

export interface PlatformsFile {
  meta: {
    priceCheckedAt: string
    sourceNote: string
  }
  platforms: Platform[]
}

export interface LinkResult {
  state: LinkState
  status: number
  finalUrl?: string
  error?: string
  checkedAt: string
}

export interface LinkStatusFile {
  generatedAt: string
  summary: {
    total: number
    ok: number
    restricted: number
    dead: number
    error: number
  }
  results: Record<string, LinkResult>
}

export interface LiveService {
  key: string
  label: string
  cost: number
  operator?: string
  stock: number
  rate24?: number
  totalStock?: number
  minCost?: number
  inStock?: boolean
  unlimited?: boolean
}

export interface LiveSource {
  platformId: string
  platformName: string
  source: string
  sourceUrl: string
  country: string
  countryLabel: string
  fetchedAt: string
  stale?: boolean
  services: LiveService[]
}

export interface LivePricesFile {
  generatedAt: string
  sources: LiveSource[]
}

export interface CatalogFilters {
  category: 'all' | Category
  query: string
  caps: Capability[]
  hideDiscontinued: boolean
  sort: SortKey
  price: PriceRange
  linkOk: boolean
  promoOnly: boolean
  favoritesOnly: boolean
}

export interface Referral {
  url?: string
  code?: string
  codeParam?: string
  label?: string
  note?: string
}

export type ReferralMap = Record<string, Referral>
