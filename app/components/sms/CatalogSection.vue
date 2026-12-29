<template>
  <section id="catalog" class="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="eyebrow">平台库</p>
        <h2 class="section-title">{{ total }} 家平台，按需筛选</h2>
        <p class="section-sub">
          支持平台名、服务（Telegram / WhatsApp / 支付宝）、国家、支付方式等多关键词搜索，空格分隔多个关键词。
        </p>
      </div>
    </div>

    <div
      class="mt-5 rounded-[20px] border border-line bg-surface/80 p-2.5 shadow-card backdrop-blur-xl sm:p-3 lg:sticky lg:top-[76px] lg:z-30"
    >
      <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <label class="relative flex-1">
          <span class="sr-only">搜索平台</span>
          <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
          <input
            ref="searchInput"
            v-model="query"
            type="search"
            inputmode="search"
            autocomplete="off"
            spellcheck="false"
            placeholder="搜索平台 / 服务 / 国家 / 支付方式…"
            class="h-[38px] w-full rounded-full border-0 bg-surface-2 pl-9 pr-16 text-sm text-ink placeholder:text-ink-3 transition-shadow focus:bg-surface focus:shadow-[0_0_0_2px_var(--accent)] focus:outline-none"
          />
          <span
            class="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 sm:flex"
            aria-hidden="true"
          >
            <kbd class="rounded-md bg-surface-3 px-1.5 py-0.5 font-mono text-[10px] text-ink-3">/</kbd>
          </span>
          <button
            v-if="query"
            type="button"
            class="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-surface-3 text-ink-2 hover:text-ink sm:right-10"
            aria-label="清空搜索"
            @click="query = ''"
          >
            <X class="h-3.5 w-3.5" />
          </button>
        </label>

        <div class="flex items-center gap-2">
          <label class="relative flex-1 sm:flex-none">
            <span class="sr-only">排序方式</span>
            <ArrowUpDown class="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-3" />
            <select
              v-model="sort"
              class="h-[38px] w-full appearance-none rounded-full border-0 bg-surface-2 pl-8 pr-8 text-sm font-medium text-ink-2 transition-colors hover:text-ink focus:shadow-[0_0_0_2px_var(--accent)] focus:outline-none sm:w-[168px]"
            >
              <option value="default">默认排序</option>
              <option value="name">名称 A → Z</option>
              <option value="category">按分类分组</option>
              <option value="price">价格低 → 高</option>
            </select>
            <ChevronDown
              class="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-3"
            />
          </label>

          <button
            type="button"
            class="inline-flex h-[38px] shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors"
            :class="
              hideDiscontinued
                ? 'bg-accent-soft text-accent-ink'
                : 'bg-surface-2 text-ink-2 hover:text-ink'
            "
            :aria-pressed="hideDiscontinued"
            :aria-label="hideDiscontinued ? '显示已停运平台' : '隐藏已停运平台'"
            @click="hideDiscontinued = !hideDiscontinued"
          >
            <component :is="hideDiscontinued ? EyeOff : Eye" class="h-3.5 w-3.5" />
            <span>隐藏停运</span>
            <span class="tabular rounded-md bg-surface-3 px-1.5 py-0.5 text-[10px]">{{ stats.discontinued }}</span>
          </button>
        </div>
      </div>

      <div
        class="mt-3 flex flex-col gap-2.5 border-t border-line pt-3 lg:flex-row lg:items-center lg:justify-between"
      >
        <div
          class="no-scrollbar -mx-1 flex items-center gap-0.5 overflow-x-auto rounded-full bg-surface-2 p-[3px]"
          role="group"
          aria-label="平台分类"
        >
          <button
            v-for="tab in categoryTabs"
            :key="tab.key"
            type="button"
            class="inline-flex h-[30px] shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors"
            :class="
              category === tab.key
                ? 'bg-[var(--seg-active)] font-semibold text-ink shadow-sm'
                : 'text-ink-2 hover:text-ink'
            "
            :aria-pressed="category === tab.key"
            @click="category = tab.key"
          >
            <component :is="tab.icon" class="h-3.5 w-3.5" />
            {{ tab.label }}
            <span
              class="tabular rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold"
              :class="category === tab.key ? 'bg-surface-2 text-ink-2' : 'bg-surface-3 text-ink-3'"
              >{{ tab.count }}</span
            >
          </button>
        </div>

        <div class="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5">
          <span class="hidden shrink-0 text-[11px] font-semibold uppercase tracking-wide text-ink-3 lg:inline"
            >能力</span
          >
          <button
            v-for="cap in capList"
            :key="cap"
            type="button"
            class="inline-flex h-[30px] shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors"
            :class="
              caps.includes(cap)
                ? 'bg-accent-soft font-semibold text-accent-ink'
                : 'bg-surface-2 text-ink-2 hover:text-ink'
            "
            :aria-pressed="caps.includes(cap)"
            :title="CAP_META[cap].description"
            @click="toggleCap(cap)"
          >
            <Check v-if="caps.includes(cap)" class="h-3 w-3" />
            <component :is="capIcons[cap]" v-else class="h-3.5 w-3.5" />
            {{ CAP_META[cap].label }}
          </button>
        </div>
      </div>

      <div class="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-line pt-2.5">
        <label class="relative">
          <span class="sr-only">价格区间</span>
          <select
            v-model="price"
            class="h-[30px] appearance-none rounded-full border-0 bg-surface-2 pl-3 pr-7 text-xs font-medium text-ink-2 transition-colors hover:text-ink focus:shadow-[0_0_0_2px_var(--accent)] focus:outline-none"
          >
            <option value="all">价格不限</option>
            <option value="low">≤ $0.5</option>
            <option value="mid">≤ $1</option>
            <option value="high">&gt; $1</option>
          </select>
          <ChevronDown
            class="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-ink-3"
          />
        </label>
        <button
          type="button"
          class="inline-flex h-[30px] shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors"
          :class="
            linkOk
              ? 'bg-accent-soft font-semibold text-accent-ink'
              : 'bg-surface-2 text-ink-2 hover:text-ink'
          "
          :aria-pressed="linkOk"
          @click="linkOk = !linkOk"
        >
          <Check v-if="linkOk" class="h-3 w-3" />
          仅看链接正常
        </button>
        <button
          type="button"
          class="inline-flex h-[30px] shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors"
          :class="
            promoOnly
              ? 'bg-accent-soft font-semibold text-accent-ink'
              : 'bg-surface-2 text-ink-2 hover:text-ink'
          "
          :aria-pressed="promoOnly"
          @click="promoOnly = !promoOnly"
        >
          <Check v-if="promoOnly" class="h-3 w-3" />
          仅看带推广码
        </button>
        <button
          type="button"
          class="inline-flex h-[30px] shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors"
          :class="
            favoritesOnly
              ? 'bg-accent-soft font-semibold text-accent-ink'
              : 'bg-surface-2 text-ink-2 hover:text-ink'
          "
          :aria-pressed="favoritesOnly"
          @click="favoritesOnly = !favoritesOnly"
        >
          <Star class="h-3.5 w-3.5" :class="{ 'fill-current': favoritesOnly }" />
          只看收藏
          <span class="tabular rounded-md bg-surface-3 px-1.5 py-0.5 text-[10px]">{{
            favoriteCount
          }}</span>
        </button>
      </div>
    </div>

    <div class="mt-4 flex flex-wrap items-center justify-between gap-2">
      <p class="text-sm text-ink-2" aria-live="polite">
        找到 <b class="tabular font-semibold text-ink">{{ platforms.length }}</b> 家平台
        <span v-if="platforms.length !== total" class="text-ink-3"> / 共 {{ total }} 家</span>
        <span v-if="hideDiscontinued" class="ml-1 text-xs text-ink-3">
          （已隐藏 {{ stats.discontinued }} 家停运）
        </span>
        <span class="ml-1 text-xs text-ink-3">· 价格核查于 {{ priceCheckedAt }}</span>
      </p>
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-2 transition-colors hover:text-ink disabled:opacity-60"
          :disabled="refreshing"
          :aria-label="refreshing ? '正在刷新数据' : '刷新数据'"
          :title="refreshing ? '正在刷新…' : '刷新数据'"
          @click="emit('refresh')"
        >
          <RefreshCw class="h-3.5 w-3.5" :class="{ 'animate-spin-slow': refreshing }" />
          {{ refreshing ? '刷新中…' : '刷新数据' }}
        </button>
        <button
          v-if="hasActiveFilters"
          type="button"
          class="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-2 transition-colors hover:text-ink"
          @click="resetFilters"
        >
          <RotateCcw class="h-3.5 w-3.5" />
          重置筛选<span v-if="activeFilterCount > 1" class="tabular">（{{ activeFilterCount }}）</span>
        </button>
      </div>
    </div>

    <div v-if="platforms.length" class="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
      <SmsPlatformCard
        v-for="platform in visiblePlatforms"
        :key="platform.id"
        :platform="platform"
        :link="linkStatus?.results?.[platform.id]"
        :terms="terms"
      />
    </div>

    <div
      v-else
      class="mt-4 rounded-[24px] border border-line bg-surface px-6 py-16 text-center shadow-card"
    >
      <span
        class="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-linear-to-b from-sky-400 to-blue-600 text-white shadow-[0_10px_20px_-10px_rgba(0,122,255,0.6)]"
      >
        <SearchX class="h-5 w-5" />
      </span>
      <h3 class="mt-4 text-base font-semibold text-ink">没有匹配的平台</h3>
      <p class="mt-1 text-sm text-ink-3">换个关键词，或清除部分筛选条件再试试。</p>
      <button
        type="button"
        class="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-solid)] px-4 py-2 text-sm font-semibold text-[var(--accent-solid-fg)]"
        @click="resetFilters"
      >
        <RotateCcw class="h-3.5 w-3.5" />
        清除全部筛选
      </button>
    </div>

    <div v-if="platforms.length" class="mt-8 flex flex-col items-center gap-2">
      <button
        v-if="remaining > 0"
        type="button"
        class="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink-2 shadow-card transition-colors hover:text-ink"
        @click="loadMore"
      >
        加载更多
        <span class="tabular text-ink-3">（还有 {{ remaining }} 家）</span>
        <ChevronDown class="h-4 w-4" />
      </button>
      <p v-else class="text-xs text-ink-3">已显示全部 {{ platforms.length }} 家平台</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  ArrowUpDown,
  CalendarClock,
  Check,
  ChevronDown,
  Code2,
  Eye,
  EyeOff,
  Flag,
  Gift,
  Globe2,
  LayoutGrid,
  RefreshCw,
  RotateCcw,
  Search,
  SearchX,
  Star,
  Wallet,
  X,
} from 'lucide-vue-next'
import { searchTerms } from '~/lib/sms/catalog'
import { CAP_META, CATEGORY_META } from '~/lib/sms/site'
import type { Capability, CatalogFilters, LinkStatusFile, Platform } from '~/lib/types/sms'

