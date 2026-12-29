<script setup lang="ts">
defineProps<{
  stats: { key: string; label: string; count: number }[]
  updatedAt: string
  inviteCount: number
}>()

const data = useCardsData()
const { theme, toggle } = useAppTheme()
const { total: favTotal, load: loadFavorites } = useFavorites()
const { openDrawer } = useFavoritesUI()
const mounted = ref(false)

const ICONS: Record<string, string> = {
  all: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  hk: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/><path d="M6.5 15h4"/>',
  virtual: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M11 18.5h2"/>',
  sg: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/>',
  cn: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/><path d="M6.5 14.5h3"/>',
  u: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H18a2 2 0 0 1 2 2v1"/><rect x="3" y="7.5" width="18" height="11.5" rx="2.5"/><path d="M16 13.5h.01"/>',
}

function statIcon(key: string): string {
  return ICONS[key] ?? ICONS.all ?? ''
}

onMounted(() => {
  mounted.value = true
  loadFavorites()
})
</script>

<template>
  <header class="site-head">
    <div class="nav">
      <div class="nav-in">
        <NuxtLink class="brand" to="/" aria-label="返回出海补给站首页">
          <span class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
              <path d="m3 8 9 5 9-5" />
              <path d="M12 13v8" />
            </svg>
          </span>
          <span class="brand-text">
            <span class="brand-name">出海补给站</span>
            <span class="brand-sub">CHUHAI SUPPLY</span>
          </span>
        </NuxtLink>
        <SiteSwitcher current="cards" />
        <div class="nav-actions">
          <button
            class="icon-btn list-btn"
            type="button"
            :aria-label="`我的清单（${favTotal}）`"
            :title="`我的清单（${favTotal}）`"
            @click="openDrawer"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" />
            </svg>
            <span v-if="favTotal > 0" class="fav-count">{{ favTotal > 99 ? '99+' : favTotal }}</span>
          </button>
          <button
            class="icon-btn"
            type="button"
            :aria-label="theme === 'dark' ? '切换到浅色主题' : '切换到深色主题'"
            :title="theme === 'dark' ? '切换到浅色主题' : '切换到深色主题'"
            @click="toggle"
          >
            <svg
              v-if="mounted && theme === 'dark'"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </svg>
            <svg
              v-else
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
            </svg>
          </button>
          <a
            class="icon-btn gh-btn"
            href="https://github.com/ice-a"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub · ice-a"
            title="GitHub · ice-a"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
            </svg>
          </a>
          <a
            class="icon-btn repo-btn"
            href="https://github.com/ice-a/chuhai-kit"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="项目仓库 ice-a/chuhai-kit"
            title="项目仓库 · ice-a/chuhai-kit"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m16 18 6-6-6-6" />
              <path d="m8 6-6 6 6 6" />
            </svg>
          </a>
          <a
            class="icon-btn blog-btn"
            href="https://020417.xyz"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="博客 020417.xyz"
            title="博客 · 020417.xyz"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18" />
              <path d="M12 3a14 14 0 0 1 0 18" />
              <path d="M12 3a14 14 0 0 0 0 18" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  </header>

  <div id="top" class="hero">
      <div class="hero-in">
        <span class="hero-eyebrow">
          <span class="dot" aria-hidden="true"></span>
          人工整理 · 更新于 {{ updatedAt }} · {{ inviteCount }} 个邀请码
        </span>
        <h1 class="hero-title">港卡 / <span class="grad">国际卡汇总</span></h1>
        <p class="hero-sub">{{ data.meta.subtitle }}</p>

        <div class="stats">
          <div v-for="s in stats" :key="s.key" class="stat">
            <span class="stat-icon" :class="`tone-${s.key}`" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                v-html="statIcon(s.key)"
              />
            </span>
            <span class="stat-body">
              <b>{{ s.count }}</b>
              <span>{{ s.label }}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
</template>
