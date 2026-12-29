<script setup lang="ts">
import esimsData from '~~/data/esim/esims.json'
import guidesData from '~~/data/esim/guides.json'
import refreshReport from '~~/data/esim/refresh-report.json'
import referralsData from '~~/data/esim/referrals.json'
import {
  ALL_CAPABILITIES,
  CAPABILITY_META,
  CATEGORY_META,
  DAYS_OPTIONS,
  PRICE_OPTIONS,
  REGION_OPTIONS,
  SORT_OPTIONS,
  hasActiveReferral,
  isCapability,
  isCategory,
  isDaysRange,
  isPriceRange,
  isRegionKey,
  isSortKey,
  normalizePlanItem,
} from '~/lib/esim/catalog'
import { parseEsimPlans } from '~/lib/portal/parse'
import { getPriceStat, getValueStat } from '~/lib/portal/stats'
import type { CompareItem } from '~/lib/portal/sites'
import type {
  Capability,
  Category,
  DaysRange,
  EsimData,
  GuidesData,
  PriceRange,
  Provider,
  ReferralMap,
  RefreshReport,
  RegionKey,
  SortKey,
} from '~/lib/types/esim'

useHead({
  title: 'eSIM 全网汇总 · 流量 / 短信 / 通话',
  meta: [
    {
      name: 'description',
      content:
        '按流量、短信、通话三类整理主流可在线购买的个人 eSIM 与虚拟号码，含套餐价格、保号成本、使用限制与官网来源，每日自动核查链接。',
    },
    { property: 'og:title', content: 'eSIM 全网汇总 · 流量 / 短信 / 通话' },
    { property: 'og:description', content: '88 家主流 eSIM 与虚拟号码服务商对比：纯流量、真号码、虚拟号码，一页查清。' },
  ],
})

const data = esimsData as unknown as EsimData
const guides = guidesData as unknown as GuidesData
const report = refreshReport as unknown as RefreshReport
const referrals = referralsData as unknown as ReferralMap

const route = useRoute()
const router = useRouter()

const q = ref('')
const category = ref<Category | 'all'>('all')
const caps = ref<Capability[]>([])
const favoritesOnly = ref(false)
const sort = ref<SortKey>('default')
const price = ref<PriceRange>('all')
const region = ref<RegionKey>('all')
const days = ref<DaysRange>('all')
const linkOk = ref(false)
const promoOnly = ref(false)
const mounted = ref(false)

const {
  favorites,
  load: loadFavorites,
  toggle: toggleFavorite,
  isFavorite,
} = useEsimFavorites()
const { ids: compareIds, load: loadCompare } = useCompare('esim')
const { init: initTheme } = useEsimTheme()

const parsedPlans = computed(
  () => new Map(data.providers.map((provider) => [provider.id, parseEsimPlans(provider.plans)])),
)

const counts = computed<Record<Category | 'all', number>>(() => {
  const result: Record<Category | 'all', number> = {
    all: data.providers.length,
    data: 0,
    real: 0,
    virtual: 0,
  }
  for (const provider of data.providers) result[provider.category]++
  return result
})

const filtered = computed(() => {
  const needle = q.value.trim().toLowerCase()
  const activeCaps = caps.value
  const favSet = new Set(favorites.value)

  let list = data.providers.filter((provider) => {
    if (category.value !== 'all' && provider.category !== category.value) return false
    if (favoritesOnly.value && !favSet.has(provider.id)) return false
    if (activeCaps.length && !activeCaps.every((cap) => provider.capabilities.includes(cap))) {
      return false
    }
    const stats = parsedPlans.value.get(provider.id)
    if (price.value !== 'all') {
      const min = stats?.minUsd
      if (min == null) return false
      if (price.value === 'high' ? min <= 20 : min > Number(price.value)) return false
    }
    if (region.value !== 'all' && !(stats?.regions ?? []).includes(region.value)) return false
    if (days.value !== 'all') {
      const list = stats?.days ?? []
      if (days.value === 'short' && !list.some((d) => d <= 7)) return false
      if (days.value === 'mid' && !list.some((d) => d >= 8 && d <= 30)) return false
      if (days.value === 'long' && !list.some((d) => d > 30)) return false
    }
    if (linkOk.value && report.results[provider.id]?.status !== 'ok') return false
    if (promoOnly.value && !hasActiveReferral(referrals[provider.id])) return false
    if (needle) {
      const haystack = [
        provider.name,
        provider.tagline,
        provider.note,
        ...provider.plans.map((plan) => normalizePlanItem(plan).text),
        CATEGORY_META[provider.category].label,
        ...provider.capabilities.map((cap) => CAPABILITY_META[cap].label),
      ]
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(needle)) return false
    }
    return true
  })

  const referralRank = (provider: Provider) =>
    hasActiveReferral(referrals[provider.id]) ? 0 : 1

  if (sort.value === 'name') {
    list = [...list].sort(
      (a, b) => referralRank(a) - referralRank(b) || a.name.localeCompare(b.name, 'zh-CN'),
    )
  } else if (sort.value === 'plans') {
    list = [...list].sort(
      (a, b) => referralRank(a) - referralRank(b) || b.plans.length - a.plans.length,
    )
  } else if (sort.value === 'value') {
    const score = (provider: Provider) => {
      const stats = parsedPlans.value.get(provider.id)
      return stats?.minUsdPerGb ?? stats?.minUsdPerDay ?? Number.POSITIVE_INFINITY
    }
    list = [...list].sort((a, b) => score(a) - score(b))
  } else {
    list = [...list].sort((a, b) => referralRank(a) - referralRank(b))
  }
  return list
})

