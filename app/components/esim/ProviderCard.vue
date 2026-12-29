<script setup lang="ts">
import {
  ALL_CAPABILITIES,
  CAPABILITY_META,
  CATEGORY_META,
  LINK_STATUS_META,
  formatDateTime,
  formatShortDate,
  hasActiveReferral,
  normalizePlanItem,
  providerInitial,
  resolveItemUrl,
  resolveReferralUrl,
  tokenizePlan,
} from '~/lib/esim/catalog'
import { getPriceStat, getValueStat } from '~/lib/portal/stats'
import type { LinkResult, Provider, Referral } from '~/lib/types/esim'

const props = defineProps<{
  provider: Provider
  link?: LinkResult
  referral?: Referral
  favorite: boolean
}>()

const emit = defineEmits<{
  'toggle-favorite': [id: string]
}>()

const categoryMeta = computed(() => CATEGORY_META[props.provider.category])
const initial = computed(() => providerInitial(props.provider.name))
const priceStat = computed(() => getPriceStat('esim', props.provider.id))
const valueStat = computed(() => getValueStat('esim', props.provider.id))
const { has: isComparing, toggle: toggleCompare, isFull: compareFull } = useCompare('esim')
const comparing = computed(() => isComparing(props.provider.id))

const statusInfo = computed(() => {
  const link = props.link
  if (!link) return { ...LINK_STATUS_META.unknown, title: '尚未核查' }
  if (link.status === 'ok' && link.titleChanged) {
    return {
      label: '页面有变化',
      tone: 'warn' as const,
      title: '页面标题与上次核查不同，建议人工复核价格与条款',
    }
  }
  const meta = LINK_STATUS_META[link.status]
  let title = ''
  if (link.status === 'ok') {
    title = `HTTP ${link.httpStatus} · 核查于 ${formatDateTime(link.checkedAt)}`
  } else if (link.status === 'blocked') {
    title = `HTTP ${link.httpStatus}：站点限制自动访问，不代表链接失效，点击仍可打开官网`
  } else {
    const broken = link.httpStatus === 404 || link.httpStatus === 410
    title = `${link.error || `HTTP ${link.httpStatus}`} · 核查于 ${formatDateTime(link.checkedAt)}`
    return {
      label: broken ? '链接可能失效' : '本次未连上',
      tone: broken ? ('bad' as const) : ('muted' as const),
      title: broken
        ? `HTTP ${link.httpStatus}：页面可能已失效，建议手动确认`
        : `${title}（可能为网络波动或站点限制，点击仍可打开官网）`,
    }
  }
  return { ...meta, title }
})

const checkedLabel = computed(() => formatShortDate(props.link?.checkedAt))
const planItems = computed(() => props.provider.plans.map(normalizePlanItem))
const planTokens = computed(() => planItems.value.map((plan) => tokenizePlan(plan.text)))

const activeReferral = computed(() => (hasActiveReferral(props.referral) ? props.referral : null))
const referralLabel = computed(() => activeReferral.value?.label?.trim() || '专属优惠')
const referralUrl = computed(() => resolveReferralUrl(activeReferral.value, props.provider.url))
const hasReferralLink = computed(() => {
  const r = activeReferral.value
  if (!r) return false
  const url = typeof r.url === 'string' ? r.url.trim() : ''
  const code = typeof r.code === 'string' ? r.code.trim() : ''
  const param = typeof r.codeParam === 'string' ? r.codeParam.trim() : ''
  return Boolean(url || (code && param))
})

function planUrl(item: { text: string; url?: string }): string {
  return resolveItemUrl(props.referral, item.url ?? props.provider.productUrl, props.provider.url)
}

