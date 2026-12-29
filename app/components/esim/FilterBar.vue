<script setup lang="ts">
import {
  ALL_CAPABILITIES,
  ALL_CATEGORIES,
  CAPABILITY_META,
  CATEGORY_META,
  DAYS_OPTIONS,
  PRICE_OPTIONS,
  REGION_OPTIONS,
  SORT_OPTIONS,
} from '~/lib/esim/catalog'
import type {
  Capability,
  Category,
  DaysRange,
  PriceRange,
  RegionKey,
  SortKey,
} from '~/lib/types/esim'

const props = defineProps<{
  q: string
  category: Category | 'all'
  caps: Capability[]
  favoritesOnly: boolean
  sort: SortKey
  price: PriceRange
  region: RegionKey
  days: DaysRange
  linkOk: boolean
  promoOnly: boolean
  counts: Record<Category | 'all', number>
  favoriteCount: number
}>()

const emit = defineEmits<{
  'update:q': [value: string]
  'update:category': [value: Category | 'all']
  'update:caps': [value: Capability[]]
  'update:favoritesOnly': [value: boolean]
  'update:sort': [value: SortKey]
  'update:price': [value: PriceRange]
  'update:region': [value: RegionKey]
  'update:days': [value: DaysRange]
  'update:linkOk': [value: boolean]
  'update:promoOnly': [value: boolean]
}>()

const searchInput = ref<HTMLInputElement | null>(null)

function clearSearch() {
  emit('update:q', '')
  searchInput.value?.focus()
}

function toggleCap(cap: Capability) {
  const next = props.caps.includes(cap)
    ? props.caps.filter((item) => item !== cap)
    : [...props.caps, cap]
  emit(
    'update:caps',
    ALL_CAPABILITIES.filter((item) => next.includes(item)),
  )
}

function onKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  const isTyping =
    target &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable)

  if (event.key === '/' && !isTyping && !event.metaKey && !event.ctrlKey && !event.altKey) {
    event.preventDefault()
    searchInput.value?.focus()
    searchInput.value?.select()
    return
  }

  if (event.key === 'Escape' && document.activeElement === searchInput.value) {
    if (props.q) {
      emit('update:q', '')
    } else {
      searchInput.value?.blur()
    }
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="filter-bar">
    <div class="filter-inner">
      <div class="filter-row filter-row-top">
        <label class="search-box">
          <EsimAppIcon name="search" class="search-icon" />
          <span class="sr-only">搜索服务商</span>
          <input
            ref="searchInput"
            :value="props.q"
            type="search"
            autocomplete="off"
            spellcheck="false"
            placeholder="搜索：品牌 / 国家 / 保号 / WhatsApp…"
            @input="emit('update:q', ($event.target as HTMLInputElement).value)"
          />
          <button
            v-if="props.q"
            type="button"
            class="search-clear"
            aria-label="清空搜索"
            @click="clearSearch"
          >
            <EsimAppIcon name="x" />
          </button>
          <kbd v-else class="search-kbd" title="按 / 快速搜索">/</kbd>
        </label>

        <div class="filter-tools">
          <label class="sort-select">
            <EsimAppIcon name="sort" />
            <span class="sr-only">排序方式</span>
            <select
              :value="props.sort"
              @change="emit('update:sort', ($event.target as HTMLSelectElement).value as SortKey)"
            >
              <option v-for="opt in SORT_OPTIONS" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
            <EsimAppIcon name="chevron-down" class="select-chevron" />
          </label>

          <button
            type="button"
            class="fav-toggle"
            :class="{ active: props.favoritesOnly }"
            :aria-pressed="props.favoritesOnly"
            @click="emit('update:favoritesOnly', !props.favoritesOnly)"
          >
            <EsimAppIcon name="star" />
            <span>只看收藏</span>
            <span class="fav-count">{{ props.favoriteCount }}</span>
          </button>
        </div>
      </div>

      <div class="filter-row filter-row-bottom">
        <div class="category-tabs" role="group" aria-label="按分类筛选">
          <button
            v-for="cat in ALL_CATEGORIES"
            :key="cat"
            type="button"
            class="cat-tab"
            :class="[`tab-${cat}`, { active: props.category === cat }]"
            :aria-pressed="props.category === cat"
            @click="emit('update:category', cat)"
          >
            <EsimAppIcon :name="CATEGORY_META[cat].icon" />
            <span>{{ CATEGORY_META[cat].label }}</span>
            <span class="tab-count">{{ props.counts[cat] }}</span>
          </button>
        </div>

        <div class="cap-filters" role="group" aria-label="按能力筛选">
          <span class="cap-label">
            <EsimAppIcon name="filter" />
            能力
          </span>
          <button
            v-for="cap in ALL_CAPABILITIES"
            :key="cap"
            type="button"
            class="cap-chip"
            :class="{ active: props.caps.includes(cap) }"
            :aria-pressed="props.caps.includes(cap)"
            @click="toggleCap(cap)"
          >
            <EsimAppIcon :name="CAPABILITY_META[cap].icon" />
            <span>{{ CAPABILITY_META[cap].label }}</span>
          </button>
        </div>
      </div>

      <div class="filter-row filter-row-extra">
        <span class="extra-label">
          <EsimAppIcon name="filter" />
          更多
        </span>
        <label class="extra-select">
          <span class="sr-only">价格区间</span>
          <select
            :value="props.price"
            @change="emit('update:price', ($event.target as HTMLSelectElement).value as PriceRange)"
          >
            <option v-for="opt in PRICE_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
          <EsimAppIcon name="chevron-down" class="select-chevron" />
        </label>
        <label class="extra-select">
          <span class="sr-only">覆盖地区</span>
          <select
            :value="props.region"
            @change="emit('update:region', ($event.target as HTMLSelectElement).value as RegionKey)"
          >
            <option v-for="opt in REGION_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
          <EsimAppIcon name="chevron-down" class="select-chevron" />
        </label>
        <label class="extra-select">
          <span class="sr-only">套餐天数</span>
          <select
            :value="props.days"
            @change="emit('update:days', ($event.target as HTMLSelectElement).value as DaysRange)"
          >
            <option v-for="opt in DAYS_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
          <EsimAppIcon name="chevron-down" class="select-chevron" />
        </label>
        <button
          type="button"
          class="extra-toggle"
          :class="{ active: props.linkOk }"
          :aria-pressed="props.linkOk"
          @click="emit('update:linkOk', !props.linkOk)"
        >
          仅看链接正常
        </button>
        <button
          type="button"
          class="extra-toggle"
          :class="{ active: props.promoOnly }"
          :aria-pressed="props.promoOnly"
          @click="emit('update:promoOnly', !props.promoOnly)"
        >
          仅看带推广码
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.filter-bar {
  position: sticky;
  top: 76px;
  z-index: 50;
  padding: 0 clamp(12px, 3vw, 24px) 10px;
  background: transparent;
  pointer-events: none;
}

.filter-inner {
  max-width: var(--max-w);
  margin: auto;
  padding: 8px 10px;
  border-radius: 20px;
  background: var(--material);
  backdrop-filter: saturate(180%) blur(24px);
  -webkit-backdrop-filter: saturate(180%) blur(24px);
  border: 0.5px solid var(--glass-border);
  box-shadow: var(--glass-shadow), var(--glass-highlight);
  pointer-events: auto;
}

.filter-row-top {
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  height: 38px;
  padding: 0 12px;
  gap: 8px;
  border-radius: 999px;
  border: 0;
  background: var(--bg-soft);
  transition:
    box-shadow 0.18s ease,
    background 0.18s ease;
}

.search-box:focus-within {
  background: var(--bg-elevated);
  box-shadow:
    0 0 0 2px var(--accent),
    var(--shadow-sm);
}

.search-icon {
  color: var(--text-3);
  font-size: 16px;
}

.search-box input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 14.5px;
}

.search-box input::placeholder {
  color: var(--text-3);
}

.search-box input::-webkit-search-cancel-button {
  display: none;
}

.search-kbd {
  flex: none;
  padding: 1px 7px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--text) 8%, transparent);
  color: var(--text-3);
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 1.5;
}

.search-clear {
  display: inline-grid;
  place-items: center;
  width: 24px;
  height: 24px;
  flex: none;
  border-radius: 999px;
  background: color-mix(in srgb, var(--text) 10%, transparent);
  color: var(--text-2);
  font-size: 12px;
  transition:
    color 0.15s ease,
    background 0.15s ease;
}

.search-clear:hover {
  color: var(--text);
}

.filter-tools {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}

.sort-select {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 38px;
  padding: 0 10px 0 12px;
  border-radius: 999px;
  border: 0;
  background: var(--bg-soft);
  color: var(--text-2);
  font-size: 13px;
  transition: background 0.18s ease;
}

.sort-select:hover {
  background: color-mix(in srgb, var(--text) 10%, transparent);
}

.sort-select > .app-icon:first-child {
  font-size: 15px;
  color: var(--text-3);
}

.sort-select select {
  appearance: none;
  -webkit-appearance: none;
  border: 0;
  outline: 0;
  background: transparent;
  padding: 0 18px 0 0;
  cursor: pointer;
  font-size: 13px;
  color: var(--text-2);
}