const visibleReferralCount = computed(
  () => filtered.value.filter((provider) => hasActiveReferral(referrals[provider.id])).length,
)

function linkLabel(id: string): string {
  const link = report.results[id]
  if (!link) return '待核查'
  if (link.status === 'ok') return link.titleChanged ? '页面有变化' : '链接正常'
  if (link.status === 'blocked') return '站点限制核查'
  return '本次未连上'
}

const compareItems = computed<CompareItem[]>(() => {
  const map = new Map(data.providers.map((provider) => [provider.id, provider]))
  return compareIds.value
    .map((id) => map.get(id))
    .filter((provider): provider is Provider => Boolean(provider))
    .map((provider) => {
      const referral = referrals[provider.id]
      const active = hasActiveReferral(referral)
      return {
        id: provider.id,
        name: provider.name,
        subtitle: provider.tagline,
        url: provider.url,
        rows: [
          { label: '分类', value: CATEGORY_META[provider.category].label },
          {
            label: '能力',
            value:
              provider.capabilities.map((cap) => CAPABILITY_META[cap].label).join(' / ') || '—',
          },
          {
            label: '参考套餐',
            value: provider.plans.map((plan) => normalizePlanItem(plan).text).join('；'),
          },
          { label: '说明', value: provider.note },
          { label: '链接状态', value: linkLabel(provider.id) },
          {
            label: '推广码',
            value: active ? referral?.code?.trim() || referral?.label?.trim() || '有专属优惠' : '—',
          },
          { label: '性价比', value: getValueStat('esim', provider.id)?.label ?? '—' },
          { label: '今日最低', value: getPriceStat('esim', provider.id)?.latestText ?? '—' },
        ],
      }
    })
})

interface ActiveChip {
  key: string
  label: string
  clear: () => void
}

const activeChips = computed<ActiveChip[]>(() => {
  const chips: ActiveChip[] = []
  if (category.value !== 'all') {
    chips.push({
      key: 'category',
      label: `分类：${CATEGORY_META[category.value].label}`,
      clear: () => {
        category.value = 'all'
      },
    })
  }
  for (const cap of caps.value) {
    chips.push({
      key: `cap-${cap}`,
      label: `能力：${CAPABILITY_META[cap].label}`,
      clear: () => {
        caps.value = caps.value.filter((item) => item !== cap)
      },
    })
  }
  if (favoritesOnly.value) {
    chips.push({
      key: 'favorites',
      label: '只看收藏',
      clear: () => {
        favoritesOnly.value = false
      },
    })
  }
  if (price.value !== 'all') {
    const label = PRICE_OPTIONS.find((opt) => opt.value === price.value)?.label || price.value
    chips.push({
      key: 'price',
      label: `价格：${label}`,
      clear: () => {
        price.value = 'all'
      },
    })
  }
  if (region.value !== 'all') {
    const label = REGION_OPTIONS.find((opt) => opt.value === region.value)?.label || region.value
    chips.push({
      key: 'region',
      label: `覆盖：${label}`,
      clear: () => {
        region.value = 'all'
      },
    })
  }
  if (days.value !== 'all') {
    const label = DAYS_OPTIONS.find((opt) => opt.value === days.value)?.label || days.value
    chips.push({
      key: 'days',
      label: `天数：${label}`,
      clear: () => {
        days.value = 'all'
      },
    })
  }
  if (linkOk.value) {
    chips.push({
      key: 'linkOk',
      label: '仅看链接正常',
      clear: () => {
        linkOk.value = false
      },
    })
  }
  if (promoOnly.value) {
    chips.push({
      key: 'promoOnly',
      label: '仅看带推广码',
      clear: () => {
        promoOnly.value = false
      },
    })
  }
  if (q.value.trim()) {
    chips.push({
      key: 'q',
      label: `搜索：${q.value.trim()}`,
      clear: () => {
        q.value = ''
      },
    })
  }
  if (sort.value !== 'default') {
    const sortLabel = SORT_OPTIONS.find((opt) => opt.value === sort.value)?.label || sort.value
    chips.push({
      key: 'sort',
      label: `排序：${sortLabel}`,
      clear: () => {
        sort.value = 'default'
      },
    })
  }
  return chips
})

