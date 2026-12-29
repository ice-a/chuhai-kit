<template>
  <article
    class="card-lift group relative flex flex-col rounded-[24px] border border-line bg-surface p-[22px] shadow-card"
    :class="isDiscontinued ? 'opacity-75 hover:opacity-100' : 'hover:shadow-card-hover'"
  >
    <div class="flex items-start gap-3">
      <span
        class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-linear-to-br text-xs font-bold tracking-wide text-white shadow-sm"
        :class="[avatarTone, isDiscontinued ? 'grayscale' : '']"
        aria-hidden="true"
      >
        {{ initials }}
      </span>
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <h3
            class="text-[17.5px] font-semibold leading-tight tracking-[-0.015em] text-ink"
            v-html="highlightText(platform.name, terms)"
          />
          <span
            v-if="platform.kind"
            class="rounded-md bg-surface-2 px-1.5 py-0.5 text-[10.5px] font-semibold text-ink-2"
          >
            {{ platform.kind }}
          </span>
        </div>
        <div class="mt-2 flex flex-wrap items-center gap-1.5">
          <span
            class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
            :class="categoryClass[platform.category]"
          >
            <component :is="categoryIcons[platform.category]" class="h-3 w-3" />
            {{ CATEGORY_META[platform.category].label }}
          </span>
          <span
            v-if="statusLabel"
            class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
            :class="isDiscontinued ? 'bg-danger-soft text-danger' : 'bg-warn-soft text-warn'"
          >
            <AlertTriangle class="h-3 w-3" />
            {{ statusLabel }}
          </span>
          <span
            v-if="activeReferral"
            class="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-ink"
          >
            <Gift class="h-3 w-3" />
            {{ referralLabel }}
          </span>
          <PriceBadge :stat="priceStat" />
          <ValueBadge :stat="valueStat" />
        </div>
      </div>
      <div class="flex shrink-0 items-center gap-1">
        <button
          type="button"
          class="sms-card-btn"
          :class="{ 'active-compare': comparing }"
          :aria-pressed="comparing"
          :aria-label="comparing ? `移出对比 ${platform.name}` : `加入对比 ${platform.name}`"
          :title="comparing ? '移出对比' : compareFull ? '最多对比 4 项' : '加入对比'"
          @click="toggleCompare(platform.id)"
        >
          <GitCompareArrows class="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          class="sms-card-btn"
          :class="{ 'active-fav': favorite }"
          :aria-pressed="favorite"
          :aria-label="favorite ? `取消收藏 ${platform.name}` : `收藏 ${platform.name}`"
          :title="favorite ? '取消收藏' : '收藏'"
          @click="toggleFavorite('sms', platform.id)"
        >
          <Star class="h-3.5 w-3.5" />
        </button>
      </div>
    </div>

    <p
      class="mt-3 text-[13.5px] leading-relaxed text-ink-2"
      v-html="highlightText(platform.summary, terms)"
    />

    <div v-if="platform.caps.length" class="mt-3 flex flex-wrap gap-1.5">
      <span
        v-for="cap in platform.caps"
        :key="cap"
        class="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-0.5 text-[11.5px] font-medium text-ink-2"
        :title="CAP_META[cap].description"
      >
        <component :is="capIcons[cap]" class="h-3.5 w-3.5 text-accent" />
        {{ CAP_META[cap].label }}
      </span>
    </div>

    <ul class="mt-3.5 space-y-1.5">
      <li v-for="(highlight, index) in highlights" :key="index">
        <a
          :href="planUrl(highlight)"
          target="_blank"
          rel="noopener noreferrer"
          :title="planTitle(highlight)"
          class="flex gap-2 rounded-[14px] bg-surface-2 px-3 py-2 text-[13px] leading-snug text-ink-2 transition-colors hover:bg-surface-3 hover:text-ink"
        >
          <span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent/70" aria-hidden="true" />
          <span class="min-w-0 flex-1" v-html="highlightText(highlight.text, terms)" />
          <ExternalLink class="mt-0.5 h-3 w-3 shrink-0 opacity-50" />
        </a>
      </li>
    </ul>

    <p class="mt-3.5 flex gap-1.5 text-[12.5px] leading-relaxed text-ink-3">
      <Info class="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span v-html="highlightText(platform.note, terms)" />
    </p>

    <div
      v-if="activeReferral"
      class="mt-3.5 flex flex-col gap-2 rounded-[16px] bg-accent-soft p-3.5"
    >
      <div class="flex flex-col gap-0.5">
        <span class="inline-flex items-center gap-1 text-xs font-semibold text-accent-ink">
          <Gift class="h-3.5 w-3.5" />
          {{ referralLabel }}
        </span>
        <span v-if="activeReferral.note" class="text-xs leading-relaxed text-ink-2">
          {{ activeReferral.note }}
        </span>
      </div>
      <div v-if="activeReferral.code" class="flex flex-wrap items-center gap-2">
        <span class="text-[11.5px] text-ink-3">推广码</span>
        <code
          class="rounded-lg border border-dashed border-accent/40 bg-surface px-2 py-0.5 font-mono text-xs font-semibold tracking-wide text-ink"
        >
          {{ activeReferral.code }}
        </code>
        <button
          type="button"
          class="rounded-full bg-surface px-2.5 py-1 text-[11.5px] font-semibold text-ink-2 shadow-sm transition-colors hover:text-ink"
          @click="copyCode"
        >
          {{ copied ? '已复制' : '复制' }}
        </button>
      </div>
      <a
        v-if="hasReferralLink"
        :href="referralUrl"
        target="_blank"
        rel="noopener noreferrer sponsored"
        class="inline-flex items-center justify-center gap-1 rounded-full bg-[var(--accent-solid)] px-3 py-2 text-xs font-semibold text-[var(--accent-solid-fg)] transition-all hover:brightness-105"
      >
        使用推广链接
        <ExternalLink class="h-3.5 w-3.5" />
      </a>
    </div>

    <div class="mt-auto pt-4">
      <div class="flex items-center justify-between gap-2 border-t border-line pt-3.5">
        <span
          class="inline-flex min-w-0 items-center gap-1.5 text-[11.5px] font-medium"
          :class="linkToneClass[linkMeta.tone]"
          :title="linkTitle"
        >
          <span class="h-1.5 w-1.5 shrink-0 rounded-full" :class="linkDotClass[linkMeta.tone]" />
          <span class="truncate">
            {{ linkMeta.label
            }}<template v-if="link?.checkedAt"> · {{ formatShortDate(link.checkedAt) }}</template>
          </span>
        </span>

        <div class="flex shrink-0 items-center gap-1.5">
          <FeedbackLink site="sms" :name="platform.name" :url="platform.url" />
          <button
            type="button"
            class="icon-btn h-8 w-8"
            aria-label="复制官网链接"
            title="复制链接"
            @click="copyLink"
          >
            <Copy class="h-3.5 w-3.5" />
          </button>
          <a
            :href="platform.url"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 rounded-full bg-[var(--accent-solid)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-solid-fg)] transition-all hover:brightness-105"
            :title="`打开 ${hostOf(platform.url)}`"
          >
            {{ isDiscontinued ? '查看来源' : '官网 / 来源' }}
            <ExternalLink class="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import {
  AlertTriangle,
  CalendarClock,
  Code2,
  Copy,
  ExternalLink,
  Flag,
  Gift,
  GitCompareArrows,
  Globe2,
  Info,
  Star,
  Wallet,
} from 'lucide-vue-next'
import { getPriceStat, getValueStat } from '~/lib/portal/stats'
import {
  formatDateTime,
  formatShortDate,
  hashString,
  highlightText,
  hostOf,
  initialsOf,
} from '~/lib/sms/format'
import { hasActiveReferral, normalizeHighlight, resolveItemUrl, resolveReferralUrl } from '~/lib/sms/referral'
import { CAP_META, CATEGORY_META, LINK_STATE_META } from '~/lib/sms/site'
import type { Capability, Category, LinkResult, Platform } from '~/lib/types/sms'

