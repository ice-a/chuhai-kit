<script setup lang="ts">
import {
  CATEGORY_KEYS,
  LINK_STATE_META,
  isDiskRange,
  isPriceRange,
  isRamRange,
  isTrafficRange,
} from '~/lib/vps/deals'
import { parseVpsPlans } from '~/lib/portal/parse'
import { getPriceStat, getValueStat } from '~/lib/portal/stats'
import type { CompareItem } from '~/lib/portal/sites'
import { hasActiveReferral, normalizePlanItem } from '~/lib/vps/referral'
import type {
  CapKey,
  CategoryKey,
  Deal,
  DiskRange,
  PriceRange,
  RamRange,
  TrafficRange,
} from '~/lib/types/vps'

useHead({
  title: '便宜 VPS 全网汇总',
  meta: [
    {
      name: 'description',
      content: '便宜 VPS 全网汇总：国际超便宜、亚洲优化线路、大厂/国内云三类，含价格、线路、避坑要点与官网来源。',
    },
    { property: 'og:title', content: '便宜 VPS 全网汇总' },
    {
      property: 'og:description',
      content: '便宜 VPS 全网汇总：国际超便宜、亚洲优化线路、大厂/国内云三类，含价格、线路、避坑要点与官网来源。',
    },
  ],
})

const data = useVpsDeals()
const linkStatus = useVpsLinkStatus()
const referrals = useVpsReferrals()
const { init: initTheme } = useVpsTheme()
const { favorites, load: loadFavorites } = useFavorites()
const { ids: compareIds, load: loadCompare } = useCompare('vps')
const route = useRoute()
const router = useRouter()

const q = ref('')
const cat = ref<'all' | CategoryKey>('all')
const caps = ref<CapKey[]>([])
const price = ref<PriceRange>('all')
const ram = ref<RamRange>('all')
const disk = ref<DiskRange>('all')
const traffic = ref<TrafficRange>('all')
const linkOk = ref(false)
const promoOnly = ref(false)
const favoritesOnly = ref(false)
const sort = ref<'default' | 'price' | 'value'>('default')
const mounted = ref(false)

const parsedDeals = computed(
  () => new Map(data.deals.map((deal) => [deal.name, parseVpsPlans(deal.plans)])),
)

const searchIndex = computed(() =>
  new Map(
    data.deals.map((d) => [
      d,
      [
        d.name,
        d.tagline,
        d.notes,
        d.url,
        d.statusLabel ?? '',
        ...d.plans.map((plan) => normalizePlanItem(plan).text),
        ...d.caps.map((c) => data.caps[c]),
        data.categories[d.category].label,
      ]
        .join(' ')
        .toLowerCase(),
    ]),
  ),
)

const filtered = computed(() => {
  const query = q.value.trim().toLowerCase()
  const favSet = new Set(favorites.value.vps)
  const list = data.deals.filter((d) => {
    if (cat.value !== 'all' && d.category !== cat.value) return false
    if (caps.value.length && !caps.value.every((c) => d.caps.includes(c))) return false
    if (favoritesOnly.value && !favSet.has(d.name)) return false
    if (linkOk.value && linkStatus.results[d.name]?.state !== 'ok') return false
    if (promoOnly.value && !hasActiveReferral(referrals[d.name])) return false
    const stats = parsedDeals.value.get(d.name)
    if (price.value !== 'all') {
      const monthly = stats?.minMonthlyUsd
      if (monthly == null) return false
      if (price.value === 'high' ? monthly <= 50 : monthly > Number(price.value)) return false
    }
    if (ram.value !== 'all' && (stats?.maxRamGb ?? 0) < Number(ram.value)) return false
    if (disk.value !== 'all' && (stats?.maxDiskGb ?? 0) < Number(disk.value)) return false
    if (traffic.value === 'unlimited') {
      if (!stats?.unlimitedTraffic) return false
    } else if (traffic.value !== 'all' && (stats?.maxTrafficTb ?? 0) < Number(traffic.value)) {
      return false
    }
    if (query && !(searchIndex.value.get(d)?.includes(query) ?? false)) return false
    return true
  })
  if (sort.value === 'price') {
    return [...list].sort(
      (a, b) =>
        (parsedDeals.value.get(a.name)?.minMonthlyUsd ?? Number.POSITIVE_INFINITY) -
        (parsedDeals.value.get(b.name)?.minMonthlyUsd ?? Number.POSITIVE_INFINITY),
    )
  }
  if (sort.value === 'value') {
    return [...list].sort(
      (a, b) =>
        (parsedDeals.value.get(a.name)?.minUsdPerGbRamMonth ?? Number.POSITIVE_INFINITY) -
        (parsedDeals.value.get(b.name)?.minUsdPerGbRamMonth ?? Number.POSITIVE_INFINITY),
    )
  }
  return list
})