function planTitle(item: { text: string; url?: string }): string {
  const product = Boolean(item.url || props.provider.productUrl)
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
  <article class="provider-card" :class="`cat-${props.provider.category}`">
    <header class="card-head">
      <div class="identity">
        <span class="avatar" aria-hidden="true">{{ initial }}</span>
        <div class="title-wrap">
          <h3 class="name">{{ props.provider.name }}</h3>
          <div class="badges">
            <span class="category-badge">
              <EsimAppIcon :name="categoryMeta.icon" />
              {{ categoryMeta.label }}
            </span>
            <span v-if="activeReferral" class="promo-badge">
              <EsimAppIcon name="gift" />
              {{ referralLabel }}
            </span>
            <PriceBadge :stat="priceStat" />
            <ValueBadge :stat="valueStat" />
          </div>
        </div>
      </div>
      <div class="card-actions">
        <button
          type="button"
          class="compare-btn"
          :class="{ active: comparing }"
          :aria-pressed="comparing"
          :aria-label="comparing ? `移出对比 ${props.provider.name}` : `加入对比 ${props.provider.name}`"
          :title="comparing ? '移出对比' : compareFull ? '最多对比 4 项' : '加入对比'"
          @click="toggleCompare(props.provider.id)"
        >
          <EsimAppIcon name="compare" />
        </button>
        <button
          type="button"
          class="fav-btn"
          :class="{ active: props.favorite }"
          :aria-pressed="props.favorite"
          :aria-label="props.favorite ? `取消收藏 ${props.provider.name}` : `收藏 ${props.provider.name}`"
          :title="props.favorite ? '取消收藏' : '收藏'"
          @click="emit('toggle-favorite', props.provider.id)"
        >
          <EsimAppIcon name="star" />
        </button>
      </div>
    </header>

    <p class="tagline">{{ props.provider.tagline }}</p>

    <div class="caps" aria-label="支持能力">
      <span
        v-for="cap in ALL_CAPABILITIES"
        :key="cap"
        class="cap-pill"
        :class="{ on: props.provider.capabilities.includes(cap) }"
      >
        <EsimAppIcon :name="CAPABILITY_META[cap].icon" />
        <span>{{ CAPABILITY_META[cap].label }}</span>
        <EsimAppIcon
          :name="props.provider.capabilities.includes(cap) ? 'check' : 'cross'"
          class="cap-mark"
        />
      </span>
    </div>

    <div class="plans-block">
      <div class="block-label">
        <EsimAppIcon name="tag" />
        <span>参考套餐</span>
        <span class="count">{{ planItems.length }}</span>
      </div>
      <ul class="plans">
        <li v-for="(plan, i) in planItems" :key="i">
          <span class="plan-dot" aria-hidden="true"></span>
          <a
            class="plan-text plan-link"
            :href="planUrl(plan)"
            target="_blank"
            rel="noopener noreferrer"
            :title="planTitle(plan)"
          >
            <template v-for="(token, j) in planTokens[i]" :key="j">
              <strong v-if="token.price" class="price">{{ token.text }}</strong>
              <template v-else>{{ token.text }}</template>
            </template>
            <EsimAppIcon name="arrow-up-right" class="plan-arrow" />
          </a>
        </li>
      </ul>
    </div>

    <div class="note">
      <EsimAppIcon name="info" class="note-icon" />
      <p>{{ props.provider.note }}</p>
    </div>

    <div v-if="activeReferral" class="referral-box">
      <div class="referral-info">
        <span class="referral-title">
          <EsimAppIcon name="gift" />
          {{ referralLabel }}
        </span>
        <span v-if="activeReferral.note" class="referral-note">{{ activeReferral.note }}</span>
      </div>
      <div v-if="activeReferral.code" class="referral-code-row">
        <span class="code-label">推广码</span>
        <code class="code-value">{{ activeReferral.code }}</code>
        <button type="button" class="copy-btn" @click="copyCode">
          <EsimAppIcon :name="copied ? 'check' : 'copy'" />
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
        <span>使用推广链接</span>
        <EsimAppIcon name="arrow-up-right" />
      </a>
    </div>

    <footer class="card-foot">
      <span class="link-status" :class="`tone-${statusInfo.tone}`" :title="statusInfo.title">
        <span class="status-dot" aria-hidden="true"></span>
        <span>{{ statusInfo.label }}</span>
        <span v-if="checkedLabel" class="checked-at">· {{ checkedLabel }}</span>
      </span>
      <div class="foot-right">
        <FeedbackLink site="esim" :name="props.provider.name" :url="props.provider.url" />
        <a
          class="source-link"
          :href="props.provider.url"
          target="_blank"
          rel="noopener noreferrer"
        >
          官网 / 来源
          <EsimAppIcon name="arrow-up-right" />
        </a>
      </div>
    </footer>
  </article>
</template>

<style scoped>
.provider-card {
  --cat: var(--accent);
  --cat-soft: var(--accent-soft);
  --cat-grad: #007aff;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  padding: 22px;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--border);
  background: var(--bg-elevated);
  box-shadow: var(--shadow-sm);
  transition:
    transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  animation: esim-fade-up 0.4s ease both;
}

.provider-card.cat-data {
  --cat: var(--sky);
  --cat-soft: var(--sky-soft);
  --cat-grad: #30b0c7;
}

.provider-card.cat-real {
  --cat: var(--teal);
  --cat-soft: var(--teal-soft);
  --cat-grad: #34c759;
}

.provider-card.cat-virtual {
  --cat: var(--violet);
  --cat-soft: var(--violet-soft);
  --cat-grad: #af52de;
}

.provider-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-md);
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.identity {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.avatar {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  flex: none;
  border-radius: 12px;
  background: linear-gradient(180deg, color-mix(in srgb, var(--cat-grad) 78%, #fff), var(--cat-grad));
  color: #fff;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.02em;
  box-shadow: 0 8px 16px -8px color-mix(in srgb, var(--cat-grad) 70%, transparent);
}

.title-wrap {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.name {
  font-size: 17.5px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.015em;
  overflow-wrap: anywhere;
}

.badges {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.category-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  align-self: flex-start;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--cat-soft);
  color: var(--cat);
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.5;
}

.category-badge .app-icon {
  font-size: 12px;
}

.promo-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  align-self: flex-start;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--amber-soft);
  color: var(--amber);
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.5;
}

.promo-badge .app-icon {
  font-size: 12px;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: none;
}

.fav-btn,
.compare-btn {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 999px;
  border: 0;
  color: var(--text-3);
  font-size: 16px;
  transition:
    color 0.16s ease,
    background 0.16s ease,
    transform 0.16s ease;
}

.fav-btn:hover {
  background: var(--bg-soft);
  color: var(--amber);
}

.compare-btn:hover {
  background: var(--bg-soft);
  color: var(--accent-text);
}

.fav-btn:active,
.compare-btn:active {
  transform: scale(0.92);
}

.fav-btn.active {
  color: var(--amber);
  background: var(--amber-soft);
}

.fav-btn.active .app-icon {
  fill: currentColor;
}

.compare-btn.active {
  color: var(--accent-text);
  background: var(--accent-soft);
}

.foot-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.tagline {
  color: var(--text-2);
  font-size: 13.5px;
  line-height: 1.6;
}

.caps {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.cap-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 0;
  background: var(--bg-soft);
  color: var(--text-3);
  font-size: 12px;
  line-height: 1.4;
}

.cap-pill.on {
  background: var(--accent-soft);
  color: var(--accent-text);
  font-weight: 600;
}

.cap-pill .app-icon {
  font-size: 13px;
}

.cap-pill .cap-mark {
  font-size: 10.5px;
  opacity: 0.75;
}

.plans-block {
  padding: 12px 14px;
  border-radius: var(--radius-md);
  border: 0;
  background: var(--bg-inset);
}

.block-label {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 8px;
  color: var(--text-3);
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.block-label .app-icon {
  font-size: 13px;
}

.block-label .count {
  margin-left: auto;
  padding: 0 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--text) 7%, transparent);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.plans {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.plans li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: var(--text-2);
  font-size: 13px;
  line-height: 1.55;
}

.plan-dot {
  width: 5px;
  height: 5px;
  margin-top: 7px;
  flex: none;
  border-radius: 50%;
  background: var(--cat);
  opacity: 0.85;
}

.plan-text {
  min-width: 0;
  overflow-wrap: anywhere;
}

.plan-link {
  color: inherit;
  text-decoration: none;
  border-radius: 4px;
  transition: color 0.16s ease;
}

.plan-link:hover {
  color: var(--accent-text);
}

.plan-link:hover .price {
  color: var(--accent-text);
}

.plan-arrow {
  margin-left: 4px;
  font-size: 11px;
  color: var(--text-3);
  opacity: 0.55;
  transition:
    opacity 0.16s ease,
    color 0.16s ease;
}

.plan-link:hover .plan-arrow,
.plan-link:focus-visible .plan-arrow {
  opacity: 1;
  color: var(--accent-text);
}

.price {
  color: var(--accent-text);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.note {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  color: var(--text-2);
  font-size: 12.5px;
  line-height: 1.6;
}

.note-icon {
  margin-top: 3px;
  color: var(--text-3);
  font-size: 14px;
}

.note p {
  min-width: 0;
  overflow-wrap: anywhere;
}

.referral-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  border-radius: var(--radius-md);
  border: 0;
  background: var(--amber-soft);
}

.referral-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.referral-title {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--amber);
  font-size: 12px;
  font-weight: 600;
}

