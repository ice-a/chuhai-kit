<template>
  <div
    class="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex flex-col items-center gap-2 px-4"
    aria-live="polite"
  >
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-bg shadow-xl"
      >
        <CheckCircle2 v-if="toast.tone === 'success'" class="h-4 w-4 text-emerald-500" />
        <AlertCircle v-else-if="toast.tone === 'error'" class="h-4 w-4 text-rose-500" />
        <Info v-else class="h-4 w-4 text-emerald-500" />
        {{ toast.message }}
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import { AlertCircle, CheckCircle2, Info } from 'lucide-vue-next'

const { toasts } = useSmsToast()
</script>
