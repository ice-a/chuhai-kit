<template>
  <section id="top" class="hero-bg relative overflow-hidden">
    <div
      class="bg-dots pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]"
      aria-hidden="true"
    />
    <div
      class="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-14 pt-10 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:pb-20 lg:pt-14"
    >
      <div>
        <div
          class="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-line bg-surface/85 px-3.5 py-1.5 text-xs font-medium text-ink-2 shadow-card backdrop-blur"
        >
          <span class="live-dot" aria-hidden="true" />
          <span class="font-semibold text-accent-ink">每日自动核查</span>
          <span class="text-ink-3">·</span>
          <span class="tabular">最近更新 {{ formatDateTime(lastUpdated) }}</span>
        </div>

        <h1
          class="mt-5 text-balance text-[40px] font-bold leading-[1.04] tracking-[-0.04em] text-ink sm:text-5xl lg:text-[64px]"
        >
          接码平台<span
            class="bg-linear-to-r from-emerald-500 via-teal-500 to-cyan-500 bg-clip-text text-transparent dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400"
            >汇总</span
          >
        </h1>
        <p class="mt-4 text-base font-medium text-ink-2 sm:text-lg">{{ SITE.tagline }}</p>
        <p class="mt-3 max-w-xl text-sm leading-relaxed text-ink-2 sm:text-[15px]">
          {{ SITE.intro.replace('{date}', priceCheckedAt) }}
        </p>

        <div class="mt-6 flex flex-wrap items-center gap-3">
          <a
            href="#catalog"
            class="inline-flex items-center gap-2 rounded-full bg-[var(--accent-solid)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-solid-fg)] shadow-[0_10px_24px_-12px_var(--accent)] transition-transform hover:-translate-y-0.5"
          >
            <LayoutGrid class="h-4 w-4" />
            浏览平台库
          </a>
          <a
            href="#live"
            class="inline-flex items-center gap-2 rounded-full bg-surface-2 px-5 py-2.5 text-sm font-medium text-ink-2 transition-colors hover:text-ink"
          >
            <Activity class="h-4 w-4 text-accent" />
            查看今日行情
          </a>
        </div>

        <div class="mt-8 grid grid-cols-2 gap-2.5">
          <button
            v-for="card in statCards"
            :key="card.key"
            type="button"
            class="group flex items-center gap-3 rounded-[20px] border border-line bg-surface p-3.5 text-left shadow-card transition-all hover:-translate-y-0.5"
            :class="activeCategory === card.key ? 'border-transparent ring-2 ring-accent' : ''"
            :aria-pressed="activeCategory === card.key"
            @click="emit('select-category', card.key)"
          >
            <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl" :class="toneIcon[card.tone]">
              <component :is="card.icon" class="h-[18px] w-[18px]" />
            </span>
            <span class="flex min-w-0 flex-col leading-tight">
              <span class="tabular text-[23px] font-bold leading-none tracking-[-0.02em] text-ink">{{ card.value }}</span>
              <span class="mt-1 block break-keep text-[12px] font-medium leading-tight text-ink-3">{{ card.label }}</span>
            </span>
          </button>
        </div>

        <p class="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-3">
          <ShieldAlert class="h-3.5 w-3.5 text-warn" />
          <span>
            已标注 <b class="font-semibold text-danger">{{ stats.discontinued }}</b> 家停运、<b
              class="font-semibold text-warn"
              >{{ stats.warning }}</b
            >
            家风险提示
          </span>
          <span class="text-ink-3/60">·</span>
          <span>价格核查于 {{ priceCheckedAt }}</span>
        </p>
      </div>

      <div class="relative hidden h-[420px] items-center justify-center lg:flex" aria-hidden="true">
        <div class="absolute h-72 w-72 rounded-full bg-[radial-gradient(closest-side,var(--glow-1),transparent)]" />
        <div class="absolute right-6 top-8 h-40 w-40 rounded-full bg-[radial-gradient(closest-side,var(--glow-2),transparent)]" />
        <div class="absolute h-[340px] w-[340px] rounded-full border border-dashed border-line-strong/70" />

        <div class="sms-card relative w-[310px] p-5">
          <div class="flex items-center justify-between text-xs">
            <span class="inline-flex items-center gap-2 font-semibold text-ink-2">
              <span class="live-dot" />
              新短信 · 5SIM
            </span>
            <span class="text-ink-3">刚刚</span>
          </div>
          <div class="mt-4 rounded-2xl bg-surface-2 p-4">
            <div class="flex items-center gap-2.5">
              <span
                class="grid h-8 w-8 place-items-center rounded-full bg-sky-500/15 text-[11px] font-bold text-sky-600 dark:text-sky-400"
                >TG</span
              >
              <div>
                <p class="text-xs font-semibold text-ink">Telegram</p>
                <p class="text-[11px] text-ink-3">登录验证码</p>
              </div>
            </div>
            <p class="mt-4 font-mono text-[28px] font-bold tracking-[0.22em] text-ink">482 913</p>
            <p class="mt-1 text-[11.5px] text-ink-3">Your login code. Do not share it.</p>
          </div>
          <div class="mt-4 flex items-center justify-between text-[11.5px] text-ink-3">
            <span>美国 · {{ telegram?.operator || 'virtual28' }}</span>
            <span class="tabular font-semibold text-accent-ink">{{ formatPrice(telegram?.cost ?? 0.8) }}</span>
          </div>
        </div>

        <div class="float-chip right-0 top-2 animate-float">
          <CheckCircle2 class="h-3.5 w-3.5 text-accent" />
          {{ stats.total }} 家平台已核查
        </div>
        <div class="float-chip bottom-8 left-0 animate-float-delayed">
          <span class="live-dot" />
          5SIM 美国 Telegram {{ formatPrice(telegram?.cost ?? 0.8) }}
        </div>
        <div class="float-chip bottom-0 right-0 animate-float">
          <Activity class="h-3.5 w-3.5 text-cyan" />
          WhatsApp {{ formatPrice(whatsapp?.cost ?? 1.8) }}
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  Activity,
  CheckCircle2,
  Flag,
  Gift,
  Globe2,
  LayoutGrid,
  ShieldAlert,
} from 'lucide-vue-next'
import { formatDateTime, formatPrice } from '~/lib/sms/format'
import { SITE } from '~/lib/sms/site'
import type { Category, LiveSource } from '~/lib/types/sms'

