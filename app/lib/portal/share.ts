import type { SiteKey } from './parse'
import { isSiteKey, SITE_KEYS } from './sites'

export interface ShareEntry {
  site: SiteKey
  id: string
}

export function encodeFavorites(map: Record<SiteKey, string[]>): string {
  return SITE_KEYS.flatMap((site) =>
    (map[site] ?? []).map((id) => `${site}:${encodeURIComponent(id)}`),
  ).join(',')
}

export function decodeFavorites(raw: string): ShareEntry[] {
  const entries: ShareEntry[] = []
  const seen = new Set<string>()
  for (const part of raw.split(',')) {
    const index = part.indexOf(':')
    if (index <= 0) continue
    const site = part.slice(0, index)
    if (!isSiteKey(site)) continue
    let id = part.slice(index + 1)
    try {
      id = decodeURIComponent(id)
    } catch {
      // keep raw id
    }
    if (!id) continue
    const key = `${site}:${id}`
    if (seen.has(key)) continue
    seen.add(key)
    entries.push({ site, id })
  }
  return entries
}
