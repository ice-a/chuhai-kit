import type { SiteKey } from '~/lib/portal/parse'

const STORAGE_KEY = 'chuhai:compare:v1'
export const COMPARE_MAX = 4

type CompareMap = Record<SiteKey, string[]>

function emptyMap(): CompareMap {
  return { esim: [], sms: [], vps: [], cards: [] }
}

function normalize(raw: unknown): CompareMap {
  const result = emptyMap()
  if (!raw || typeof raw !== 'object') return result
  for (const site of Object.keys(result) as SiteKey[]) {
    const list = (raw as Record<string, unknown>)[site]
    if (Array.isArray(list)) {
      result[site] = list
        .filter((item): item is string => typeof item === 'string')
        .slice(0, COMPARE_MAX)
    }
  }
  return result
}

export function useCompare(site: SiteKey) {
  const compare = useState<CompareMap>('chuhai-compare', emptyMap)
  const loaded = useState<boolean>('chuhai-compare-loaded', () => false)

  function load() {
    if (!import.meta.client || loaded.value) return
    loaded.value = true
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) compare.value = normalize(JSON.parse(raw))
    } catch {
      compare.value = emptyMap()
    }
  }

  function persist() {
    if (!import.meta.client) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compare.value))
    } catch {
      // ignore storage failures
    }
  }

  function toggle(id: string): 'added' | 'removed' | 'full' {
    const list = compare.value[site]
    if (list.includes(id)) {
      compare.value = { ...compare.value, [site]: list.filter((item) => item !== id) }
      persist()
      return 'removed'
    }
    if (list.length >= COMPARE_MAX) return 'full'
    compare.value = { ...compare.value, [site]: [...list, id] }
    persist()
    return 'added'
  }

  function remove(id: string) {
    compare.value = { ...compare.value, [site]: compare.value[site].filter((item) => item !== id) }
    persist()
  }

  function clear() {
    compare.value = { ...compare.value, [site]: [] }
    persist()
  }

  function has(id: string) {
    return compare.value[site].includes(id)
  }

  const ids = computed(() => compare.value[site])
  const isFull = computed(() => ids.value.length >= COMPARE_MAX)

  return { ids, isFull, max: COMPARE_MAX, load, toggle, remove, clear, has }
}
