<script setup lang="ts">
type SiteKey = 'esim' | 'sms' | 'vps' | 'cards'

const props = defineProps<{ current: SiteKey }>()

const items = [
  {
    key: 'esim',
    label: 'eSIM',
    full: 'eSIM 全网汇总',
    desc: '流量 · 短信 · 通话',
    href: '/esim',
    color: '#007aff',
  },
  {
    key: 'sms',
    label: '接码',
    full: '接码雷达',
    desc: '国外付费 · 国内 · 免费公开',
    href: '/sms',
    color: '#34c759',
  },
  {
    key: 'vps',
    label: 'VPS',
    full: '便宜 VPS 全网汇总',
    desc: '国际 · 亚洲优化 · 大厂云',
    href: '/vps',
    color: '#ff9500',
  },
  {
    key: 'cards',
    label: '港卡',
    full: '港卡 / 国际卡汇总',
    desc: '港卡 · 虚拟银行 · U 卡',
    href: '/cards',
    color: '#af52de',
  },
] as const

const currentItem = computed(() => items.find((item) => item.key === props.current) ?? items[0])

const open = ref(false)
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const route = useRoute()

function onDocumentClick(event: MouseEvent) {
  if (!open.value) return
  if (root.value && !root.value.contains(event.target as Node)) open.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) {
    open.value = false
    trigger.value?.focus()
  }
}

watch(
  () => route.fullPath,
  () => {
    open.value = false
  },
)

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <nav ref="root" class="site-switcher" aria-label="切换到其他子站">
    <button
      ref="trigger"
      type="button"
      class="sw-trigger"
      :aria-expanded="open"
      aria-haspopup="menu"
      aria-controls="site-switcher-menu"
      :title="`切换到其他子站（当前：${currentItem.full}）`"
      @click="open = !open"
    >
      <svg
        class="sw-swap"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.9"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M7 4 3 8l4 4" />
        <path d="M3 8h14" />
        <path d="m17 20 4-4-4-4" />
        <path d="M21 16H7" />
      </svg>
      <span class="sw-label">切换到其他</span>
      <svg
        class="sw-chevron"
        :class="{ open }"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>

    <Transition name="sw-pop">
      <div v-if="open" id="site-switcher-menu" class="sw-menu" role="menu">
        <span class="sw-menu-title">切换到其他子站</span>
        <NuxtLink
          v-for="item in items"
          :key="item.key"
          class="sw-menu-item"
          :class="{ on: item.key === current }"
          :to="item.href"
          role="menuitem"
          :aria-current="item.key === current ? 'page' : undefined"
          @click="open = false"
        >
          <span class="sw-dot" :style="{ background: item.color }" aria-hidden="true"></span>
          <span class="sw-menu-text">
            <b>{{ item.full }}</b>
            <small>{{ item.desc }}</small>
          </span>
          <svg
            v-if="item.key === current"
            class="sw-check"
            :style="{ color: item.color }"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m5 12 4.5 4.5L19 7" />
          </svg>
        </NuxtLink>
        <div class="sw-divider" role="separator"></div>
        <NuxtLink class="sw-menu-item sw-home" to="/" role="menuitem" @click="open = false">
          <span class="sw-home-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
              <path d="m3 8 9 5 9-5" />
              <path d="M12 13v8" />
            </svg>
          </span>
          <span class="sw-menu-text">
            <b>出海补给站首页</b>
            <small>全部工具入口</small>
          </span>
        </NuxtLink>
      </div>
    </Transition>
  </nav>
</template>

<style scoped>
.site-switcher {
  --sw-text: #000000;
  --sw-dim: rgba(60, 60, 67, 0.68);
  --sw-bg: rgba(118, 118, 128, 0.12);
  --sw-hover: rgba(0, 0, 0, 0.05);
  --sw-active-soft: rgba(0, 122, 255, 0.1);
  --sw-menu-bg: #ffffff;
  --sw-menu-border: rgba(60, 60, 67, 0.12);
  --sw-menu-shadow: 0 2px 8px rgba(0, 0, 0, 0.06), 0 16px 40px -12px rgba(0, 0, 0, 0.22);
  position: relative;
  display: inline-flex;
  align-items: center;
  flex: none;
  font-family:
    -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'Helvetica Neue',
    'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', sans-serif;
}

