<template>
  <section id="top" class="hero-bg relative overflow-hidden">
    <div
      class="relative mx-auto max-w-6xl px-4 pb-8 pt-10 text-center sm:px-6 lg:pt-16"
    >
      <div
        class="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-line bg-surface/85 px-3.5 py-1.5 text-xs font-medium text-ink-2 shadow-card backdrop-blur"
      >
        <span class="live-dot" aria-hidden="true" />
        <span class="font-semibold text-accent-ink">每日自动核查</span>
        <span class="text-ink-3">·</span>
        <span class="tabular">最近更新 {{ formatDateTime(lastUpdated) }}</span>
      </div>

      <h1
        class="mx-auto mt-5 text-balance text-[40px] font-bold leading-[1.04] tracking-[-0.04em] text-ink sm:text-5xl lg:text-[64px]"
      >
        接码平台<span
          class="bg-linear-to-r from-emerald-500 via-teal-500 to-cyan-500 bg-clip-text text-transparent dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400"
          >汇总</span
        >
      </h1>
      <p class="mx-auto mt-4 max-w-2xl text-base font-medium text-ink-2 sm:text-lg">{{ SITE.tagline }}</p>
      <p class="mx-auto mt-3 max-w-[680px] text-sm leading-relaxed text-ink-2 sm:text-[15px]">
        {{ SITE.intro.replace('{date}', priceCheckedAt) }}
      </p>

      <div class="mx-auto mt-8 grid max-w-[820px] grid-cols-2 gap-2.5 min-[720px]:grid-cols-4 sm:gap-3">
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

      <p class="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-ink-3">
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
  </section>
</template>

<script setup lang="ts">
import { Flag, Gift, Globe2, LayoutGrid, ShieldAlert } from 'lucide-vue-next'
import { formatDateTime } from '~/lib/sms/format'
import { SITE } from '~/lib/sms/site'
import type { Category } from '~/lib/types/sms'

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
</script>
