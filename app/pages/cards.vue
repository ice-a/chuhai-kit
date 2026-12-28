<script setup lang="ts">
import { CATEGORY_KEYS } from '~/lib/cards/catalog'
import type { CardCategory } from '~/lib/types/cards'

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

onMounted(() => {
  initTheme()
})

const q = ref('')
const cat = ref<'all' | CardCategory>('all')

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
  return data.cards.filter((c) => {
    if (cat.value !== 'all' && c.category !== cat.value) return false
    if (query && !(searchIndex.value.get(c.id)?.includes(query) ?? false)) return false
    return true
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
</script>

<template>
  <div class="site-cards">
    <CardsSiteHeader :stats="stats" :updated-at="data.meta.lastUpdated" :invite-count="inviteCount" />

    <CardsFilterBar v-model:q="q" v-model:cat="cat" :total="filtered.length" />

    <main class="main">
      <div v-if="filtered.length" class="grid">
        <CardsCardItem v-for="c in filtered" :key="c.id" :card="c" />
      </div>
      <p v-else class="empty">没有匹配的卡片，换个关键词、或点掉一个筛选试试。</p>
    </main>

    <CardsSiteFooter />
  </div>
</template>
