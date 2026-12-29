import type { SiteKey } from '~/lib/portal/parse'

const STORAGE_KEY = 'chuhai:favorites:v1'
const LEGACY_ESIM_KEY = 'esim-favorites'

type FavoriteMap = Record<SiteKey, string[]>

function emptyMap(): FavoriteMap {
  return { esim: [], sms: [], vps: [], cards: [] }
}

function normalize(raw: unknown): FavoriteMap {
  const result = emptyMap()
  if (!raw || typeof raw !== 'object') return result
  for (const site of Object.keys(result) as SiteKey[]) {
    const list = (raw as Record<string, unknown>)[site]
    if (Array.isArray(list)) {
      result[site] = list.filter((item): item is string => typeof item === 'string')
    }
  }
  return result
}

export function useFavorites() {
  const favorites = useState<FavoriteMap>('chuhai-favorites', emptyMap)
  const loaded = useState<boolean>('chuhai-favorites-loaded', () => false)

  function load() {
    if (!import.meta.client || loaded.value) return
    loaded.value = true
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        favorites.value = normalize(JSON.parse(raw))
        return
      }
      const legacy = JSON.parse(localStorage.getItem(LEGACY_ESIM_KEY) || '[]')
      if (Array.isArray(legacy)) {
        const migrated = legacy.filter((item): item is string => typeof item === 'string')
        if (migrated.length) {
          favorites.value = { ...emptyMap(), esim: migrated }
          persist()
        }
      }
    } catch {
      favorites.value = emptyMap()
    }
  }

  function persist() {
    if (!import.meta.client) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites.value))
    } catch {
      // ignore storage failures
    }
  }

  function toggle(site: SiteKey, id: string) {
    const list = favorites.value[site]
    favorites.value = {
      ...favorites.value,
      [site]: list.includes(id) ? list.filter((item) => item !== id) : [...list, id],
    }
    persist()
  }

  function add(site: SiteKey, id: string) {
    if (favorites.value[site].includes(id)) return
    favorites.value = { ...favorites.value, [site]: [...favorites.value[site], id] }
    persist()
  }

  function addMany(entries: Array<{ site: SiteKey; id: string }>) {
    const next: FavoriteMap = {
      esim: [...favorites.value.esim],
      sms: [...favorites.value.sms],
      vps: [...favorites.value.vps],
      cards: [...favorites.value.cards],
    }
    for (const entry of entries) {
      if (!next[entry.site].includes(entry.id)) next[entry.site].push(entry.id)
    }
    favorites.value = next
    persist()
  }

  function remove(site: SiteKey, id: string) {
    favorites.value = {
      ...favorites.value,
      [site]: favorites.value[site].filter((item) => item !== id),
    }
    persist()
  }

  function clear(site?: SiteKey) {
    favorites.value = site
      ? { ...favorites.value, [site]: [] }
      : emptyMap()
    persist()
  }

  function isFavorite(site: SiteKey, id: string) {
    return favorites.value[site].includes(id)
  }

  function count(site: SiteKey) {
    return favorites.value[site].length
  }

  const total = computed(() =>
    (Object.keys(favorites.value) as SiteKey[]).reduce(
      (sum, site) => sum + favorites.value[site].length,
      0,
    ),
  )

  return { favorites, total, load, toggle, add, addMany, remove, clear, isFavorite, count }
}