const hasActiveFilters = computed(() => activeChips.value.length > 0)

function resetFilters() {
  q.value = ''
  category.value = 'all'
  caps.value = []
  favoritesOnly.value = false
  sort.value = 'default'
  price.value = 'all'
  region.value = 'all'
  days.value = 'all'
  linkOk.value = false
  promoOnly.value = false
}

function selectCategory(next: Category | 'all') {
  category.value = next
  nextTick(() => {
    document.getElementById('providers')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

function queryValue(value: unknown): string {
  if (typeof value === 'string') return value
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0]
  return ''
}

function applyQuery() {
  const qParam = queryValue(route.query.q)
  q.value = qParam
  const catParam = queryValue(route.query.cat)
  category.value = isCategory(catParam) ? catParam : 'all'
  const capsParam = queryValue(route.query.caps)
  if (capsParam) {
    const parsed = capsParam.split(',').filter(isCapability)
    caps.value = ALL_CAPABILITIES.filter((cap) => parsed.includes(cap))
  } else {
    caps.value = []
  }
  favoritesOnly.value = queryValue(route.query.fav) === '1'
  const sortParam = queryValue(route.query.sort)
  sort.value = isSortKey(sortParam) ? sortParam : 'default'
  const priceParam = queryValue(route.query.price)
  price.value = isPriceRange(priceParam) ? priceParam : 'all'
  const regionParam = queryValue(route.query.region)
  region.value = isRegionKey(regionParam) ? regionParam : 'all'
  const daysParam = queryValue(route.query.days)
  days.value = isDaysRange(daysParam) ? daysParam : 'all'
  linkOk.value = queryValue(route.query.link) === '1'
  promoOnly.value = queryValue(route.query.promo) === '1'
}

function syncQuery() {
  if (!import.meta.client) return
  const params = new URLSearchParams()
  if (q.value.trim()) params.set('q', q.value.trim())
  if (category.value !== 'all') params.set('cat', category.value)
  if (caps.value.length) params.set('caps', caps.value.join(','))
  if (favoritesOnly.value) params.set('fav', '1')
  if (sort.value !== 'default') params.set('sort', sort.value)
  if (price.value !== 'all') params.set('price', price.value)
  if (region.value !== 'all') params.set('region', region.value)
  if (days.value !== 'all') params.set('days', days.value)
  if (linkOk.value) params.set('link', '1')
  if (promoOnly.value) params.set('promo', '1')
  const query = params.toString()
  const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`
  window.history.replaceState(window.history.state, '', url)
}

watch(
  [q, category, caps, favoritesOnly, sort, price, region, days, linkOk, promoOnly],
  () => {
    if (mounted.value) syncQuery()
  },
  { deep: true },
)

watch(
  () => route.query,
  () => {
    if (mounted.value) applyQuery()
  },
  { deep: true },
)

onMounted(async () => {
  initTheme()
  loadFavorites()
  loadCompare()
  await router.isReady()
  applyQuery()
  mounted.value = true
})
</script>

<template>
  <div class="site-esim page">
    <EsimAppHeader />

    <main>
      <EsimHeroSection
        :meta="data.meta"
        :counts="counts"
        :active-category="category"
        @select-category="selectCategory"
      />

      <EsimFilterBar
        v-model:q="q"
        v-model:category="category"
        v-model:caps="caps"
        v-model:favoritesOnly="favoritesOnly"
        v-model:sort="sort"
        v-model:price="price"
        v-model:region="region"
        v-model:days="days"
        v-model:linkOk="linkOk"
        v-model:promoOnly="promoOnly"
        :counts="counts"
        :favorite-count="favorites.length"
      />

      <div class="container">
        <EsimGuideCards :recommendations="guides.recommendations" />
      </div>

      <section id="providers" class="container providers-section" aria-labelledby="providers-title">
        <div class="results-head">
          <div class="results-title">
            <h2 id="providers-title">服务商列表</h2>
            <p aria-live="polite">
              显示 <b>{{ filtered.length }}</b> 家
              <template v-if="hasActiveFilters"> / 共 {{ data.providers.length }} 家</template>
              <span v-if="visibleReferralCount" class="promo-hint">· 推广优先 {{ visibleReferralCount }} 家</span>
              <span v-if="favorites.length" class="fav-hint">· 已收藏 {{ favorites.length }} 家</span>
            </p>
          </div>
          <button v-if="hasActiveFilters" type="button" class="reset-btn" @click="resetFilters">
            <EsimAppIcon name="refresh" />
            清除筛选
          </button>
        </div>

        <div v-if="activeChips.length" class="active-chips" aria-label="当前筛选条件">
          <button
            v-for="chip in activeChips"
            :key="chip.key"
            type="button"
            class="active-chip"
            :title="`移除筛选：${chip.label}`"
            @click="chip.clear()"
          >
            <span>{{ chip.label }}</span>
            <EsimAppIcon name="x" />
          </button>
        </div>

        <div v-if="filtered.length" class="provider-grid">
          <EsimProviderCard
            v-for="provider in filtered"
            :key="provider.id"
            :provider="provider"
            :link="report.results[provider.id]"
            :referral="referrals[provider.id]"
            :favorite="isFavorite(provider.id)"
            @toggle-favorite="toggleFavorite"
          />
        </div>

        <div v-else class="empty-state">
          <span class="empty-icon">
            <EsimAppIcon name="search" />
          </span>
          <h3>没有匹配的服务商</h3>
          <p>换个关键词，或清除部分筛选条件再试试。</p>
          <div class="empty-actions">
            <button type="button" class="empty-btn primary" @click="resetFilters">
              清除全部筛选
            </button>
            <button
              v-if="favoritesOnly"
              type="button"
              class="empty-btn"
              @click="favoritesOnly = false"
            >
              查看全部服务商
            </button>
          </div>
        </div>
      </section>
    </main>

    <EsimSiteFooter
      :meta="data.meta"
      :summary="report.summary"
      :report-date="report.date"
      :reading-guide="guides.readingGuide"
      :mainland-tips="guides.mainlandTips"
    />

    <CompareBar site="esim" :items="compareItems" />
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

main {
  flex: 1;
}

.providers-section {
  padding-top: 36px;
  scroll-margin-top: 190px;
}

.results-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.results-title h2 {
  font-size: clamp(22px, 2.8vw, 28px);
  font-weight: 700;
  letter-spacing: -0.03em;
}

.results-title p {
  margin-top: 4px;
  color: var(--text-3);
  font-size: 13px;
}

.results-title b {
  color: var(--text);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.fav-hint {
  color: var(--amber);
}

.promo-hint {
  color: var(--accent-text);
}

.reset-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 7px 14px;
  border-radius: 999px;
  border: 0;
  background: var(--bg-soft);
  color: var(--text-2);
  font-size: 12.5px;
  font-weight: 500;
  transition:
    color 0.16s ease,
    background 0.16s ease;
}

.reset-btn:hover {
  color: var(--text);
  background: color-mix(in srgb, var(--text) 10%, transparent);
}

.reset-btn .app-icon {
  font-size: 13px;
}

.active-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
}

.active-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 0;
  background: var(--accent-soft);
  color: var(--accent-text);
  font-size: 12px;
  font-weight: 500;
  transition: background 0.16s ease;
}

.active-chip:hover {
  background: color-mix(in srgb, var(--accent) 20%, transparent);
}

.active-chip .app-icon {
  font-size: 11px;
}

.provider-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 14px;
  align-items: stretch;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 64px 20px;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--border);
  background: var(--bg-elevated);
  box-shadow: var(--shadow-sm);
  text-align: center;
}

.empty-icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  margin-bottom: 14px;
  border-radius: 16px;
  color: #fff;
  font-size: 26px;
  background: linear-gradient(180deg, #5ac8fa 0%, #007aff 100%);
  box-shadow: 0 10px 20px -10px rgba(0, 122, 255, 0.6);
}

.empty-state h3 {
  font-size: 17px;
  font-weight: 600;
}

.empty-state p {
  margin-top: 6px;
  color: var(--text-3);
  font-size: 13.5px;
}

.empty-actions {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 18px;
  flex-wrap: wrap;
}

.empty-btn {
  padding: 8px 16px;
  border-radius: 999px;
  border: 0;
  background: var(--bg-soft);
  color: var(--text-2);
  font-size: 13px;
  font-weight: 500;
  transition:
    color 0.16s ease,
    background 0.16s ease;
}

.empty-btn:hover {
  color: var(--text);
  background: color-mix(in srgb, var(--text) 10%, transparent);
}

.empty-btn.primary {
  background: var(--accent-solid);
  color: var(--accent-solid-fg);
  font-weight: 600;
}

.empty-btn.primary:hover {
  background: var(--accent-solid);
  color: var(--accent-solid-fg);
  filter: brightness(1.06);
}

@media (max-width: 1023px) {
  .providers-section {
    scroll-margin-top: 124px;
  }
}

@media (max-width: 640px) {
  .provider-grid {
    grid-template-columns: 1fr;
  }
  .providers-section {
    padding-top: 28px;
  }
}
</style>
