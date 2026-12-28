<script setup lang="ts">
import type { CapKey, CategoryKey } from '~/lib/types/vps'

const q = defineModel<string>('q', { default: '' })
const cat = defineModel<'all' | CategoryKey>('cat', { default: 'all' })
const caps = defineModel<CapKey[]>('caps', { default: () => [] })

defineProps<{ total: number }>()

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
    </div>
  </div>
</template>
