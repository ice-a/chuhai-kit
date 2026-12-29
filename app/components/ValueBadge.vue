<script setup lang="ts">
import type { ValueStat } from '~/lib/portal/stats'

const props = defineProps<{ stat?: ValueStat | null; prefix?: string }>()
</script>

<template>
  <span
    v-if="props.stat"
    class="value-badge"
    :class="`tone-${props.stat.tone ?? 'neutral'}`"
    :title="props.stat.title"
  >
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="m12 3 1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3Z" />
      <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
    </svg>
    <span>{{ props.prefix ?? '性价比' }} · {{ props.stat.label }}</span>
  </span>
</template>

<style scoped>
.value-badge {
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

.value-badge svg {
  width: 11px;
  height: 11px;
  flex: none;
}

.tone-good {
  background: color-mix(in srgb, var(--apple-green) 16%, transparent);
  color: color-mix(in srgb, var(--apple-green) 72%, var(--apple-label));
}

.tone-warn {
  background: color-mix(in srgb, var(--apple-orange) 16%, transparent);
  color: color-mix(in srgb, var(--apple-orange) 76%, var(--apple-label));
}

.tone-neutral {
  background: color-mix(in srgb, var(--apple-indigo) 12%, transparent);
  color: color-mix(in srgb, var(--apple-indigo) 82%, var(--apple-label));
}
</style>
