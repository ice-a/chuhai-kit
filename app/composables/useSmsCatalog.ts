import platformsJson from '~~/data/sms/platforms.json'
import linkStatusJson from '~~/data/sms/link-status.json'
import livePricesJson from '~~/data/sms/live-prices.json'
import type { LinkStatusFile, LivePricesFile, Platform, PlatformsFile } from '~/lib/types/sms'

const buildPlatforms = platformsJson as unknown as PlatformsFile
const buildLinks = linkStatusJson as unknown as LinkStatusFile
const buildPrices = livePricesJson as unknown as LivePricesFile

export function useSmsCatalog() {
  const platforms = useState<Platform[]>('catalog:platforms', () => buildPlatforms.platforms)
  const meta = useState<PlatformsFile['meta']>('catalog:meta', () => buildPlatforms.meta)
  const linkStatus = useState<LinkStatusFile>('catalog:links', () => buildLinks)
  const livePrices = useState<LivePricesFile>('catalog:prices', () => buildPrices)
  const refreshing = useState<boolean>('catalog:refreshing', () => false)

  const runtimeConfig = useRuntimeConfig()
  const baseURL = runtimeConfig.app.baseURL || '/'

  function assetUrl(file: string) {
    const base = baseURL.endsWith('/') ? baseURL : `${baseURL}/`
    return `${base}data/${file}`
  }

  async function fetchJson<T>(file: string): Promise<T> {
    const response = await fetch(`${assetUrl(file)}?t=${Date.now()}`, { cache: 'no-store' })
    if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`)
    return (await response.json()) as T
  }

  async function refresh(options: { silent?: boolean } = {}) {
    if (refreshing.value) return false
    refreshing.value = true
    try {
      const [nextPlatforms, nextLinks, nextPrices] = await Promise.all([
        fetchJson<PlatformsFile>('platforms.json'),
        fetchJson<LinkStatusFile>('link-status.json').catch(() => null),
        fetchJson<LivePricesFile>('live-prices.json').catch(() => null),
      ])
      if (nextPlatforms?.platforms?.length) {
        platforms.value = nextPlatforms.platforms
        meta.value = nextPlatforms.meta
      }
      if (nextLinks?.results) linkStatus.value = nextLinks
      if (nextPrices?.sources) livePrices.value = nextPrices
      return true
    } catch (error) {
      if (!options.silent) console.warn('[catalog] refresh failed', error)
      return false
    } finally {
      refreshing.value = false
    }
  }

  const lastUpdated = computed(() => {
    const candidates = [linkStatus.value?.generatedAt, livePrices.value?.generatedAt].filter(Boolean) as string[]
    if (!candidates.length) return null
    return candidates.sort((a, b) => Date.parse(b) - Date.parse(a))[0] ?? null
  })

  return { platforms, meta, linkStatus, livePrices, refreshing, lastUpdated, refresh }
}
