<script setup lang="ts">
import type { CardCategory } from '~/lib/types/cards'

const q = defineModel<string>('q', { default: '' })
const cat = defineModel<'all' | CardCategory>('cat', { default: 'all' })

defineProps<{ total: number }>()

const data = useCardsData()

function onKeydown(e: KeyboardEvent) {
  if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
    e.preventDefault()
    document.getElementById('card-search')?.focus()
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="bar">
    <div class="bar-in">
      <label class="search-wrap">
        <span class="sr-only">搜索卡片</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id="card-search"
          v-model="q"
          type="search"
          autocomplete="off"
          spellcheck="false"
          placeholder="搜索：银行 / 邀请码 / 0 年费 / 护照…（按 / 聚焦）"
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
          {{ c.short }}
        </button>
      </div>

      <span class="count">{{ total }} 张</span>
    </div>
  </div>
</template>
