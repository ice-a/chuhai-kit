import { parseSmsHighlights } from '~/lib/portal/parse'
import { hasActiveReferral, normalizeHighlight } from '~/lib/sms/referral'
import { CAP_META, CATEGORY_META } from '~/lib/sms/site'
import type { CatalogFilters, LinkStatusFile, Platform, ReferralMap } from '~/lib/types/sms'

export interface FilterContext {
  linkStatus?: LinkStatusFile | null
  referrals?: ReferralMap | null
  favorites?: string[] | null
}

const STATUS_ORDER: Record<Platform['status'], number> = {
  active: 0,
  warning: 1,
  discontinued: 2,
}

const CATEGORY_ORDER: Record<Platform['category'], number> = {
  foreign: 0,
  domestic: 1,
  free: 2,
}

export function searchTerms(query: string): string[] {
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
}

export function matchesQuery(platform: Platform, terms: string[]): boolean {
  if (!terms.length) return true
  const haystack = [
    platform.name,
    platform.summary,
    platform.note,
    platform.kind ?? '',
    platform.statusLabel ?? '',
    CATEGORY_META[platform.category].label,
    ...platform.caps.map((cap) => CAP_META[cap].label),
    ...platform.highlights.map((highlight) => normalizeHighlight(highlight).text),
  ]
    .join('\n')
    .toLowerCase()
  return terms.every((term) => haystack.includes(term))
}

export function filterPlatforms(
  platforms: Platform[],
  filters: CatalogFilters,
  context: FilterContext = {},
): Platform[] {
  const terms = searchTerms(filters.query)
  const favSet = new Set(context.favorites ?? [])
  const filtered = platforms.filter((platform) => {
    if (filters.category !== 'all' && platform.category !== filters.category) return false
    if (filters.hideDiscontinued && platform.status === 'discontinued') return false
    if (filters.caps.length && !filters.caps.every((cap) => platform.caps.includes(cap))) return false
    if (filters.favoritesOnly && !favSet.has(platform.id)) return false
    if (filters.linkOk && context.linkStatus?.results?.[platform.id]?.state !== 'ok') return false
    if (filters.promoOnly && !hasActiveReferral(context.referrals?.[platform.id])) return false
    if (filters.price !== 'all') {
      const min = parseSmsHighlights(platform.highlights).minUsd
      if (min == null) return false
      if (filters.price === 'low' && min > 0.5) return false
      if (filters.price === 'mid' && min > 1) return false
      if (filters.price === 'high' && min <= 1) return false
    }
    return matchesQuery(platform, terms)
  })

  const indexed = filtered.map((platform, index) => ({ platform, index }))

  if (filters.sort === 'name') {
    indexed.sort((a, b) =>
      a.platform.name.localeCompare(b.platform.name, 'zh-CN', { numeric: true, sensitivity: 'base' }),
    )
  } else if (filters.sort === 'price') {
    const priceOf = (platform: Platform) =>
      parseSmsHighlights(platform.highlights).minUsd ?? Number.POSITIVE_INFINITY
    indexed.sort((a, b) => priceOf(a.platform) - priceOf(b.platform) || a.index - b.index)
  } else if (filters.sort === 'category') {
    indexed.sort(
      (a, b) =>
        CATEGORY_ORDER[a.platform.category] - CATEGORY_ORDER[b.platform.category] ||
        STATUS_ORDER[a.platform.status] - STATUS_ORDER[b.platform.status] ||
        a.index - b.index,
    )
  } else {
    indexed.sort(
      (a, b) => STATUS_ORDER[a.platform.status] - STATUS_ORDER[b.platform.status] || a.index - b.index,
    )
  }

  return indexed.map((entry) => entry.platform)
}
