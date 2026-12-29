<script setup lang="ts">
import {
  DISK_OPTIONS,
  PRICE_OPTIONS,
  RAM_OPTIONS,
  TRAFFIC_OPTIONS,
} from '~/lib/vps/deals'
import type {
  CapKey,
  CategoryKey,
  DiskRange,
  PriceRange,
  RamRange,
  TrafficRange,
} from '~/lib/types/vps'

const q = defineModel<string>('q', { default: '' })
const cat = defineModel<'all' | CategoryKey>('cat', { default: 'all' })
const caps = defineModel<CapKey[]>('caps', { default: () => [] })
const price = defineModel<PriceRange>('price', { default: 'all' })
const ram = defineModel<RamRange>('ram', { default: 'all' })
const disk = defineModel<DiskRange>('disk', { default: 'all' })
const traffic = defineModel<TrafficRange>('traffic', { default: 'all' })
const linkOk = defineModel<boolean>('linkOk', { default: false })
const promoOnly = defineModel<boolean>('promoOnly', { default: false })
const favoritesOnly = defineModel<boolean>('favoritesOnly', { default: false })
const sort = defineModel<'default' | 'price' | 'value'>('sort', { default: 'default' })

defineProps<{ total: number; favoriteCount: number }>()

const data = useVpsDeals()

function toggleCap(c: CapKey) {
  caps.value = caps.value.includes(c) ? caps.value.filter((x) => x !== c) : [...caps.value, c]
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
    e.preventDefault()
    document.getElementById('deal-search')?.focus()
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="bar">
    <div class="bar-in">
      <label class="search-wrap">
        <span class="sr-only">搜索商家</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id="deal-search"
          v-model="q"
          type="search"
          autocomplete="off"
          spellcheck="false"
          placeholder="搜索：商家 / 香港 / CN2 / 支付宝 / 免费…（按 / 聚焦）"
        />
      </label>

      <div class="seg" role="group" aria-label="按分类筛选">
        <button class="seg-btn" :class="{ on: cat === 'all' }" type="button" @click="cat = 'all'">
          全部
        </button>
        <button
          v-for="(c, k) in data.categories"
          :key="k"
          class="seg-btn"
          :class="{ on: cat === k }"
          type="button"
          @click="cat = k"
        >
          {{ c.label }}
        </button>
      </div>

      <div class="chips" role="group" aria-label="按能力筛选">
        <button
          v-for="(label, k) in data.caps"
          :key="k"
          class="chip"
          :class="{ on: caps.includes(k) }"
          type="button"
          :aria-pressed="caps.includes(k)"
          @click="toggleCap(k)"
        >
          {{ label }}
        </button>
      </div>

      <span class="count">{{ total }} 家</span>

      <div class="bar-extra">
        <label class="extra-select">
          <span class="sr-only">排序方式</span>
          <select v-model="sort">
            <option value="default">默认排序</option>
            <option value="price">价格低 → 高</option>
            <option value="value">性价比优先</option>
          </select>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </label>
        <label class="extra-select">
          <span class="sr-only">价格区间</span>
          <select v-model="price">
            <option v-for="opt in PRICE_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </label>
        <label class="extra-select">
          <span class="sr-only">内存</span>
          <select v-model="ram">
            <option v-for="opt in RAM_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </label>
        <label class="extra-select">
          <span class="sr-only">硬盘</span>
          <select v-model="disk">
            <option v-for="opt in DISK_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </label>
        <label class="extra-select">
          <span class="sr-only">流量</span>
          <select v-model="traffic">
            <option v-for="opt in TRAFFIC_OPTIONS" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </label>
        <button
          type="button"
          class="extra-toggle"
          :class="{ on: linkOk }"
          :aria-pressed="linkOk"
          @click="linkOk = !linkOk"
        >
          仅看链接正常
        </button>
        <button
          type="button"
          class="extra-toggle"
          :class="{ on: promoOnly }"
          :aria-pressed="promoOnly"
          @click="promoOnly = !promoOnly"
        >
          仅看带推广码
        </button>
        <button
          type="button"
          class="extra-toggle"
          :class="{ on: favoritesOnly }"
          :aria-pressed="favoritesOnly"
          @click="favoritesOnly = !favoritesOnly"
        >
          只看收藏
          <span class="extra-count">{{ favoriteCount }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bar-extra {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1 0 100%;
  flex-wrap: wrap;
  padding-top: 2px;
}

.extra-select {
  position: relative;
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding: 0 8px 0 10px;
  border-radius: 999px;
  background: var(--bg-3);
  color: var(--dim);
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
  color: var(--dim);
}

.extra-select svg {
  position: absolute;
  right: 6px;
  top: 50%;
  width: 12px;
  height: 12px;
  transform: translateY(-50%);
  color: var(--faint);
  pointer-events: none;
}

.extra-toggle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  border: 0;
  background: var(--bg-3);
  color: var(--dim);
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

.extra-toggle.on {
  background: var(--accent-soft);
  color: var(--accent-2);
  font-weight: 600;
}

.extra-count {
  padding: 0 5px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--text) 8%, transparent);
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
}
</style>
