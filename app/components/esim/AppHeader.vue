<script setup lang="ts">
import { formatDateTime } from '~/lib/esim/catalog'

const props = defineProps<{
  lastChecked: string
  lastRefreshAt?: string
}>()

const { theme, toggle } = useEsimTheme()
const mounted = ref(false)

const checkTitle = computed(() => {
  if (!props.lastRefreshAt) return `最近核查：${props.lastChecked}`
  return `最近核查：${formatDateTime(props.lastRefreshAt)}（Asia/Shanghai）`
})

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  mounted.value = true
})
</script>

<template>
  <header class="site-header">
    <div class="container header-inner">
      <a href="#" class="brand" aria-label="eSIM 全网汇总 首页" @click.prevent="scrollToTop">
        <span class="brand-mark">
          <EsimAppIcon name="wifi" />
        </span>
        <span class="brand-text">
          <strong>eSIM 全网汇总</strong>
          <small>流量 · 短信 · 通话</small>
        </span>
      </a>

      <div class="header-actions">
        <NuxtLink class="portal-link" to="/" title="返回出海补给站首页">
          <EsimAppIcon name="layers" />
          <span>出海补给站</span>
        </NuxtLink>
        <span class="check-pill" :title="checkTitle">
          <span class="pulse-dot" aria-hidden="true"></span>
          <span class="check-label">每日自动核查</span>
          <span class="check-date">{{ props.lastChecked }}</span>
        </span>
        <button
          class="icon-btn theme-btn"
          type="button"
          :aria-label="theme === 'dark' ? '切换到浅色主题' : '切换到深色主题'"
          :title="theme === 'dark' ? '切换到浅色主题' : '切换到深色主题'"
          @click="toggle"
        >
          <EsimAppIcon :name="mounted && theme === 'dark' ? 'sun' : 'moon'" />
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 60;
  height: var(--header-h);
  background: var(--material);
  backdrop-filter: var(--apple-blur, saturate(180%) blur(20px));
  -webkit-backdrop-filter: var(--apple-blur, saturate(180%) blur(20px));
  border-bottom: 0.5px solid var(--border);
}

.header-inner {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  border-radius: 12px;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 9px;
  color: #fff;
  font-size: 18px;
  background: linear-gradient(180deg, #4da2ff 0%, #007aff 100%);
  box-shadow: 0 4px 12px -4px rgba(0, 122, 255, 0.55);
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
  min-width: 0;
}

.brand-text strong {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  white-space: nowrap;
}

.brand-text small {
  font-size: 11px;
  color: var(--text-3);
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}

.portal-link,
.check-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  background: var(--bg-soft);
  color: var(--text-2);
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  transition:
    color 0.16s ease,
    background 0.16s ease;
}

.portal-link:hover {
  color: var(--text);
  background: color-mix(in srgb, var(--text) 10%, transparent);
}

.portal-link .app-icon {
  font-size: 14px;
}

.pulse-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--ok);
  animation: esim-pulse-ring 2.4s ease-out infinite;
}

.check-date {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-3);
  font-variant-numeric: tabular-nums;
}

.theme-btn {
  font-size: 16px;
}

@media (max-width: 640px) {
  .brand-text small {
    display: none;
  }
  .check-label {
    display: none;
  }
  .check-pill {
    padding: 0 10px;
  }
  .portal-link span {
    display: none;
  }
  .portal-link {
    padding: 0 10px;
  }
}

@media (max-width: 380px) {
  .check-pill {
    display: none;
  }
}
</style>
