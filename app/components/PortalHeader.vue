<script setup lang="ts">
const { theme, toggle } = useAppTheme()
const { total: favTotal, load: loadFavorites } = useFavorites()
const { openDrawer } = useFavoritesUI()
const mounted = ref(false)

onMounted(() => {
  loadFavorites()
  mounted.value = true
})

function scrollToTop() {
  if (window.location.pathname === '/') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}
</script>

<template>
  <header class="nav">
    <div class="nav-in">
      <NuxtLink class="brand" to="/" aria-label="出海补给站 首页" @click="scrollToTop">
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
      <SiteSwitcher />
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
  </header>
</template>

<style scoped>
.nav {
  position: sticky;
  top: 0;
  z-index: 60;
  padding: 10px clamp(12px, 3vw, 24px);
  background: transparent;
  pointer-events: none;
}

.nav-in {
  width: 100%;
  max-width: 1120px;
  height: 56px;
  margin-inline: auto;
  padding: 0 10px 0 14px;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
  border-radius: 999px;
  background: var(--apple-material);
  backdrop-filter: var(--apple-blur);
  -webkit-backdrop-filter: var(--apple-blur);
  border: 0.5px solid var(--apple-glass-border);
  box-shadow: var(--apple-glass-shadow), var(--apple-glass-highlight);
  pointer-events: auto;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex: none;
  justify-self: start;
  min-width: 0;
  color: inherit;
  text-decoration: none;
}

.nav-in :deep(.site-switcher) {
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
  line-height: 1.15;
  min-width: 0;
}

.brand-name {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  white-space: nowrap;
}

.brand-sub {
  margin-top: 2px;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.18em;
  color: var(--apple-label-3);
  white-space: nowrap;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
  justify-self: end;
}

.icon-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 0;
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
  cursor: pointer;
  transition:
    color 0.16s ease,
    background 0.16s ease;
}

.icon-btn:hover {
  color: var(--apple-label);
  background: color-mix(in srgb, var(--apple-label) 10%, transparent);
}

.icon-btn svg {
  width: 16px;
  height: 16px;
}

.fav-count {
  position: absolute;
  top: -3px;
  right: -3px;
  display: grid;
  place-items: center;
  min-width: 15px;
  height: 15px;
  padding: 0 3px;
  border-radius: 999px;
  background: var(--apple-red);
  color: #fff;
  font-size: 9px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  box-shadow: 0 0 0 1.5px var(--apple-bg-elevated);
}

@media (max-width: 1023px) {
  .nav {
    padding: 8px 12px;
  }

  .nav-in {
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

  .nav-actions {
    order: 2;
    margin-left: auto;
  }

  .nav-in :deep(.site-switcher) {
    order: 3;
    flex: 1 0 100%;
    width: 100%;
  }
}

@media (max-width: 420px) {
  .brand-sub {
    display: none;
  }

  .nav-actions {
    gap: 6px;
  }

  .icon-btn {
    width: 30px;
    height: 30px;
  }
}

@media (max-width: 340px) {
  .brand-text {
    display: none;
  }
}
</style>
