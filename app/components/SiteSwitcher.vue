<script setup lang="ts">
type SiteKey = 'esim' | 'sms' | 'vps' | 'cards'

const props = defineProps<{ current: SiteKey }>()

const items = [
  {
    key: 'esim',
    label: 'eSIM 全网汇总',
    desc: '流量 · 短信 · 通话',
    href: '/esim',
    color: '#007aff',
    text: '#0062cc',
    textDark: '#409cff',
  },
  {
    key: 'sms',
    label: '接码雷达',
    desc: '国外付费 · 国内 · 免费公开',
    href: '/sms',
    color: '#34c759',
    text: '#248a3d',
    textDark: '#30db5b',
  },
  {
    key: 'vps',
    label: '便宜 VPS 全网汇总',
    desc: '国际 · 亚洲优化 · 大厂云',
    href: '/vps',
    color: '#ff9500',
    text: '#b25000',
    textDark: '#ffb340',
  },
  {
    key: 'cards',
    label: '港卡 / 国际卡汇总',
    desc: '港卡 · 虚拟银行 · U 卡',
    href: '/cards',
    color: '#af52de',
    text: '#8944ab',
    textDark: '#da8fff',
  },
] as const

const track = ref<HTMLElement | null>(null)
const scrollable = ref(false)
const atStart = ref(true)
const atEnd = ref(false)

function updateScroll() {
  const t = track.value
  if (!t) return
  scrollable.value = t.scrollWidth > t.clientWidth + 1
  atStart.value = t.scrollLeft <= 1
  atEnd.value = t.scrollLeft + t.clientWidth >= t.scrollWidth - 1
}

onMounted(() => {
  const t = track.value
  if (!t) return
  updateScroll()
  const a = t.querySelector<HTMLElement>('.sw-item.on')
  if (a && scrollable.value) {
    const tRect = t.getBoundingClientRect()
    const aRect = a.getBoundingClientRect()
    t.scrollLeft += aRect.left - tRect.left - (tRect.width - aRect.width) / 2
    updateScroll()
  }
  window.addEventListener('resize', updateScroll)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateScroll)
})
</script>

<template>
  <nav class="site-switcher" aria-label="子站导航">
    <div
      ref="track"
      class="sw-track"
      :class="{ scrollable, 'at-start': atStart, 'at-end': atEnd }"
      @scroll.passive="updateScroll"
    >
      <NuxtLink
        v-for="item in items"
        :key="item.key"
        class="sw-item"
        :class="{ on: item.key === props.current }"
        :to="item.href"
        :style="{
          '--sw-accent': item.color,
          '--sw-accent-text': item.text,
          '--sw-accent-text-dark': item.textDark,
        }"
        :title="`${item.label} · ${item.desc}`"
        :aria-current="item.key === props.current ? 'page' : undefined"
      >
        <span class="sw-dot" aria-hidden="true"></span>
        <span>{{ item.label }}</span>
      </NuxtLink>
      <NuxtLink class="sw-item sw-home" to="/" title="出海补给站首页 · 全部工具入口">
        <svg
          class="sw-home-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
          <path d="m3 8 9 5 9-5" />
          <path d="M12 13v8" />
        </svg>
        <span>出海补给站首页</span>
      </NuxtLink>
    </div>
  </nav>
</template>

<style scoped>
.site-switcher {
  --sw-text: #1d1d1f;
  --sw-dim: rgba(60, 60, 67, 0.68);
  --sw-hover: rgba(0, 0, 0, 0.05);
  --sw-accent: #8e8e93;
  --sw-accent-text: var(--sw-text);
  --sw-accent-text-dark: var(--sw-text);
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 auto;
  min-width: 0;
  font-family:
    -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', 'Helvetica Neue',
    'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', sans-serif;
}

[data-theme='dark'] .site-switcher,
html.dark .site-switcher {
  --sw-text: #f5f5f7;
  --sw-dim: rgba(235, 235, 245, 0.62);
  --sw-hover: rgba(255, 255, 255, 0.08);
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

.site-switcher a:focus-visible {
  outline: 2px solid #007aff;
  outline-offset: 2px;
}

.sw-track {
  display: flex;
  align-items: center;
  gap: 2px;
  min-width: 0;
}

.sw-track.scrollable {
  mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 16px), transparent 100%);
  -webkit-mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 16px), transparent 100%);
}

.sw-track.scrollable:not(.at-start) {
  mask-image: linear-gradient(90deg, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%);
  -webkit-mask-image: linear-gradient(
    90deg,
    transparent 0,
    #000 16px,
    #000 calc(100% - 16px),
    transparent 100%
  );
}

.sw-track.scrollable.at-end {
  mask-image: linear-gradient(90deg, transparent 0, #000 16px, #000 100%);
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 16px, #000 100%);
}

.sw-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 10px;
  border-radius: 999px;
  color: var(--sw-dim);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  transition:
    color 0.16s ease,
    background 0.16s ease;
}

.sw-item:hover {
  color: var(--sw-text);
  background: var(--sw-hover);
}

.sw-item.on {
  color: var(--sw-accent-text);
  background: color-mix(in srgb, var(--sw-accent) 14%, transparent);
  font-weight: 600;
}

[data-theme='dark'] .sw-item.on,
html.dark .sw-item.on {
  color: var(--sw-accent-text-dark);
  background: color-mix(in srgb, var(--sw-accent) 20%, transparent);
}

.sw-dot {
  width: 6px;
  height: 6px;
  flex: none;
  border-radius: 50%;
  background: var(--sw-accent);
}

.sw-home-icon {
  width: 14px;
  height: 14px;
  flex: none;
  color: var(--sw-dim);
  transition: color 0.16s ease;
}

.sw-home:hover .sw-home-icon {
  color: var(--sw-text);
}

@media (max-width: 1023px) {
  .site-switcher {
    width: 100%;
  }

  .sw-track {
    width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
    scroll-snap-type: x proximity;
  }

  .sw-track::-webkit-scrollbar {
    display: none;
  }

  .sw-item {
    scroll-snap-align: center;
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
