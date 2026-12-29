<script setup lang="ts">
import { getValueStat } from '~/lib/portal/stats'
import type { CardHighlight, CardItem } from '~/lib/types/cards'

const props = defineProps<{ card: CardItem }>()

const data = useCardsData()
const category = computed(() => data.categories[props.card.category])
const { isFavorite, toggle: toggleFavorite } = useFavorites()
const { has: isComparing, toggle: toggleCompare, isFull: compareFull } = useCompare('cards')
const favorite = computed(() => isFavorite('cards', props.card.id))
const comparing = computed(() => isComparing(props.card.id))
const valueStat = computed(() => getValueStat('cards', props.card.id))

const ICONS: Record<string, string> = {
  hk: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/><path d="M6.5 15h4"/>',
  virtual: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M11 18.5h2"/>',
  sg: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/>',
  cn: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/><path d="M6.5 14.5h3"/>',
  u: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H18a2 2 0 0 1 2 2v1"/><rect x="3" y="7.5" width="18" height="11.5" rx="2.5"/><path d="M16 13.5h.01"/>',
}

const icon = computed(() => ICONS[props.card.category] ?? ICONS.hk ?? '')

const highlights = computed<CardHighlight[]>(() =>
  props.card.highlights.map((item) => (typeof item === 'string' ? { text: item } : item)),
)

const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined

async function copyCode() {
  const code = props.card.inviteCode?.trim()
  if (!code) return
  let ok = false
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(code)
      ok = true
    }
  } catch {
    ok = false
  }
  if (!ok) {
    try {
      const textarea = document.createElement('textarea')
      textarea.value = code
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      ok = document.execCommand('copy')
      document.body.removeChild(textarea)
    } catch {
      ok = false
    }
  }
  copied.value = ok
  if (ok) {
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 1600)
  }
}

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
})
</script>

<template>
  <article class="card">
    <div class="card-top">
      <div class="card-heading">
        <span class="card-icon" :class="`tone-${card.category}`" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            v-html="icon"
          />
        </span>
        <div>
          <h3 class="card-name">{{ card.name }}</h3>
          <p class="card-tag">{{ card.tagline }}</p>
        </div>
      </div>
      <div class="card-side">
        <span class="badge" :class="`badge-${card.category}`">{{ category.short }}</span>
        <ValueBadge :stat="valueStat" />
        <div class="card-tools">
          <button
            type="button"
            class="card-tool"
            :class="{ 'active-compare': comparing }"
            :aria-pressed="comparing"
            :aria-label="comparing ? `移出对比 ${card.name}` : `加入对比 ${card.name}`"
            :title="comparing ? '移出对比' : compareFull ? '最多对比 4 项' : '加入对比'"
            @click="toggleCompare(card.id)"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="7" height="16" rx="2" />
              <rect x="14" y="4" width="7" height="16" rx="2" />
            </svg>
          </button>
          <button
            type="button"
            class="card-tool"
            :class="{ 'active-fav': favorite }"
            :aria-pressed="favorite"
            :aria-label="favorite ? `取消收藏 ${card.name}` : `收藏 ${card.name}`"
            :title="favorite ? '取消收藏' : '收藏'"
            @click="toggleFavorite('cards', card.id)"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <div v-if="card.inviteCode" class="invite-box">
      <div class="invite-info">
        <span class="invite-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M20 12v9H4v-9" />
            <path d="M2 7h20v5H2z" />
            <path d="M12 22V7" />
            <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7Z" />
            <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7Z" />
          </svg>
          邀请码
        </span>
        <span class="invite-note">注册 / 开户时填写，奖励规则以官方为准</span>
      </div>
      <div class="invite-row">
        <code class="code-value">{{ card.inviteCode }}</code>
        <button type="button" class="copy-btn" @click="copyCode">
          {{ copied ? '已复制' : '复制' }}
        </button>
      </div>
    </div>

    <ul class="highlights">
      <li v-for="(h, i) in highlights" :key="i">
        <a
          v-if="h.url"
          class="highlight-link"
          :href="h.url"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span class="highlight-dot" aria-hidden="true"></span>
          <span class="highlight-text">{{ h.text }}</span>
          <svg class="highlight-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </a>
        <span v-else class="highlight">
          <span class="highlight-dot" aria-hidden="true"></span>
          <span class="highlight-text">{{ h.text }}</span>
        </span>
      </li>
    </ul>

    <p class="note">{{ card.note }}</p>

    <div class="card-foot">
      <span class="foot-cat">{{ category.label }}</span>
      <div class="foot-right">
        <FeedbackLink site="cards" :name="card.name" :url="card.url" />
        <a class="src" :href="card.url" target="_blank" rel="noopener noreferrer">
          官网 / 来源
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </a>
      </div>
    </div>
  </article>
</template>

<style scoped>
.card-side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  flex: none;
}

.card-tools {
  display: flex;
  align-items: center;
  gap: 4px;
}

.card-tool {
  display: inline-grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: none;
  border: 0;
  border-radius: 999px;
  background: var(--bg-3);
  color: var(--dim);
  cursor: pointer;
  transition:
    color 0.15s ease,
    background 0.15s ease,
    transform 0.15s ease;
}

.card-tool:hover {
  color: var(--text);
  background: color-mix(in srgb, var(--text) 10%, transparent);
}

.card-tool:active {
  transform: scale(0.92);
}

.card-tool svg {
  width: 14px;
  height: 14px;
}

.card-tool.active-fav {
  color: var(--amber);
  background: var(--amber-soft);
}

.card-tool.active-fav svg {
  fill: currentColor;
}

.card-tool.active-compare {
  color: var(--accent-2);
  background: var(--accent-soft);
}

.foot-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
