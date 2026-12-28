<script setup lang="ts">
import { CATEGORY_KEYS } from '~/lib/vps/deals'
import { normalizePlanItem } from '~/lib/vps/referral'
import type { CapKey, CategoryKey } from '~/lib/types/vps'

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
const { init: initTheme } = useVpsTheme()

onMounted(() => {
  initTheme()
})

const q = ref('')
const cat = ref<'all' | CategoryKey>('all')
const caps = ref<CapKey[]>([])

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
  return data.deals.filter((d) => {
    if (cat.value !== 'all' && d.category !== cat.value) return false
    if (caps.value.length && !caps.value.every((c) => d.caps.includes(c))) return false
    if (query && !(searchIndex.value.get(d)?.includes(query) ?? false)) return false
    return true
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
</script>

<template>
  <div class="site-vps">
    <VpsSiteHeader :stats="stats" />

    <VpsFilterBar v-model:q="q" v-model:cat="cat" v-model:caps="caps" :total="filtered.length" />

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
  </div>
</template>
