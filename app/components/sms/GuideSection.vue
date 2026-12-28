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
        class="card-lift rounded-2xl bg-surface p-5 shadow-card"
      >
        <span class="grid h-10 w-10 place-items-center rounded-[11px]" :class="toneClass[guide.tone]">
          <component :is="iconMap[guide.icon]" class="h-5 w-5" />
        </span>
        <h3 class="mt-4 text-[15px] font-semibold text-ink">{{ guide.title }}</h3>
        <p class="mt-2 text-[13px] leading-relaxed text-ink-2">{{ guide.text }}</p>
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
  info: 'bg-info-soft text-info',
  warn: 'bg-warn-soft text-warn',
  accent: 'bg-accent-soft text-accent-ink',
  danger: 'bg-danger-soft text-danger',
}
</script>
