<script setup lang="ts">
import { CATEGORY_KEYS } from '~/lib/cards/catalog'
import { parseCardFees } from '~/lib/portal/parse'
import { getValueStat } from '~/lib/portal/stats'
import type { CompareItem } from '~/lib/portal/sites'
import type { CardCategory, CardItem } from '~/lib/types/cards'

const title = '港卡 / 国际卡汇总 · 出海补给站'
const description =
  '港卡、虚拟银行、新加坡卡、国内 0 年费国际卡与 U 卡汇总：含邀请码、开户条件、管理费要点与官网来源。'

useHead({
  title,
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
  ],
})

const data = useCardsData()
const { init: initTheme } = useAppTheme()
const { favorites, load: loadFavorites } = useFavorites()
const { ids: compareIds, load: loadCompare } = useCompare('cards')
const route = useRoute()
const router = useRouter()

const q = ref('')
const cat = ref<'all' | CardCategory>('all')
const inviteOnly = ref(false)
const physicalOnly = ref(false)
const noTravel = ref(false)
const favoritesOnly = ref(false)
const mounted = ref(false)

const parsedCards = computed(
  () => new Map(data.cards.map((card) => [card.id, parseCardFees(card)])),
)

const searchIndex = computed(() =>
  new Map(
    data.cards.map((c) => [
      c.id,
      [
        c.name,
        c.tagline,
        c.note,
        c.url,
        c.inviteCode ?? '',
        ...c.highlights.map((h) => (typeof h === 'string' ? h : h.text)),
        data.categories[c.category].label,
      ]
        .join(' ')
        .toLowerCase(),
    ]),
  ),
)

const filtered = computed(() => {
  const query = q.value.trim().toLowerCase()
  const favSet = new Set(favorites.value.cards)
  return data.cards.filter((c) => {
    if (cat.value !== 'all' && c.category !== cat.value) return false
    if (inviteOnly.value && !c.inviteCode) return false
    if (favoritesOnly.value && !favSet.has(c.id)) return false
    const fees = parsedCards.value.get(c.id)
    if (physicalOnly.value && !fees?.physicalCard) return false
    if (noTravel.value && fees?.needHongKong) return false
    if (query && !(searchIndex.value.get(c.id)?.includes(query) ?? false)) return false
    return true
  })
})

const compareItems = computed<CompareItem[]>(() => {
  const map = new Map(data.cards.map((card) => [card.id, card]))
  return compareIds.value
    .map((id) => map.get(id))
    .filter((card): card is CardItem => Boolean(card))
    .map((card) => {
      const fees = parseCardFees(card)
      return {
        id: card.id,
        name: card.name,
        subtitle: card.tagline,
        url: card.url,
        rows: [
          { label: '分类', value: data.categories[card.category].label },
          { label: '邀请码', value: card.inviteCode || '—' },
          {
            label: '亮点',
            value: card.highlights
              .map((h) => (typeof h === 'string' ? h : h.text))
              .join('；'),
          },
          { label: '说明', value: card.note },
          { label: '费用', value: fees.feeLabel ?? '—' },
          { label: '开户条件', value: fees.needHongKong ? '需赴港' : fees.physicalCard ? '有实体卡' : '—' },
        ],
      }
    })
})

const stats = computed(() => [
  { key: 'all', label: '全部', count: data.cards.length },
  ...CATEGORY_KEYS.map((k) => ({
    key: k,
    label: data.categories[k].short,
    count: data.cards.filter((c) => c.category === k).length,
  })),
])

const inviteCount = computed(() => data.cards.filter((c) => c.inviteCode).length)

function queryValue(value: unknown): string {
  if (typeof value === 'string') return value
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0]
  return ''
}

function applyQuery() {
  q.value = queryValue(route.query.q)
  const catParam = queryValue(route.query.cat)
  cat.value = CATEGORY_KEYS.includes(catParam as CardCategory) ? (catParam as CardCategory) : 'all'
  inviteOnly.value = queryValue(route.query.invite) === '1'
  physicalOnly.value = queryValue(route.query.physical) === '1'
  noTravel.value = queryValue(route.query.notravel) === '1'
  favoritesOnly.value = queryValue(route.query.fav) === '1'
}

function syncQuery() {
  if (!import.meta.client) return
  const params = new URLSearchParams()
  if (q.value.trim()) params.set('q', q.value.trim())
  if (cat.value !== 'all') params.set('cat', cat.value)
  if (inviteOnly.value) params.set('invite', '1')
  if (physicalOnly.value) params.set('physical', '1')
  if (noTravel.value) params.set('notravel', '1')
  if (favoritesOnly.value) params.set('fav', '1')
  const query = params.toString()
  const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`
  window.history.replaceState(window.history.state, '', url)
}

watch(
  [q, cat, inviteOnly, physicalOnly, noTravel, favoritesOnly],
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
  <div class="site-cards">
    <CardsSiteHeader :stats="stats" :updated-at="data.meta.lastUpdated" :invite-count="inviteCount" />

    <CardsFilterBar
      v-model:q="q"
      v-model:cat="cat"
      v-model:invite-only="inviteOnly"
      v-model:physical-only="physicalOnly"
      v-model:no-travel="noTravel"
      v-model:favorites-only="favoritesOnly"
      :total="filtered.length"
      :favorite-count="favorites.cards.length"
    />

    <main class="main">
      <div v-if="filtered.length" class="grid">
        <CardsCardItem v-for="c in filtered" :key="c.id" :card="c" />
      </div>
      <p v-else class="empty">没有匹配的卡片，换个关键词、或点掉一个筛选试试。</p>
    </main>

    <CardsSiteFooter />

    <CompareBar site="cards" :items="compareItems" />
  </div>
</template>
