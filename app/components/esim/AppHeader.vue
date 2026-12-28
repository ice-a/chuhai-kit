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
    <div class="container header-inner">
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
  background: linear-gradient(180deg, #5ac8fa 0%, #007aff 55%, #5856d6 100%);
  box-shadow: 0 4px 12px -4px rgba(88, 86, 214, 0.55);
}

.brand-mark svg {
  width: 18px;
  height: 18px;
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

@media (max-width: 640px) {
  .check-pill {
    display: none;
  }
}
</style>
