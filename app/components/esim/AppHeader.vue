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

onMounted(() => {
  mounted.value = true
})
</script>

<template>
  <header class="site-header">
    <div class="header-inner">
      <NuxtLink class="brand" to="/" aria-label="返回出海补给站首页">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
            <path d="m3 8 9 5 9-5" />
            <path d="M12 13v8" />
          </svg>
        </span>
        <span class="brand-text">
          <strong>出海补给站</strong>
          <small>CHUHAI SUPPLY</small>
        </span>
      </NuxtLink>

      <SiteSwitcher current="esim" />

      <div class="header-actions">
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
  padding: 10px clamp(12px, 3vw, 24px);
  background: transparent;
  pointer-events: none;
}

.header-inner {
  max-width: var(--max-w);
  height: var(--header-h);
  margin: auto;
  padding: 0 10px 0 14px;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
  border-radius: 999px;
  background: var(--material);
  backdrop-filter: saturate(180%) blur(24px);
  -webkit-backdrop-filter: saturate(180%) blur(24px);
  border: 0.5px solid var(--glass-border);
  box-shadow: var(--glass-shadow), var(--glass-highlight);
  pointer-events: auto;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex: none;
  justify-self: start;
  min-width: 0;
  border-radius: 12px;
}

.header-inner :deep(.site-switcher) {
  justify-self: center;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  flex: none;
  border-radius: 9px;
  color: #fff;
  background: linear-gradient(180deg, #5ac8fa 0%, #007aff 55%, #5856d6 100%);
  box-shadow: 0 4px 12px -4px rgba(88, 86, 214, 0.55);
}

.brand-mark svg {
  width: 17px;
  height: 17px;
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
  margin-top: 2px;
  font-size: 9px;
  font-weight: 600;
  color: var(--text-3);
  letter-spacing: 0.18em;
  white-space: nowrap;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
  justify-self: end;
}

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

@media (max-width: 1160px) {
  .check-pill {
    display: none;
  }
}

@media (max-width: 1023px) {
  .header-inner {
    display: flex;
    flex-wrap: wrap;
    height: auto;
    min-height: 52px;
    padding: 8px 10px 8px 12px;
    gap: 6px 10px;
    border-radius: 24px;
  }
  .brand {
    order: 1;
  }
  .header-actions {
    order: 2;
    margin-left: auto;
  }
  .header-inner :deep(.site-switcher) {
    order: 3;
    flex: 1 0 100%;
    width: 100%;
  }
}

@media (max-width: 640px) {
  .site-header {
    padding: 8px 12px;
  }
}
</style>
