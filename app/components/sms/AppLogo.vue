<template>
  <span class="inline-flex items-center gap-2.5">
    <span
      class="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-linear-to-b from-emerald-400 to-green-600 shadow-[0_4px_12px_-4px_rgba(52,199,89,0.6)]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" class="h-[18px] w-[18px]" fill="none">
        <path
          d="M5.5 8.2A3.2 3.2 0 0 1 8.7 5h6.6a3.2 3.2 0 0 1 3.2 3.2v4.1a3.2 3.2 0 0 1-3.2 3.2h-3.1L8.6 18.6v-3.1h-.1a3 3 0 0 1-3-3V8.2Z"
          fill="white"
          fill-opacity=".96"
        />
        <path d="M9.2 9.6h5.6M9.2 12.4h3.6" stroke="#15803d" stroke-width="1.7" stroke-linecap="round" />
      </svg>
    </span>
    <span class="flex flex-col leading-none">
      <span class="text-[15px] font-semibold tracking-tight text-ink">{{ SITE.name }}</span>
      <span class="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-3">SMS Code Radar</span>
    </span>
  </span>
</template>

<script setup lang="ts">
import { SITE } from '~/lib/sms/site'
</script>
