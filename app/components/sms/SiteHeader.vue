<template>
  <header class="glass-header sticky top-0 z-40 border-b border-line">
    <div class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
      <a href="#top" class="rounded-xl focus-visible:outline-offset-4" aria-label="接码雷达 · 回到顶部">
        <SmsAppLogo />
      </a>

      <nav class="hidden items-center gap-0.5 md:flex" aria-label="页面导航">
        <a
          v-for="item in SITE.nav"
          :key="item.href"
          :href="item.href"
          class="rounded-lg px-3 py-1.5 text-[13px] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
        >
          {{ item.label }}
        </a>
        <NuxtLink
          to="/"
          class="rounded-lg px-3 py-1.5 text-[13px] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
        >
          出海补给站
        </NuxtLink>
      </nav>

      <div class="flex items-center gap-1.5">
        <NuxtLink
          to="/"
          class="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-2 transition-colors hover:text-ink md:hidden"
          title="返回出海补给站首页"
        >
          ← 补给站
        </NuxtLink>
        <span
          class="mr-1 hidden items-center gap-1.5 text-xs text-ink-3 lg:inline-flex"
          :title="lastUpdated ? `最近更新：${formatDateTime(lastUpdated)}` : '等待更新'"
        >
          <Clock3 class="h-3.5 w-3.5" />
          <span class="tabular">
            {{ lastUpdated ? `更新于 ${formatShortDate(lastUpdated)} ${formatTimeShort(lastUpdated)}` : '等待更新' }}
          </span>
        </span>
        <button
          type="button"
          class="icon-btn h-9 w-9"
          :disabled="refreshing"
          :aria-label="refreshing ? '正在刷新数据' : '刷新数据'"
          :title="refreshing ? '正在刷新…' : '刷新数据'"
          @click="emit('refresh')"
        >
          <RefreshCw class="h-4 w-4" :class="{ 'animate-spin-slow': refreshing }" />
        </button>
        <button
          type="button"
          class="icon-btn h-9 w-9"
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