const props = defineProps<{
  platforms: Platform[]
  total: number
  stats: {
    total: number
    foreign: number
    domestic: number
    free: number
    discontinued: number
    warning: number
  }
  linkStatus: LinkStatusFile | null
  priceCheckedAt: string
  refreshing: boolean
  favoriteCount: number
}>()

const emit = defineEmits<{
  refresh: []
}>()

const category = defineModel<CatalogFilters['category']>('category', { required: true })
const query = defineModel<string>('query', { required: true })
const caps = defineModel<Capability[]>('caps', { required: true })
const hideDiscontinued = defineModel<boolean>('hideDiscontinued', { required: true })
const sort = defineModel<CatalogFilters['sort']>('sort', { required: true })
const price = defineModel<CatalogFilters['price']>('price', { required: true })
const linkOk = defineModel<boolean>('linkOk', { required: true })
const promoOnly = defineModel<boolean>('promoOnly', { required: true })
const favoritesOnly = defineModel<boolean>('favoritesOnly', { required: true })

const PAGE_SIZE = 36

const visibleCount = ref(PAGE_SIZE)
const searchInput = ref<HTMLInputElement | null>(null)

watch(
  [category, query, caps, hideDiscontinued, sort, price, linkOk, promoOnly, favoritesOnly],
  () => {
    visibleCount.value = PAGE_SIZE
  },
  { deep: true },
)