.referral-title .app-icon {
  font-size: 13px;
}

.referral-note {
  color: var(--text-2);
  font-size: 12px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.referral-code-row {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}

.code-label {
  color: var(--text-3);
  font-size: 11.5px;
}

.code-value {
  padding: 3px 8px;
  border-radius: 7px;
  border: 1px dashed color-mix(in srgb, var(--amber) 45%, transparent);
  background: var(--bg-elevated);
  color: var(--text);
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  overflow-wrap: anywhere;
}

.copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 0;
  background: var(--bg-elevated);
  color: var(--text-2);
  font-size: 11.5px;
  font-weight: 600;
  box-shadow: var(--shadow-sm);
  transition:
    color 0.16s ease,
    background 0.16s ease;
}

.copy-btn:hover {
  color: var(--text);
}

.copy-btn .app-icon {
  font-size: 12px;
}

.referral-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  background: var(--amber);
  color: var(--bg-elevated);
  font-size: 13px;
  font-weight: 600;
  transition:
    filter 0.16s ease,
    transform 0.16s ease;
}

.referral-cta:hover {
  filter: brightness(1.06);
}

.referral-cta:active {
  transform: scale(0.985);
}

.referral-cta .app-icon {
  font-size: 14px;
}

.card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: auto;
  padding-top: 12px;
  border-top: 0.5px solid var(--border);
  flex-wrap: wrap;
}

.link-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--text-3);
  font-size: 11.5px;
  white-space: nowrap;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.link-status.tone-ok {
  color: var(--ok);
}

.link-status.tone-warn {
  color: var(--warn);
}

.link-status.tone-bad {
  color: var(--bad);
}

.link-status.tone-muted {
  color: var(--text-3);
}

.checked-at {
  color: var(--text-3);
  font-family: var(--font-mono);
  font-size: 10.5px;
}

.source-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent-text);
  font-size: 12.5px;
  font-weight: 600;
  transition: background 0.16s ease;
}

.source-link:hover {
  background: color-mix(in srgb, var(--accent) 20%, transparent);
}

.source-link .app-icon {
  font-size: 13px;
}
</style>
