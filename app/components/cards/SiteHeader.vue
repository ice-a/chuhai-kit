<script setup lang="ts">
defineProps<{
  stats: { key: string; label: string; count: number }[]
  updatedAt: string
  inviteCount: number
}>()

const data = useCardsData()
const { theme, toggle } = useAppTheme()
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

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  mounted.value = true
})
</script>

<template>
  <header class="site-head">
    <div class="nav">
      <div class="nav-in">
        <a class="brand" href="#top" aria-label="港卡 / 国际卡汇总 首页" @click.prevent="scrollToTop">
          <span class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2.5" y="5" width="19" height="14" rx="3" />
              <path d="M2.5 10h19" />
              <path d="M6.5 15h4" />
            </svg>
          </span>
          <span class="brand-name">港卡 / 国际卡汇总</span>
        </a>
        <SiteSwitcher current="cards" />
        <div class="nav-actions">
          <NuxtLink class="nav-link" to="/" title="返回出海补给站首页">出海补给站</NuxtLink>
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
        </div>
      </div>
    </div>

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
  </header>
</template>
