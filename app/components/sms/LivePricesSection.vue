<template>
  <section id="live" class="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="eyebrow"><span class="live-dot" /> LIVE · 今日行情</p>
        <h2 class="section-title">美国热门服务实时快照</h2>
        <p class="section-sub">
          自动抓取自平台公开接口，每天北京时间 06:00 左右刷新；实际价格以结算页为准。
        </p>
      </div>
      <p v-if="livePrices?.generatedAt" class="inline-flex items-center gap-1.5 text-xs text-ink-3">
        <Clock3 class="h-3.5 w-3.5" />
        抓取于 {{ formatDateTime(livePrices.generatedAt) }}
      </p>
    </div>

    <div v-if="sources.length" class="mt-5 grid gap-3 md:grid-cols-2">
      <article
        v-for="source in sources"
        :key="source.platformId"
        class="flex flex-col rounded-[24px] border border-line bg-surface p-5 shadow-card"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-3">
            <span
              class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-linear-to-b from-emerald-400 to-green-600 text-xs font-bold text-white shadow-[0_8px_16px_-8px_rgba(52,199,89,0.7)]"
            >
              {{ initialsOf(source.platformName) }}
            </span>
            <div>
              <h3 class="flex flex-wrap items-center gap-2 text-base font-semibold text-ink">
                {{ source.platformName }}
                <span
                  v-if="source.stale"
                  class="rounded-full bg-warn-soft px-2 py-0.5 text-[10px] font-semibold text-warn"
                  >上次快照</span
                >
              </h3>
              <p class="mt-0.5 text-xs text-ink-3">{{ source.countryLabel }} · {{ source.source }}</p>
            </div>
          </div>
          <a
            :href="source.sourceUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-accent-ink hover:underline"
          >
            查看来源 <ArrowUpRight class="h-3.5 w-3.5" />
          </a>
        </div>

        <div class="mt-4 overflow-hidden rounded-2xl bg-surface-2">
          <div
            class="grid gap-2 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-ink-3"
            :class="sourceHasRate(source) ? 'grid-cols-[1.05fr_1fr_0.85fr_1.1fr]' : 'grid-cols-[1.1fr_1fr_0.9fr]'"
          >
            <span>服务</span>
            <span>最低有货价</span>
            <span class="text-right">库存</span>
            <span v-if="sourceHasRate(source)">24h 送达率</span>
          </div>
          <div
            v-for="service in source.services"
            :key="service.key"
            class="grid items-center gap-2 border-t border-line px-3 py-2.5 text-sm"
            :class="sourceHasRate(source) ? 'grid-cols-[1.05fr_1fr_0.85fr_1.1fr]' : 'grid-cols-[1.1fr_1fr_0.9fr]'"
          >
            <span class="font-semibold text-ink">{{ service.label }}</span>
            <span>
              <span class="tabular font-semibold text-accent-ink">{{ formatPrice(service.cost) }}</span>
              <span v-if="service.operator" class="block text-[10.5px] text-ink-3">{{ service.operator }}</span>
              <span
                v-if="typeof service.minCost === 'number' && service.minCost < service.cost"
                class="block text-[10.5px] text-ink-3"
              >
                最低档 {{ formatPrice(service.minCost) }} 缺货
              </span>
              <span v-if="service.inStock === false" class="block text-[10.5px] font-semibold text-danger">
                暂无库存
              </span>
            </span>
            <span class="tabular text-right text-xs text-ink-2">
              {{ service.unlimited ? '充足' : formatNumber(service.stock) }}
            </span>
            <span v-if="sourceHasRate(source)">
              <template v-if="typeof service.rate24 === 'number'">
                <span class="tabular text-xs font-semibold text-ink-2">{{ formatPercent(service.rate24) }}</span>
                <span class="rate-track mt-1 block">
                  <span
                    class="rate-fill block"
                    :style="{ width: `${Math.min(100, Math.max(2, service.rate24))}%` }"
                  />
                </span>
              </template>
              <span v-else class="text-xs text-ink-3">—</span>
            </span>
          </div>
        </div>

        <p class="mt-auto flex items-start justify-between gap-3 pt-3 text-[11px] leading-relaxed text-ink-3">
          <span>
            {{
              source.platformId === '5sim'
                ? '价格为当前有库存档位的最低价，送达率为该档位近 24 小时数据。'
                : '价格为公开价目；库存显示“充足”表示平台未给出精确数量。'
            }}
          </span>
          <span class="shrink-0 tabular">{{ formatShortDate(source.fetchedAt) }} {{ formatTimeShort(source.fetchedAt) }}</span>
        </p>
      </article>
    </div>

    <div
      v-else
      class="mt-5 rounded-[24px] border border-line bg-surface p-8 text-center text-sm text-ink-3 shadow-card"
    >
      <Radio class="mx-auto mb-2 h-5 w-5" />
      今日行情暂未抓取到，下一次自动刷新后会自动出现。
    </div>
  </section>
</template>

<script setup lang="ts">
import { ArrowUpRight, Clock3, Radio } from 'lucide-vue-next'
import {
  formatDateTime,
  formatNumber,
  formatPercent,
  formatPrice,
  formatShortDate,
  formatTimeShort,
  initialsOf,
} from '~/lib/sms/format'
import type { LivePricesFile, LiveSource } from '~/lib/types/sms'

const props = defineProps<{
  livePrices: LivePricesFile | null
}>()

const sources = computed(() => props.livePrices?.sources?.filter((source) => source.services?.length) ?? [])

function sourceHasRate(source: LiveSource) {
  return source.services.some((service) => typeof service.rate24 === 'number')
}
</script>