[data-theme='dark'] .site-switcher,
html.dark .site-switcher {
  --sw-text: #ffffff;
  --sw-dim: rgba(235, 235, 245, 0.62);
  --sw-bg: rgba(118, 118, 128, 0.24);
  --sw-hover: rgba(255, 255, 255, 0.08);
  --sw-active-soft: rgba(10, 132, 255, 0.18);
  --sw-menu-bg: #2c2c2e;
  --sw-menu-border: rgba(84, 84, 88, 0.6);
  --sw-menu-shadow: 0 2px 10px rgba(0, 0, 0, 0.45), 0 24px 48px -16px rgba(0, 0, 0, 0.7);
}

.site-switcher *,
.site-switcher *::before,
.site-switcher *::after {
  box-sizing: border-box;
}

.site-switcher a {
  color: inherit;
  text-decoration: none;
}

.site-switcher button {
  font: inherit;
  color: inherit;
  border: 0;
  background: none;
  padding: 0;
  cursor: pointer;
}

.site-switcher a:focus-visible,
.site-switcher button:focus-visible {
  outline: 2px solid #007aff;
  outline-offset: 2px;
}

.site-switcher .sw-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  background: var(--sw-bg);
  color: var(--sw-text);
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  transition: background 0.16s ease;
}

.site-switcher .sw-trigger:hover {
  background: var(--sw-hover);
}

.sw-swap {
  width: 14px;
  height: 14px;
  flex: none;
  color: var(--sw-dim);
}

.sw-chevron {
  width: 13px;
  height: 13px;
  flex: none;
  color: var(--sw-dim);
  transition: transform 0.18s ease;
}

.sw-chevron.open {
  transform: rotate(180deg);
}

.sw-menu {
  position: absolute;
  top: calc(100% + 10px);
  left: 50%;
  transform: translateX(-50%);
  z-index: 80;
  width: 248px;
  max-width: calc(100vw - 24px);
  padding: 6px;
  border-radius: 16px;
  background: var(--sw-menu-bg);
  border: 0.5px solid var(--sw-menu-border);
  box-shadow: var(--sw-menu-shadow);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sw-menu-title {
  padding: 6px 10px 4px;
  color: var(--sw-dim);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.sw-menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: 10px;
  color: var(--sw-text);
  transition: background 0.14s ease;
}

.sw-menu-item:hover {
  background: var(--sw-hover);
}

.sw-menu-item.on {
  background: var(--sw-active-soft);
}

.sw-dot {
  width: 6px;
  height: 6px;
  flex: none;
  border-radius: 50%;
}

.sw-menu-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
  line-height: 1.25;
}

.sw-menu-text b {
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.sw-menu-text small {
  margin-top: 2px;
  color: var(--sw-dim);
  font-size: 11.5px;
}

.sw-check {
  width: 15px;
  height: 15px;
  flex: none;
}

.sw-divider {
  height: 0.5px;
  margin: 4px 6px;
  background: var(--sw-menu-border);
}

.sw-home-icon {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  flex: none;
  border-radius: 8px;
  background: var(--sw-bg);
  color: var(--sw-dim);
}

.sw-home-icon svg {
  width: 14px;
  height: 14px;
}

.sw-pop-enter-active,
.sw-pop-leave-active {
  transition:
    opacity 0.14s ease,
    transform 0.14s ease;
}

.sw-pop-enter-from,
.sw-pop-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-4px) scale(0.98);
}

@media (max-width: 639px) {
  .sw-label {
    display: none;
  }

  .site-switcher .sw-trigger {
    padding: 0 10px;
    gap: 5px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .site-switcher *,
  .site-switcher *::before,
  .site-switcher *::after {
    transition-duration: 0.01ms !important;
  }
}
</style>