const props = defineProps<{
  platform: Platform
  link?: LinkResult
  terms: string[]
}>()

const { show: showToast } = useSmsToast()
const referrals = useSmsReferrals()
const { isFavorite, toggle: toggleFavorite } = useFavorites()
const { has: isComparing, toggle: toggleCompare, isFull: compareFull } = useCompare('sms')
const favorite = computed(() => isFavorite('sms', props.platform.id))
const comparing = computed(() => isComparing(props.platform.id))
const priceStat = computed(() => getPriceStat('sms', props.platform.id))
const valueStat = computed(() => getValueStat('sms', props.platform.id))

const referral = computed(() => referrals[props.platform.id])
const activeReferral = computed(() => (hasActiveReferral(referral.value) ? referral.value : null))
const referralLabel = computed(() => activeReferral.value?.label?.trim() || '专属优惠')
const referralUrl = computed(() => resolveReferralUrl(activeReferral.value, props.platform.url))
const hasReferralLink = computed(() => {
  const r = activeReferral.value
  if (!r) return false
  const url = typeof r.url === 'string' ? r.url.trim() : ''
  const code = typeof r.code === 'string' ? r.code.trim() : ''
  const param = typeof r.codeParam === 'string' ? r.codeParam.trim() : ''
  return Boolean(url || (code && param))
})
const highlights = computed(() => props.platform.highlights.map(normalizeHighlight))

