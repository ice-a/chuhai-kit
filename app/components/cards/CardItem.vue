<script setup lang="ts">
import type { CardHighlight, CardItem } from '~/lib/types/cards'

const props = defineProps<{ card: CardItem }>()

const data = useCardsData()
const category = computed(() => data.categories[props.card.category])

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
      <span class="badge" :class="`badge-${card.category}`">{{ category.short }}</span>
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
      <a class="src" :href="card.url" target="_blank" rel="noopener noreferrer">
        官网 / 来源
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M7 17 17 7M8 7h9v9" />
        </svg>
      </a>
    </div>
  </article>
</template>