const visiblePlatforms = computed(() => props.platforms.slice(0, visibleCount.value))
const remaining = computed(() => Math.max(0, props.platforms.length - visibleCount.value))
const terms = computed(() => searchTerms(query.value))

const hasActiveFilters = computed(
  () =>
    category.value !== 'all' ||
    query.value.trim() !== '' ||
    caps.value.length > 0 ||
    hideDiscontinued.value ||
    sort.value !== 'default' ||
    price.value !== 'all' ||
    linkOk.value ||
    promoOnly.value ||
    favoritesOnly.value,
)

const activeFilterCount = computed(() => {
  let count = 0
  if (category.value !== 'all') count++
  if (query.value.trim()) count++
  count += caps.value.length
  if (hideDiscontinued.value) count++
  if (sort.value !== 'default') count++
  if (price.value !== 'all') count++
  if (linkOk.value) count++
  if (promoOnly.value) count++
  if (favoritesOnly.value) count++
  return count
})

const categoryTabs = computed(() => [
  { key: 'all' as const, label: '全部', count: props.stats.total, icon: LayoutGrid },
  { key: 'foreign' as const, label: CATEGORY_META.foreign.label, count: props.stats.foreign, icon: Globe2 },
  { key: 'domestic' as const, label: CATEGORY_META.domestic.label, count: props.stats.domestic, icon: Flag },
  { key: 'free' as const, label: CATEGORY_META.free.label, count: props.stats.free, icon: Gift },
])

const capList: Capability[] = ['alipay', 'rent', 'api']

const capIcons = {
  alipay: Wallet,
  rent: CalendarClock,
  api: Code2,
}

function toggleCap(cap: Capability) {
  caps.value = caps.value.includes(cap) ? caps.value.filter((item) => item !== cap) : [...caps.value, cap]
}

function resetFilters() {
  category.value = 'all'
  query.value = ''
  caps.value = []
  hideDiscontinued.value = false
  sort.value = 'default'
  price.value = 'all'
  linkOk.value = false
  promoOnly.value = false
  favoritesOnly.value = false
}

function loadMore() {
  visibleCount.value += PAGE_SIZE
}

function onKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  const typing =
    target &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable)
  const isSlash = event.key === '/' && !typing
  if (isSlash) {
    event.preventDefault()
    searchInput.value?.focus()
    searchInput.value?.select()
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>