function planUrl(item: { url?: string }): string {
  return resolveItemUrl(referral.value, item.url ?? props.platform.productUrl, props.platform.url)
}

function planTitle(item: { url?: string }): string {
  const product = Boolean(item.url || props.platform.productUrl)
  if (product) return activeReferral.value ? '打开商品页查看该平台（含专属优惠）' : '打开商品页查看该平台'
  return activeReferral.value ? '打开官网查看该平台（含专属优惠）' : '打开官网查看该平台'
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
      textarea.remove()
    } catch {
      ok = false
    }
  }
  copied.value = ok
  if (ok) {
    showToast('推广码已复制', 'success')
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 1600)
  } else {
    showToast('复制失败，请手动复制', 'error')
  }
}

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
})

const categoryIcons = {
  foreign: Globe2,
  domestic: Flag,
  free: Gift,
}

const capIcons = {
  alipay: Wallet,
  rent: CalendarClock,
  api: Code2,
}

const categoryClass: Record<Category, string> = {
  foreign: 'bg-info-soft text-info',
  domestic: 'bg-warn-soft text-warn',
  free: 'bg-accent-soft text-accent-ink',
}

const AVATAR_TONES = [
  'from-emerald-400 to-green-600',
  'from-sky-400 to-blue-600',
  'from-amber-400 to-orange-600',
  'from-violet-400 to-purple-600',
  'from-rose-400 to-pink-600',
  'from-cyan-400 to-teal-600',
]

const linkToneClass: Record<string, string> = {
  ok: 'text-accent-ink',
  warn: 'text-warn',
  danger: 'text-danger',
  muted: 'text-ink-3',
}

const linkDotClass: Record<string, string> = {
  ok: 'bg-accent',
  warn: 'bg-warn',
  danger: 'bg-danger',
  muted: 'bg-ink-3/50',
}

const isDiscontinued = computed(() => props.platform.status === 'discontinued')

const statusLabel = computed(() => {
  if (props.platform.status === 'active') return null
  return props.platform.statusLabel || (isDiscontinued.value ? '停运' : '注意')
})

const initials = computed(() => initialsOf(props.platform.name))
const avatarTone = computed(() => AVATAR_TONES[hashString(props.platform.id) % AVATAR_TONES.length])

const linkMeta = computed(() => {
  if (!props.link) return { label: '未核查', tone: 'muted' as const }
  return LINK_STATE_META[props.link.state] ?? { label: '未核查', tone: 'muted' as const }
})

const linkTitle = computed(() => {
  if (!props.link) return '尚未核查链接状态'
  const parts: string[] = []
  if (props.link.status) parts.push(`HTTP ${props.link.status}`)
  if (props.link.error) parts.push(props.link.error)
  parts.push(`核查于 ${formatDateTime(props.link.checkedAt)}`)
  return parts.join(' · ')
})

async function copyLink() {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(props.platform.url)
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = props.platform.url
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      textarea.remove()
    }
    showToast('链接已复制', 'success')
  } catch {
    showToast('复制失败，请手动复制', 'error')
  }
}
</script>

<style scoped>
.sms-card-btn {
  display: inline-grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: none;
  border: 0;
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--ink-3);
  cursor: pointer;
  transition:
    color 0.15s ease,
    background 0.15s ease,
    transform 0.15s ease;
}

.sms-card-btn:hover {
  color: var(--ink);
  background: var(--surface-3);
}

.sms-card-btn:active {
  transform: scale(0.92);
}

.sms-card-btn.active-fav {
  color: var(--apple-orange);
  background: color-mix(in srgb, var(--apple-orange) 14%, transparent);
}

.sms-card-btn.active-fav svg {
  fill: currentColor;
}

.sms-card-btn.active-compare {
  color: var(--accent-ink);
  background: var(--accent-soft);
}
</style>