const compareItems = computed<CompareItem[]>(() => {
  const map = new Map(data.deals.map((deal) => [deal.name, deal]))
  return compareIds.value
    .map((name) => map.get(name))
    .filter((deal): deal is Deal => Boolean(deal))
    .map((deal) => {
      const link = linkStatus.results[deal.name]
      const linkMeta = link ? LINK_STATE_META[link.state] : null
      const referral = referrals[deal.name]
      return {
        id: deal.name,
        name: deal.name,
        subtitle: deal.tagline,
        url: deal.url,
        rows: [
          { label: '分类', value: data.categories[deal.category].label },
          { label: '能力', value: deal.caps.map((c) => data.caps[c]).join(' / ') || '—' },
          { label: '套餐', value: deal.plans.map((plan) => normalizePlanItem(plan).text).join('；') },
          { label: '说明', value: deal.notes },
          { label: '链接状态', value: linkMeta?.label ?? '未核查' },
          {
            label: '推广码',
            value: hasActiveReferral(referral)
              ? referral?.code?.trim() || referral?.label?.trim() || '有专属优惠'
              : '—',
          },
          { label: '性价比', value: getValueStat('vps', deal.name)?.label ?? '—' },
          { label: '今日最低', value: getPriceStat('vps', deal.name)?.latestText ?? '—' },
        ],
      }
    })
})

const stats = computed(() => [
  { key: 'all', label: '全部商家', count: data.deals.length },
  ...CATEGORY_KEYS.map((k) => ({
    key: k,
    label: data.categories[k].label,
    count: data.deals.filter((d) => d.category === k).length,
  })),
])

function queryValue(value: unknown): string {
  if (typeof value === 'string') return value
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0]
  return ''
}

function applyQuery() {
  q.value = queryValue(route.query.q)
  const catParam = queryValue(route.query.cat)
  cat.value = catParam === 'cheap' || catParam === 'asia' || catParam === 'cloud' ? catParam : 'all'
  const capsParam = queryValue(route.query.caps)
  caps.value = capsParam
    ? capsParam.split(',').filter((c): c is CapKey => c === 'a' || c === 'f' || c === 'h')
    : []
  const priceParam = queryValue(route.query.price)
  price.value = isPriceRange(priceParam) ? priceParam : 'all'
  const ramParam = queryValue(route.query.ram)
  ram.value = isRamRange(ramParam) ? ramParam : 'all'
  const diskParam = queryValue(route.query.disk)
  disk.value = isDiskRange(diskParam) ? diskParam : 'all'
  const trafficParam = queryValue(route.query.traffic)
  traffic.value = isTrafficRange(trafficParam) ? trafficParam : 'all'
  linkOk.value = queryValue(route.query.link) === '1'
  promoOnly.value = queryValue(route.query.promo) === '1'
  favoritesOnly.value = queryValue(route.query.fav) === '1'
  const sortParam = queryValue(route.query.sort)
  sort.value = sortParam === 'price' || sortParam === 'value' ? sortParam : 'default'
}

function syncQuery() {
  if (!import.meta.client) return
  const params = new URLSearchParams()
  if (q.value.trim()) params.set('q', q.value.trim())
  if (cat.value !== 'all') params.set('cat', cat.value)
  if (caps.value.length) params.set('caps', caps.value.join(','))
  if (price.value !== 'all') params.set('price', price.value)
  if (ram.value !== 'all') params.set('ram', ram.value)
  if (disk.value !== 'all') params.set('disk', disk.value)
  if (traffic.value !== 'all') params.set('traffic', traffic.value)
  if (linkOk.value) params.set('link', '1')
  if (promoOnly.value) params.set('promo', '1')
  if (favoritesOnly.value) params.set('fav', '1')
  if (sort.value !== 'default') params.set('sort', sort.value)
  const query = params.toString()
  const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`
  window.history.replaceState(window.history.state, '', url)
}

watch(
  [q, cat, caps, price, ram, disk, traffic, linkOk, promoOnly, favoritesOnly, sort],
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
  <div class="site-vps">
    <VpsSiteHeader :stats="stats" />

    <VpsFilterBar
      v-model:q="q"
      v-model:cat="cat"
      v-model:caps="caps"
      v-model:price="price"
      v-model:ram="ram"
      v-model:disk="disk"
      v-model:traffic="traffic"
      v-model:link-ok="linkOk"
      v-model:promo-only="promoOnly"
      v-model:favorites-only="favoritesOnly"
      v-model:sort="sort"
      :total="filtered.length"
      :favorite-count="favorites.vps.length"
    />

    <main class="main">
      <section class="rec">
        <VpsHighlightCard v-for="h in data.highlights" :key="h.title" :highlight="h" />
      </section>

      <div v-if="filtered.length" class="grid">
        <VpsDealCard v-for="d in filtered" :key="d.name" :deal="d" />
      </div>
      <p v-else class="empty">没有匹配的商家，换个关键词、或点掉一个筛选试试。</p>
    </main>

    <VpsSiteFooter />

    <CompareBar site="vps" :items="compareItems" />
  </div>
</template>