.select-chevron {
  position: absolute;
  right: 8px;
  font-size: 13px;
  color: var(--text-3);
  pointer-events: none;
}

.fav-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 38px;
  padding: 0 12px;
  border-radius: 999px;
  border: 0;
  background: var(--bg-soft);
  color: var(--text-2);
  font-size: 13px;
  white-space: nowrap;
  transition:
    color 0.18s ease,
    background 0.18s ease;
}

.fav-toggle:hover {
  color: var(--text);
  background: color-mix(in srgb, var(--text) 10%, transparent);
}

.fav-toggle.active {
  color: var(--amber);
  background: var(--amber-soft);
}

.fav-toggle.active > .app-icon {
  fill: currentColor;
}

.fav-count {
  display: inline-grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--text) 8%, transparent);
  color: var(--text-3);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.fav-toggle.active .fav-count {
  background: color-mix(in srgb, var(--amber) 18%, transparent);
  color: var(--amber);
}

.filter-row-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 8px;
  flex-wrap: wrap;
}

.category-tabs {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: var(--bg-soft);
  overflow-x: auto;
  scrollbar-width: none;
}

.category-tabs::-webkit-scrollbar {
  display: none;
}

.cat-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  color: var(--text-2);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  transition:
    color 0.16s ease,
    background 0.16s ease,
    box-shadow 0.16s ease;
}

.cat-tab:hover {
  color: var(--text);
}

.cat-tab.active {
  background: var(--seg-active);
  color: var(--text);
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
}

.cat-tab > .app-icon {
  font-size: 14px;
}

.tab-all > .app-icon {
  color: var(--accent-text);
}
.tab-data > .app-icon {
  color: var(--sky);
}
.tab-real > .app-icon {
  color: var(--teal);
}
.tab-virtual > .app-icon {
  color: var(--violet);
}

.tab-count {
  padding: 1px 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--text) 7%, transparent);
  color: var(--text-3);
  font-size: 11px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.cat-tab.active .tab-count {
  background: color-mix(in srgb, var(--text) 8%, transparent);
}

.cap-filters {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.cap-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-right: 2px;
  color: var(--text-3);
  font-size: 12px;
}

.cap-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  border: 0;
  background: var(--bg-soft);
  color: var(--text-2);
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  transition:
    color 0.16s ease,
    background 0.16s ease;
}

.cap-chip:hover {
  color: var(--text);
}

.cap-chip.active {
  background: var(--accent-soft);
  color: var(--accent-text);
  font-weight: 600;
}

.filter-row-extra {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.extra-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-right: 2px;
  color: var(--text-3);
  font-size: 12px;
}

.extra-select {
  position: relative;
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding: 0 8px 0 10px;
  border-radius: 999px;
  background: var(--bg-soft);
  color: var(--text-2);
  font-size: 12.5px;
  transition: background 0.16s ease;
}

.extra-select:hover {
  background: color-mix(in srgb, var(--text) 10%, transparent);
}

.extra-select select {
  appearance: none;
  -webkit-appearance: none;
  border: 0;
  outline: 0;
  background: transparent;
  padding: 0 16px 0 0;
  cursor: pointer;
  font-size: 12.5px;
  color: var(--text-2);
}

.extra-select .select-chevron {
  right: 6px;
  font-size: 12px;
}

.extra-toggle {
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  border: 0;
  background: var(--bg-soft);
  color: var(--text-2);
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  transition:
    color 0.16s ease,
    background 0.16s ease;
}

.extra-toggle:hover {
  color: var(--text);
}

.extra-toggle.active {
  background: var(--accent-soft);
  color: var(--accent-text);
  font-weight: 600;
}

@media (max-width: 1023px) {
  .filter-bar {
    position: static;
    padding: 0 clamp(16px, 3vw, 28px) 10px;
  }
}

@media (max-width: 820px) {
  .filter-row-top {
    flex-wrap: wrap;
  }
  .search-box {
    flex-basis: 100%;
  }
  .filter-tools {
    width: 100%;
    flex-wrap: wrap;
  }
  .sort-select {
    flex: 1 1 140px;
    min-width: 0;
  }
  .sort-select select {
    width: 100%;
    min-width: 0;
  }
  .fav-toggle {
    flex: none;
  }
  .filter-row-bottom {
    align-items: flex-start;
    flex-direction: column;
    gap: 10px;
  }
  .category-tabs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
    border-radius: 16px;
  }
  .cat-tab {
    justify-content: center;
  }
}
</style>
