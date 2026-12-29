<template>
  <section id="risk" class="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
    <div class="relative overflow-hidden rounded-[24px] border border-line bg-surface p-6 shadow-card sm:p-8">
      <div class="relative">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div class="flex items-start gap-3">
            <span
              class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-linear-to-b from-rose-400 to-pink-600 text-white shadow-[0_8px_16px_-8px_rgba(255,45,85,0.7)]"
            >
              <ShieldAlert class="h-5 w-5" />
            </span>
            <div>
              <p class="eyebrow !text-danger">风险须知</p>
              <h2 class="section-title !mt-1">先看风险，再决定要不要充值</h2>
              <p class="section-sub">
                接码号只适合测试与临时注册，别把它当成长期可靠的账号方案。
              </p>
            </div>
          </div>
          <div class="flex flex-wrap gap-2 sm:justify-end">
            <span
              v-for="principle in PRINCIPLES"
              :key="principle"
              class="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-2"
            >
              <CheckCircle2 class="h-3.5 w-3.5 text-accent" />
              {{ principle }}
            </span>
          </div>
        </div>

        <ol class="mt-6 grid gap-3 md:grid-cols-2">
          <li
            v-for="(note, index) in RISK_NOTES"
            :key="index"
            class="flex gap-3 rounded-2xl bg-surface-2 p-4"
            :class="index === RISK_NOTES.length - 1 ? 'md:col-span-2' : ''"
          >
            <span
              class="tabular grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-danger-soft text-[11px] font-bold text-danger"
            >
              {{ String(index + 1).padStart(2, '0') }}
            </span>
            <p class="text-[13.5px] leading-relaxed text-ink-2">{{ note }}</p>
          </li>
        </ol>

        <div class="mt-6 flex flex-col gap-2 border-t border-line pt-4 text-xs leading-relaxed text-ink-3">
          <p class="flex gap-2">
            <FileText class="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {{ sourceNote }}
              每日自动任务会重新检测链接可达性并抓取公开价格；人工价格核查日期：{{ priceCheckedAt }}。
            </span>
          </p>
          <p class="pl-5.5">请遵守当地法律法规，仅用于合法测试与临时注册。</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { CheckCircle2, FileText, ShieldAlert } from 'lucide-vue-next'
import { PRINCIPLES, RISK_NOTES } from '~/lib/sms/site'

defineProps<{
  sourceNote: string
  priceCheckedAt: string
}>()
</script>
