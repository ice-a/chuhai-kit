<template>
  <div class="site-sms">
    <SmsSiteHeader :last-updated="lastUpdated" :refreshing="refreshing" @refresh="handleRefresh" />

    <main>
      <SmsHeroSection
        :stats="stats"
        :active-category="filters.category"
        :last-updated="lastUpdated"
        :price-checked-at="meta.priceCheckedAt"
        :live-source="liveSource"
        @select-category="selectCategory"
      />

      <SmsGuideSection :total="platforms.length" />

      <SmsLivePricesSection :live-prices="livePrices" />

      <SmsCatalogSection
        v-model:category="filters.category"
        v-model:query="filters.query"
        v-model:caps="filters.caps"
        v-model:hide-discontinued="filters.hideDiscontinued"
        v-model:sort="filters.sort"
        :platforms="filteredPlatforms"
        :total="platforms.length"
        :stats="stats"
        :link-status="linkStatus"
        :price-checked-at="meta.priceCheckedAt"
      />

      <SmsRiskSection :source-note="meta.sourceNote" :price-checked-at="meta.priceCheckedAt" />
    </main>

    <SmsSiteFooter :last-updated="lastUpdated" :price-checked-at="meta.priceCheckedAt" />
    <SmsToastHost />
  </div>
</template>

<script setup lang="ts">
import { filterPlatforms } from '~/lib/sms/catalog'
import { formatDateTime, todayInShanghai } from '~/lib/sms/format'
import type { Capability, CatalogFilters } from '~/lib/types/sms'

useHead({
  title: '接码平台汇总 · 国外付费 / 国内平台 / 免费公开',
  meta: [
    {
      name: 'description',
      content:
        '接码平台汇总：170+ 家国外付费、国内接码与免费公开/长租/开发短信服务，含价格速览、支付方式、长租与 API 能力筛选，每日自动核查链接与公开实时价格。',
    },
    { property: 'og:title', content: '接码平台汇总 · 国外付费 / 国内平台 / 免费公开' },
    {
      property: 'og:description',
      content:
        '接码平台汇总：170+ 家国外付费、国内接码与免费公开/长租/开发短信服务，含价格速览、支付方式、长租与 API 能力筛选，每日自动核查链接与公开实时价格。',
    },
  ],
})

const { platforms, meta, linkStatus, livePrices, refreshing, lastUpdated, refresh } = useSmsCatalog()
const { show: showToast } = useSmsToast()
const { syncThemeFromDom } = useSmsTheme()

const filters = reactive<CatalogFilters>({
  category: 'all',
  query: '',
  caps: [],
  hideDiscontinued: false,
  sort: 'default',
})

const stats = computed(() => {
  const list = platforms.value
  return {
    total: list.length,
    foreign: list.filter((platform) => platform.category === 'foreign').length,
    domestic: list.filter((platform) => platform.category === 'domestic').length,
    free: list.filter((platform) => platform.category === 'free').length,
    discontinued: list.filter((platform) => platform.status === 'discontinued').length,
    warning: list.filter((platform) => platform.status === 'warning').length,
  }
})

const filteredPlatforms = computed(() => filterPlatforms(platforms.value, filters))

const liveSource = computed(
  () => livePrices.value?.sources?.find((source) => source.platformId === '5sim') ?? null,
)

function scrollToId(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
}

function selectCategory(category: CatalogFilters['category']) {
  filters.category = category
  nextTick(() => scrollToId('catalog'))
}

async function handleRefresh() {
  const ok = await refresh()
  if (ok) {
    showToast(`数据已刷新 · 最近核查 ${formatDateTime(lastUpdated.value)}`, 'success')
  } else {
    showToast('刷新失败，请稍后重试', 'error')
  }
}

function readFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search)
  const category = params.get('cat')
  if (category === 'all' || category === 'foreign' || category === 'domestic' || category === 'free') {
    filters.category = category
  }
  const query = params.get('q')
  if (query) filters.query = query.slice(0, 80)
  const caps = params.get('caps')
  if (caps) {
    filters.caps = caps
      .split(',')
      .filter((cap): cap is Capability => cap === 'alipay' || cap === 'rent' || cap === 'api')
  }
  if (params.get('active') === '1') filters.hideDiscontinued = true
  const sort = params.get('sort')
  if (sort === 'default' || sort === 'name' || sort === 'category') filters.sort = sort
}

let syncTimer: ReturnType<typeof setTimeout> | null = null

function syncFiltersToUrl() {
  if (syncTimer) clearTimeout(syncTimer)
  syncTimer = setTimeout(() => {
    const params = new URLSearchParams()
    if (filters.category !== 'all') params.set('cat', filters.category)
    if (filters.query.trim()) params.set('q', filters.query.trim())
    if (filters.caps.length) params.set('caps', filters.caps.join(','))
    if (filters.hideDiscontinued) params.set('active', '1')
    if (filters.sort !== 'default') params.set('sort', filters.sort)
    const queryString = params.toString()
    const url = `${window.location.pathname}${queryString ? `?${queryString}` : ''}${window.location.hash}`
    window.history.replaceState(window.history.state, '', url)
  }, 150)
}

watch(filters, syncFiltersToUrl, { deep: true })

onMounted(() => {
  syncThemeFromDom()
  readFiltersFromUrl()
  syncFiltersToUrl()

  try {
    const key = 'sms-radar:last-visit'
    const today = todayInShanghai()
    if (localStorage.getItem(key) !== today) {
      localStorage.setItem(key, today)
      refresh({ silent: true })
    }
  } catch {}
})

onBeforeUnmount(() => {
  if (syncTimer) clearTimeout(syncTimer)
})
</script>