const props = defineProps<{
  stats: {
    total: number
    foreign: number
    domestic: number
    free: number
    discontinued: number
    warning: number
  }
  activeCategory: 'all' | Category
  lastUpdated: string | null
  priceCheckedAt: string
  liveSource: LiveSource | null
}>()

const emit = defineEmits<{
  'select-category': [category: 'all' | Category]
}>()

const toneIcon: Record<string, string> = {
  accent:
    'bg-linear-to-b from-emerald-400 to-green-600 text-white shadow-[0_8px_16px_-8px_rgba(52,199,89,0.7)]',
  info: 'bg-linear-to-b from-sky-400 to-blue-600 text-white shadow-[0_8px_16px_-8px_rgba(0,122,255,0.7)]',
  warn: 'bg-linear-to-b from-amber-400 to-orange-600 text-white shadow-[0_8px_16px_-8px_rgba(255,149,0,0.7)]',
  violet:
    'bg-linear-to-b from-violet-400 to-purple-600 text-white shadow-[0_8px_16px_-8px_rgba(175,82,222,0.7)]',
}

const statCards = computed(() => [
  { key: 'all' as const, label: '全部平台', value: props.stats.total, icon: LayoutGrid, tone: 'accent' },
  { key: 'foreign' as const, label: '国外付费', value: props.stats.foreign, icon: Globe2, tone: 'info' },
  { key: 'domestic' as const, label: '国内平台', value: props.stats.domestic, icon: Flag, tone: 'warn' },
  { key: 'free' as const, label: '免费 / 长租 / 开发', value: props.stats.free, icon: Gift, tone: 'violet' },
])

const telegram = computed(() => props.liveSource?.services?.find((service) => service.key === 'telegram') ?? null)
const whatsapp = computed(() => props.liveSource?.services?.find((service) => service.key === 'whatsapp') ?? null)
</script>
