<script setup lang="ts">
import type { PriceStat } from '~/lib/portal/stats'
import { formatUsd } from '~/lib/portal/sites'

const props = defineProps<{ stat?: PriceStat | null }>()

const info = computed(() => {
  const s = props.stat
  if (!s) return null
  if (s.change !== null && s.change < 0) {
    return {
      label: `降价 ${formatUsd(s.change)}`,
      tone: 'down',
      title: `较上次记录（${s.prevText ?? ''}）下降 ${formatUsd(s.change)}；最新 ${s.latestText} · 已记录 ${s.days} 天`,
    }
  }
  if (s.change !== null && s.change > 0) {
    return {
      label: `涨价 ${formatUsd(s.change)}`,
      tone: 'up',
      title: `较上次记录（${s.prevText ?? ''}）上涨 ${formatUsd(s.change)}；最新 ${s.latestText} · 已记录 ${s.days} 天`,
    }
  }
  if (s.days >= 2 && s.min7 < s.latest) {
    return {
      label: `近 7 天最低 ${s.min7Text}`,
      tone: 'low',
      title: `近 7 天最低 ${s.min7Text}（${s.min7Date}）；最新 ${s.latestText} · 已记录 ${s.days} 天`,
    }
  }
  if (s.days >= 2) {
    return {
      label: `近 ${s.days} 天最低 ${s.min7Text}`,
      tone: 'low',
      title: `近 ${s.days} 天最低 ${s.min7Text}；最新 ${s.latestText}`,
    }
  }
  return {
    label: `今日最低 ${s.latestText}`,
    tone: 'neutral',
    title: `今日最低 ${s.latestText}；价格历史从今天开始记录，明日 06:00 起显示涨跌与近 7 天最低`,
  }
})
</script>

<template>
  <span v-if="info" class="price-badge" :class="`tone-${info.tone}`" :title="info.title">
    <svg
      v-if="info.tone === 'down'"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M12 5v14M6 13l6 6 6-6" />
    </svg>
    <svg
      v-else-if="info.tone === 'up'"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M12 19V5M6 11l6-6 6 6" />
    </svg>
    <svg
      v-else-if="info.tone === 'low'"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M20.6 13.4 12 22l-9-9V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z" />
      <circle cx="7.5" cy="7.5" r="1.2" />
    </svg>
    <svg
      v-else
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
    <span>{{ info.label }}</span>
  </span>
</template>

<style scoped>
.price-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.5;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.price-badge svg {
  width: 11px;
  height: 11px;
  flex: none;
}

.tone-down {
  background: color-mix(in srgb, var(--apple-green) 16%, transparent);
  color: color-mix(in srgb, var(--apple-green) 72%, var(--apple-label));
}

.tone-up {
  background: color-mix(in srgb, var(--apple-red) 14%, transparent);
  color: color-mix(in srgb, var(--apple-red) 78%, var(--apple-label));
}

.tone-low {
  background: color-mix(in srgb, var(--apple-blue) 12%, transparent);
  color: color-mix(in srgb, var(--apple-blue) 82%, var(--apple-label));
}

.tone-neutral {
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
}
</style>
