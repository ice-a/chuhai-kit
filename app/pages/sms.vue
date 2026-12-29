<template>
  <div class="site-sms">
    <SmsSiteHeader />

    <main>
      <SmsHeroSection
        :stats="stats"
        :active-category="filters.category"
        :last-updated="lastUpdated"
        :price-checked-at="meta.priceCheckedAt"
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
        v-model:price="filters.price"
        v-model:link-ok="filters.linkOk"
        v-model:promo-only="filters.promoOnly"
        v-model:favorites-only="filters.favoritesOnly"
        :platforms="filteredPlatforms"
        :total="platforms.length"
        :stats="stats"
        :link-status="linkStatus"
        :price-checked-at="meta.priceCheckedAt"
        :refreshing="refreshing"
        :favorite-count="favorites.sms.length"
        @refresh="handleRefresh"
      />

      <SmsRiskSection :source-note="meta.sourceNote" :price-checked-at="meta.priceCheckedAt" />
    </main>

    <SmsSiteFooter :last-updated="lastUpdated" :price-checked-at="meta.priceCheckedAt" />
    <SmsToastHost />
    <CompareBar site="sms" :items="compareItems" />
  </div>
</template>

<script setup lang="ts">
import { parseSmsHighlights } from '~/lib/portal/parse'
import { getPriceStat, getValueStat } from '~/lib/portal/stats'
import type { CompareItem } from '~/lib/portal/sites'
import { filterPlatforms } from '~/lib/sms/catalog'
import { formatDateTime, todayInShanghai } from '~/lib/sms/format'
import { CAP_META, CATEGORY_META, LINK_STATE_META } from '~/lib/sms/site'
import type { Capability, CatalogFilters, Platform, PriceRange } from '~/lib/types/sms'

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
const referrals = useSmsReferrals()
const { favorites, load: loadFavorites } = useFavorites()
const { ids: compareIds, load: loadCompare } = useCompare('sms')

const filters = reactive<CatalogFilters>({
  category: 'all',
  query: '',
  caps: [],
  hideDiscontinued: false,
  sort: 'default',
  price: 'all',
  linkOk: false,
  promoOnly: false,
  favoritesOnly: false,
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

const filteredPlatforms = computed(() =>
  filterPlatforms(platforms.value, filters, {
    linkStatus: linkStatus.value,
    referrals,
    favorites: favorites.value.sms,
  }),
)

const compareItems = computed<CompareItem[]>(() => {
  const map = new Map(platforms.value.map((platform) => [platform.id, platform]))
  return compareIds.value
    .map((id) => map.get(id))
    .filter((platform): platform is Platform => Boolean(platform))
    .map((platform) => {
      const link = linkStatus.value?.results?.[platform.id]
      const linkMeta = link ? LINK_STATE_META[link.state] : null
      const price = parseSmsHighlights(platform.highlights)
      const referral = referrals[platform.id]
      return {
        id: platform.id,
        name: platform.name,
        subtitle: platform.summary,
        url: platform.url,
        rows: [
          { label: '分类', value: CATEGORY_META[platform.category].label },
          {
            label: '能力',
            value: platform.caps.map((cap) => CAP_META[cap].label).join(' / ') || '—',
          },
          { label: '状态', value: platform.statusLabel || (platform.status === 'active' ? '正常' : platform.status) },
          {
            label: '亮点 / 价格',
            value: platform.highlights
              .map((item) => (typeof item === 'string' ? item : item.text))
              .join('；'),
          },
          { label: '说明', value: platform.note },
          { label: '链接状态', value: linkMeta?.label ?? '未核查' },
          {
            label: '推广码',
            value: referral?.code?.trim() || referral?.label?.trim() || '—',
          },
          { label: '性价比', value: getValueStat('sms', platform.id)?.label ?? '—' },
          { label: '今日最低', value: getPriceStat('sms', platform.id)?.latestText ?? price.minText ?? '—' },
        ],
      }
    })
})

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
  if (sort === 'default' || sort === 'name' || sort === 'category' || sort === 'price') {
    filters.sort = sort
  }
  const price = params.get('price')
  if (price === 'all' || price === 'low' || price === 'mid' || price === 'high') {
    filters.price = price as PriceRange
  }
  filters.linkOk = params.get('link') === '1'
  filters.promoOnly = params.get('promo') === '1'
  filters.favoritesOnly = params.get('fav') === '1'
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
    if (filters.price !== 'all') params.set('price', filters.price)
    if (filters.linkOk) params.set('link', '1')
    if (filters.promoOnly) params.set('promo', '1')
    if (filters.favoritesOnly) params.set('fav', '1')
    const queryString = params.toString()
    const url = `${window.location.pathname}${queryString ? `?${queryString}` : ''}${window.location.hash}`
    window.history.replaceState(window.history.state, '', url)
  }, 150)
}

watch(filters, syncFiltersToUrl, { deep: true })

onMounted(() => {
  syncThemeFromDom()
  loadFavorites()
  loadCompare()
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
