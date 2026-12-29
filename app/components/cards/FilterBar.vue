<script setup lang="ts">
import type { CardCategory } from '~/lib/types/cards'

const q = defineModel<string>('q', { default: '' })
const cat = defineModel<'all' | CardCategory>('cat', { default: 'all' })
const inviteOnly = defineModel<boolean>('inviteOnly', { default: false })
const physicalOnly = defineModel<boolean>('physicalOnly', { default: false })
const noTravel = defineModel<boolean>('noTravel', { default: false })
const favoritesOnly = defineModel<boolean>('favoritesOnly', { default: false })

defineProps<{ total: number; favoriteCount: number }>()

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

      <div class="bar-extra">
        <button
          type="button"
          class="extra-toggle"
          :class="{ on: inviteOnly }"
          :aria-pressed="inviteOnly"
          @click="inviteOnly = !inviteOnly"
        >
          仅看有邀请码
        </button>
        <button
          type="button"
          class="extra-toggle"
          :class="{ on: physicalOnly }"
          :aria-pressed="physicalOnly"
          @click="physicalOnly = !physicalOnly"
        >
          仅看有实体卡
        </button>
        <button
          type="button"
          class="extra-toggle"
          :class="{ on: noTravel }"
          :aria-pressed="noTravel"
          @click="noTravel = !noTravel"
        >
          仅看无需赴港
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
