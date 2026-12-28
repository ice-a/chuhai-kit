<script setup lang="ts">
defineProps<{
  stats: { key: string; label: string; count: number }[]
}>()

const data = useVpsDeals()
const { theme, toggle } = useVpsTheme()
const mounted = ref(false)

const ICONS: Record<string, string> = {
  all: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  cheap:
    '<path d="M20.6 13.4 12 22l-9-9V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
  asia: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/>',
  cloud: '<path d="M17.5 19a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.3 9.5 4.5 4.5 0 0 0 7 19h10.5Z"/>',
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
        <a class="brand" href="#top" aria-label="便宜 VPS 全网汇总 首页" @click.prevent="scrollToTop">
          <span class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="7" rx="2" />
              <rect x="3" y="13" width="18" height="7" rx="2" />
              <path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6" />
            </svg>
          </span>
          <span class="brand-name">便宜 VPS 汇总</span>
        </a>
        <SiteSwitcher current="vps" />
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
          每日自动核查 · 价格核查于 {{ data.updatedAt }}
        </span>
        <h1 class="hero-title">便宜 VPS <span class="grad">全网汇总</span></h1>
        <p class="hero-sub">{{ data.intro.lead }} {{ data.intro.note }}</p>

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
