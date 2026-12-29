<template>
  <section class="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="eyebrow">快速选型</p>
        <h2 class="section-title">不想翻 {{ total }} 家？先看这四条结论</h2>
      </div>
      <p class="text-xs text-ink-3">按使用场景给出的速查建议，详细价格见下方平台卡片</p>
    </div>

    <div class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <article
        v-for="guide in GUIDES"
        :key="guide.key"
        class="card-lift rounded-[24px] border border-line bg-surface p-5 shadow-card"
      >
        <span class="grid h-10 w-10 place-items-center rounded-xl" :class="toneClass[guide.tone]">
          <component :is="iconMap[guide.icon]" class="h-[19px] w-[19px]" />
        </span>
        <h3 class="mt-4 text-[16px] font-semibold tracking-[-0.015em] text-ink">{{ guide.title }}</h3>
        <p class="mt-1.5 text-[13px] leading-relaxed text-ink-2">{{ guide.text }}</p>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { Flag, Gift, Globe2, ShieldAlert } from 'lucide-vue-next'
import { GUIDES } from '~/lib/sms/site'

defineProps<{ total: number }>()

const iconMap = {
  globe: Globe2,
  flag: Flag,
  gift: Gift,
  shield: ShieldAlert,
}

const toneClass: Record<string, string> = {
  info: 'bg-linear-to-b from-sky-400 to-blue-600 text-white shadow-[0_8px_16px_-8px_rgba(0,122,255,0.7)]',
  warn: 'bg-linear-to-b from-amber-400 to-orange-600 text-white shadow-[0_8px_16px_-8px_rgba(255,149,0,0.7)]',
  accent:
    'bg-linear-to-b from-emerald-400 to-green-600 text-white shadow-[0_8px_16px_-8px_rgba(52,199,89,0.7)]',
  danger: 'bg-linear-to-b from-rose-400 to-pink-600 text-white shadow-[0_8px_16px_-8px_rgba(255,45,85,0.7)]',
}
</script>
