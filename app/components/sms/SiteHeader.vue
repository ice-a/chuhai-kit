<template>
  <header class="glass-header sticky top-0 z-40 px-3 pt-2 sm:px-6 sm:pt-2.5">
    <div
      class="glass-bar mx-auto flex h-[52px] max-w-6xl items-center justify-between gap-3 rounded-full px-2 pl-3 sm:h-14 sm:px-2.5 sm:pl-3.5"
    >
      <NuxtLink to="/" class="inline-flex items-center gap-2.5 rounded-full focus-visible:outline-offset-4" aria-label="返回出海补给站首页">
        <span
          class="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-linear-to-b from-sky-400 via-blue-500 to-indigo-600 shadow-[0_4px_12px_-4px_rgba(88,86,214,0.55)]"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" class="h-[17px] w-[17px]" fill="none" stroke="white" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
            <path d="m3 8 9 5 9-5" />
            <path d="M12 13v8" />
          </svg>
        </span>
        <span class="flex flex-col leading-none">
          <span class="text-[15px] font-semibold tracking-tight text-ink">出海补给站</span>
          <span class="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-3">CHUHAI SUPPLY</span>
        </span>
      </NuxtLink>

      <nav class="hidden items-center gap-0.5 lg:flex" aria-label="页面导航">
        <a
          v-for="item in SITE.nav"
          :key="item.href"
          :href="item.href"
          class="rounded-full px-3 py-1.5 text-[13px] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
        >
          {{ item.label }}
        </a>
      </nav>

      <SiteSwitcher current="sms" />

      <div class="flex items-center gap-1.5">
        <span
          class="mr-1 hidden items-center gap-1.5 text-xs text-ink-3 xl:inline-flex"
          :title="lastUpdated ? `最近更新：${formatDateTime(lastUpdated)}` : '等待更新'"
        >
          <Clock3 class="h-3.5 w-3.5" />
          <span class="tabular">
            {{ lastUpdated ? `更新于 ${formatShortDate(lastUpdated)} ${formatTimeShort(lastUpdated)}` : '等待更新' }}
          </span>
        </span>
        <button
          type="button"
          class="icon-btn h-[34px] w-[34px]"
          :disabled="refreshing"
          :aria-label="refreshing ? '正在刷新数据' : '刷新数据'"
          :title="refreshing ? '正在刷新…' : '刷新数据'"
          @click="emit('refresh')"
        >
          <RefreshCw class="h-4 w-4" :class="{ 'animate-spin-slow': refreshing }" />
        </button>
        <button
          type="button"
          class="icon-btn h-[34px] w-[34px]"
          :aria-label="isDark ? '切换到浅色主题' : '切换到深色主题'"
          :title="isDark ? '切换到浅色主题' : '切换到深色主题'"
          @click="toggleTheme"
        >
          <Sun v-if="isDark" class="h-4 w-4" />
          <Moon v-else class="h-4 w-4" />
        </button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { Clock3, Moon, RefreshCw, Sun } from 'lucide-vue-next'
import { formatDateTime, formatShortDate, formatTimeShort } from '~/lib/sms/format'
import { SITE } from '~/lib/sms/site'

defineProps<{
  lastUpdated: string | null
  refreshing: boolean
}>()

const emit = defineEmits<{
  refresh: []
}>()

const { isDark, toggleTheme } = useSmsTheme()
</script>
