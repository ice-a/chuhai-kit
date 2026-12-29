<template>
  <header class="glass-header sticky top-0 z-40 px-3 pt-2 sm:px-6 sm:pt-2.5">
    <div class="glass-bar mx-auto max-w-6xl">
      <NuxtLink to="/" class="brand inline-flex items-center gap-2.5 rounded-full focus-visible:outline-offset-4" aria-label="返回出海补给站首页">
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
        <span class="brand-text flex flex-col leading-none">
          <span class="text-[15px] font-semibold tracking-tight text-ink">出海补给站</span>
          <span class="brand-sub mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-3">CHUHAI SUPPLY</span>
        </span>
      </NuxtLink>

      <SiteSwitcher current="sms" />

      <div class="header-actions flex items-center gap-1.5">
        <button
          type="button"
          class="icon-btn list-btn relative h-[34px] w-[34px]"
          :aria-label="`我的清单（${favTotal}）`"
          :title="`我的清单（${favTotal}）`"
          @click="openDrawer"
        >
          <Bookmark class="h-4 w-4" />
          <span
            v-if="favTotal > 0"
            class="absolute -right-0.5 -top-0.5 grid h-[15px] min-w-[15px] place-items-center rounded-full bg-[var(--apple-red)] px-1 text-[9px] font-bold leading-none text-white"
          >
            {{ favTotal > 99 ? '99+' : favTotal }}
          </span>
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
        <a
          href="https://github.com/ice-a"
          target="_blank"
          rel="noopener noreferrer"
          class="icon-btn h-[34px] w-[34px]"
          aria-label="GitHub · ice-a"
          title="GitHub · ice-a"
        >
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor" aria-hidden="true">
            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
          </svg>
        </a>
        <a
          href="https://github.com/ice-a/chuhai-kit"
          target="_blank"
          rel="noopener noreferrer"
          class="icon-btn h-[34px] w-[34px]"
          aria-label="项目仓库 ice-a/chuhai-kit"
          title="项目仓库 · ice-a/chuhai-kit"
        >
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m16 18 6-6-6-6" />
            <path d="m8 6-6 6 6 6" />
          </svg>
        </a>
        <a
          href="https://020417.xyz"
          target="_blank"
          rel="noopener noreferrer"
          class="icon-btn h-[34px] w-[34px]"
          aria-label="博客 020417.xyz"
          title="博客 · 020417.xyz"
        >
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18" />
            <path d="M12 3a14 14 0 0 1 0 18" />
            <path d="M12 3a14 14 0 0 0 0 18" />
          </svg>
        </a>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { Bookmark, Moon, Sun } from 'lucide-vue-next'

const { isDark, toggleTheme } = useSmsTheme()
const { total: favTotal, load: loadFavorites } = useFavorites()
const { openDrawer } = useFavoritesUI()

onMounted(() => {
  loadFavorites()
})
</script>
