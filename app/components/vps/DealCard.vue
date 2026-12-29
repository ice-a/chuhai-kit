<script setup lang="ts">
import { LINK_STATE_META } from '~/lib/vps/deals'
import { getPriceStat, getValueStat } from '~/lib/portal/stats'
import { formatDateTime, priceParts } from '~/lib/vps/format'
import { hasActiveReferral, normalizePlanItem, resolveItemUrl, resolveReferralUrl } from '~/lib/vps/referral'
import type { Deal } from '~/lib/types/vps'

const props = defineProps<{ deal: Deal }>()

const data = useVpsDeals()
const linkStatus = useVpsLinkStatus()
const referrals = useVpsReferrals()
const { isFavorite, toggle: toggleFavorite } = useFavorites()
const { has: isComparing, toggle: toggleCompare, isFull: compareFull } = useCompare('vps')
const favorite = computed(() => isFavorite('vps', props.deal.name))
const comparing = computed(() => isComparing(props.deal.name))
const priceStat = computed(() => getPriceStat('vps', props.deal.name))
const valueStat = computed(() => getValueStat('vps', props.deal.name))

const category = computed(() => data.categories[props.deal.category])

const plans = computed(() =>
  props.deal.plans.map((raw) => {
    const item = normalizePlanItem(raw)
    const p = item.text
    const i = p.indexOf('：')
    return {
      label: i >= 0 ? p.slice(0, i) : null,
      parts: priceParts(i >= 0 ? p.slice(i + 1) : p),
      url: item.url,
    }
  }),
)

const linkInfo = computed(() => {
  const result = linkStatus.results[props.deal.name]
  if (!result) return { label: '待核查', tone: 'muted' as const, title: '尚未核查链接状态' }
  const meta = LINK_STATE_META[result.state]
  const parts = [meta.label]
  if (result.status) parts.push(`HTTP ${result.status}`)
  if (result.error) parts.push(result.error)
  parts.push(`核查于 ${formatDateTime(result.checkedAt)}`)
  return { ...meta, title: parts.join(' · ') }
})

const referral = computed(() => referrals[props.deal.name])
const activeReferral = computed(() => (hasActiveReferral(referral.value) ? referral.value : null))
const referralLabel = computed(() => activeReferral.value?.label?.trim() || '专属优惠')
const referralUrl = computed(() => resolveReferralUrl(activeReferral.value, props.deal.url))
const hasReferralLink = computed(() => {
  const r = activeReferral.value
  if (!r) return false
  const url = typeof r.url === 'string' ? r.url.trim() : ''
  const code = typeof r.code === 'string' ? r.code.trim() : ''
  const param = typeof r.codeParam === 'string' ? r.codeParam.trim() : ''
  return Boolean(url || (code && param))
})

function planUrl(item: { url?: string }): string {
  return resolveItemUrl(referral.value, item.url ?? props.deal.productUrl, props.deal.url)
}

function planTitle(item: { url?: string }): string {
  const product = Boolean(item.url || props.deal.productUrl)
  if (product) return activeReferral.value ? '打开商品页查看该套餐（含专属优惠）' : '打开商品页查看该套餐'
  return activeReferral.value ? '打开官网查看该套餐（含专属优惠）' : '打开官网查看该套餐'
}

const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined

async function copyCode() {
  const code = activeReferral.value?.code?.trim()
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
  <article class="card" :class="{ 'card-dead': deal.status === 'dead' }">
    <div class="card-top">
      <div class="card-heading">
        <h3 class="card-name">{{ deal.name }}</h3>
        <p class="card-tag">{{ deal.tagline }}</p>
      </div>
      <div class="card-badges">
        <span v-if="deal.status" class="badge" :class="`badge-${deal.status}`">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 3 2.5 20h19L12 3Z" />
            <path d="M12 9v5M12 17h.01" />
          </svg>
          {{ deal.statusLabel }}
        </span>
        <span v-if="activeReferral" class="badge badge-promo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M20 12v9H4v-9" />
            <path d="M2 7h20v5H2z" />
            <path d="M12 22V7" />
            <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7Z" />
            <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7Z" />
          </svg>
          {{ referralLabel }}
        </span>
        <span class="badge" :class="`badge-${deal.category}`">
          {{ category.short }}
        </span>
        <PriceBadge :stat="priceStat" />
        <ValueBadge :stat="valueStat" />
      </div>
    </div>

    <div v-if="deal.caps.length" class="caps">
      <span v-for="c in deal.caps" :key="c" class="cap">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m5 12 4.5 4.5L19 7" />
        </svg>
        {{ data.caps[c] }}
      </span>
    </div>

    <ul class="plans">
      <li v-for="(p, i) in plans" :key="i">
        <a
          class="plan-link"
          :href="planUrl(p)"
          target="_blank"
          rel="noopener noreferrer"
          :title="planTitle(p)"
        >
          <span v-if="p.label" class="plan-label">{{ p.label }}</span>
          <span class="plan-body">
            <template v-for="(seg, j) in p.parts" :key="j">
              <b v-if="seg.price" class="price">{{ seg.text }}</b>
              <template v-else>{{ seg.text }}</template>
            </template>
          </span>
          <span class="plan-arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
          </span>
        </a>
      </li>
    </ul>

    <p class="note">{{ deal.notes }}</p>

    <div v-if="activeReferral" class="referral-box">
      <div class="referral-info">
        <span class="referral-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M20 12v9H4v-9" />
            <path d="M2 7h20v5H2z" />
            <path d="M12 22V7" />
            <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7Z" />
            <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7Z" />
          </svg>
          {{ referralLabel }}
        </span>
        <span v-if="activeReferral.note" class="referral-note">{{ activeReferral.note }}</span>
      </div>
      <div v-if="activeReferral.code" class="referral-code-row">
        <span class="code-label">推广码</span>
        <code class="code-value">{{ activeReferral.code }}</code>
        <button type="button" class="copy-btn" @click="copyCode">
          {{ copied ? '已复制' : '复制' }}
        </button>
      </div>
      <a
        v-if="hasReferralLink"
        class="referral-cta"
        :href="referralUrl"
        target="_blank"
        rel="noopener noreferrer sponsored"
      >
        使用推广链接
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M7 17 17 7M8 7h9v9" />
        </svg>
      </a>
    </div>

    <div class="card-foot">
      <span class="link-status" :class="`tone-${linkInfo.tone}`" :title="linkInfo.title">
        <span class="status-dot" aria-hidden="true"></span>
        {{ linkInfo.label }}
      </span>
      <div class="foot-right">
        <button
          type="button"
          class="card-tool"
          :class="{ 'active-compare': comparing }"
          :aria-pressed="comparing"
          :aria-label="comparing ? `移出对比 ${deal.name}` : `加入对比 ${deal.name}`"
          :title="comparing ? '移出对比' : compareFull ? '最多对比 4 项' : '加入对比'"
          @click="toggleCompare(deal.name)"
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
          :aria-label="favorite ? `取消收藏 ${deal.name}` : `收藏 ${deal.name}`"
          :title="favorite ? '取消收藏' : '收藏'"
          @click="toggleFavorite('vps', deal.name)"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" />
          </svg>
        </button>
        <FeedbackLink site="vps" :name="deal.name" :url="deal.url" />
        <a class="src" :href="deal.url" target="_blank" rel="noopener">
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
.foot-right {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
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
</style>
