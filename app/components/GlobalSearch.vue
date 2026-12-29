<script setup lang="ts">
import type { SiteKey } from '~/lib/portal/parse'
import { SITE_KEYS, SITE_META } from '~/lib/portal/sites'

interface SearchEntry {
  site: SiteKey
  id: string
  name: string
  subtitle: string
  keywords: string
  category: string
  url: string
  query: string
  badge: string
  meta: string
}

const { open, openSearch, closeSearch, toggleSearch } = useGlobalSearch()
const { openDrawer } = useFavoritesUI()
const router = useRouter()
const config = useRuntimeConfig()

const index = ref<SearchEntry[] | null>(null)
const loading = ref(false)
const loadError = ref(false)
const query = ref('')
const activeIndex = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)

const hotQueries = ['Airalo', '5SIM', 'RackNerd', '汇丰', '0 年费', '支付宝']
const siteOrder: Record<SiteKey, number> = { esim: 0, sms: 1, vps: 2, cards: 3 }

async function loadIndex() {
  if (index.value || loading.value) return
  loading.value = true
  loadError.value = false
  try {
    const base = config.app.baseURL || '/'
    const response = await fetch(`${base}data/portal/search-index.json`)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = (await response.json()) as { items?: SearchEntry[] }
    index.value = Array.isArray(data.items) ? data.items : []
  } catch {
    loadError.value = true
  } finally {
    loading.value = false
  }
}

const results = computed<SearchEntry[]>(() => {
  const list = index.value
  if (!list) return []
  const q = query.value.trim().toLowerCase()
  if (!q) return []
  const terms = q.split(/\s+/).filter(Boolean)
  const scored: Array<{ entry: SearchEntry; score: number }> = []
  for (const entry of list) {
    const name = entry.name.toLowerCase()
    const haystack = [
      entry.name,
      entry.subtitle,
      entry.keywords,
      entry.category,
      entry.badge,
      entry.meta,
      SITE_META[entry.site].label,
      SITE_META[entry.site].short,
    ]
      .join(' ')
      .toLowerCase()
    if (!terms.every((term) => haystack.includes(term))) continue
    let score = 0
    if (name === q) score += 120
    else if (name.startsWith(q)) score += 80
    else if (name.includes(q)) score += 50
    if (terms.every((term) => name.includes(term))) score += 20
    if (entry.subtitle.toLowerCase().includes(q)) score += 15
    if (entry.keywords.toLowerCase().includes(q)) score += 8
    scored.push({ entry, score })
  }
  scored.sort(
    (a, b) =>
      b.score - a.score ||
      siteOrder[a.entry.site] - siteOrder[b.entry.site] ||
      a.entry.name.localeCompare(b.entry.name, 'zh-CN'),
  )
  return scored.slice(0, 40).map((item) => item.entry)
})

const activeEntry = computed(() => results.value[activeIndex.value] ?? null)

watch(query, () => {
  activeIndex.value = 0
})

watch(activeIndex, (value) => {
  if (!import.meta.client) return
  document.getElementById(`global-search-result-${value}`)?.scrollIntoView({ block: 'nearest' })
})

watch(open, async (value) => {
  if (!import.meta.client) return
  document.body.style.overflow = value ? 'hidden' : ''
  if (value) {
    query.value = ''
    activeIndex.value = 0
    await loadIndex()
    await nextTick()
    inputRef.value?.focus()
  }
})

function go(entry: SearchEntry) {
  closeSearch()
  router.push({ path: SITE_META[entry.site].href, query: { q: entry.query } })
}

function goSite(site: SiteKey) {
  closeSearch()
  router.push(SITE_META[site].href)
}

function goChangelog() {
  closeSearch()
  router.push('/changelog')
}

function openFavorites() {
  closeSearch()
  openDrawer()
}

function onInputKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (results.value.length) activeIndex.value = (activeIndex.value + 1) % results.value.length
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (results.value.length) {
      activeIndex.value = (activeIndex.value - 1 + results.value.length) % results.value.length
    }
  } else if (event.key === 'Enter') {
    event.preventDefault()
    if (activeEntry.value) go(activeEntry.value)
  } else if (event.key === 'Escape') {
    event.preventDefault()
    closeSearch()
  }
}

function onGlobalKeydown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    toggleSearch()
    return
  }
  if (event.key === 'Escape' && open.value) {
    event.preventDefault()
    closeSearch()
  }
}

onMounted(() => window.addEventListener('keydown', onGlobalKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
  if (import.meta.client) document.body.style.overflow = ''
})
</script>

<template>
  <button
    type="button"
    class="search-fab"
    aria-label="全局搜索（⌘K）"
    title="全局搜索（⌘K）"
    @click="openSearch"
  >
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
    <span class="fab-label">搜索</span>
    <kbd class="fab-kbd">⌘K</kbd>
  </button>

  <Teleport to="body">
    <Transition name="search-modal">
      <div
        v-if="open"
        class="search-overlay"
        role="dialog"
        aria-modal="true"
        aria-label="全局搜索"
        @click.self="closeSearch"
      >
        <div class="search-panel">
          <div class="search-top">
            <svg class="search-top-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              ref="inputRef"
              v-model="query"
              type="search"
              autocomplete="off"
              spellcheck="false"
              placeholder="搜索 eSIM / 接码 / VPS / 港卡…"
              aria-label="搜索全部站点"
              role="combobox"
              aria-expanded="true"
              aria-controls="global-search-results"
              @keydown="onInputKeydown"
            />
            <kbd class="esc-kbd">Esc</kbd>
            <button type="button" class="search-close" aria-label="关闭搜索" @click="closeSearch">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div id="global-search-results" class="search-body" role="listbox">
            <template v-if="!query.trim()">
              <div class="quick-section">
                <p class="section-label">快捷入口</p>
                <div class="quick-grid">
                  <button
                    v-for="site in SITE_KEYS"
                    :key="site"
                    type="button"
                    class="quick-site"
                    :style="{ '--site-color': SITE_META[site].color, '--site-soft': SITE_META[site].soft }"
                    @click="goSite(site)"
                  >
                    <span class="quick-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" v-html="SITE_META[site].icon" />
                    </span>
                    <span class="quick-text">
                      <b>{{ SITE_META[site].short }}</b>
                      <small>{{ SITE_META[site].label }}</small>
                    </span>
                  </button>
                  <button type="button" class="quick-site quick-plain" @click="goChangelog">
                    <span class="quick-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                        <path d="M3 3v5h5" />
                        <path d="M12 7v5l3 2" />
                      </svg>
                    </span>
                    <span class="quick-text">
                      <b>更新日志</b>
                      <small>每日数据变化</small>
                    </span>
                  </button>
                  <button type="button" class="quick-site quick-plain" @click="openFavorites">
                    <span class="quick-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" />
                      </svg>
                    </span>
                    <span class="quick-text">
                      <b>我的清单</b>
                      <small>收藏与导出</small>
                    </span>
                  </button>
                </div>
              </div>

              <div class="quick-section">
                <p class="section-label">试试搜索</p>
                <div class="hot-list">
                  <button
                    v-for="hot in hotQueries"
                    :key="hot"
                    type="button"
                    class="hot-chip"
                    @click="query = hot"
                  >
                    {{ hot }}
                  </button>
                </div>
              </div>

              <p class="search-hint">
                输入关键词，一次搜索 4 个站点的 {{ index?.length ?? '…' }} 个条目；支持空格分隔多个关键词。
              </p>
            </template>

            <template v-else>
              <div v-if="loading" class="search-state">正在加载索引…</div>
              <div v-else-if="loadError" class="search-state">
                搜索索引加载失败，请刷新页面重试。
              </div>
              <div v-else-if="!results.length" class="search-state">
                <b>没有找到匹配的条目</b>
                <span>换个关键词，或试试「Airalo」「5SIM」「RackNerd」「汇丰」。</span>
              </div>
              <template v-else>
                <div
                  v-for="(entry, i) in results"
                  :id="`global-search-result-${i}`"
                  :key="`${entry.site}:${entry.id}`"
                  class="result"
                  :class="{ active: i === activeIndex }"
                  role="option"
                  :aria-selected="i === activeIndex"
                  @mouseenter="activeIndex = i"
                  @click="go(entry)"
                >
                  <span
                    class="result-icon"
                    :style="{ '--site-color': SITE_META[entry.site].color, '--site-soft': SITE_META[entry.site].soft }"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" v-html="SITE_META[entry.site].icon" />
                  </span>
                  <span class="result-main">
                    <span class="result-line">
                      <b class="result-name">{{ entry.name }}</b>
                      <span class="result-badge">{{ entry.badge }}</span>
                      <span v-if="entry.meta" class="result-meta">{{ entry.meta }}</span>
                    </span>
                    <span class="result-sub">{{ entry.subtitle }}</span>
                  </span>
                  <span class="result-site">{{ SITE_META[entry.site].short }}</span>
                  <a
                    class="result-ext"
                    :href="entry.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    :title="`打开 ${entry.name} 官网`"
                    @click.stop
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M7 17 17 7M8 7h9v9" />
                    </svg>
                  </a>
                </div>
              </template>
            </template>
          </div>

          <footer class="search-foot">
            <span class="foot-keys">
              <kbd>↑</kbd><kbd>↓</kbd> 选择
              <kbd>↵</kbd> 跳转
              <kbd>Esc</kbd> 关闭
            </span>
            <span v-if="query.trim() && results.length" class="foot-count">
              {{ results.length }} 条结果
            </span>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.search-fab {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 55;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 42px;
  padding: 0 12px 0 14px;
  border: 0.5px solid var(--apple-glass-border);
  border-radius: 999px;
  background: var(--apple-material-strong);
  backdrop-filter: saturate(180%) blur(24px);
  -webkit-backdrop-filter: saturate(180%) blur(24px);
  box-shadow: var(--apple-glass-shadow), var(--apple-glass-highlight);
  color: var(--apple-label-2);
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition:
    transform 0.18s var(--apple-ease),
    color 0.16s ease,
    box-shadow 0.18s var(--apple-ease);
}

.search-fab:hover {
  color: var(--apple-label);
  transform: translateY(-1px);
  box-shadow: var(--apple-shadow-2);
}

.search-fab svg {
  width: 16px;
  height: 16px;
  flex: none;
}

.fab-kbd {
  padding: 1px 6px;
  border-radius: 6px;
  background: var(--apple-fill-3);
  color: var(--apple-label-3);
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 500;
  line-height: 1.5;
}

.search-overlay {
  position: fixed;
  inset: 0;
  z-index: 110;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: min(12vh, 96px) 12px 24px;
  background: rgba(0, 0, 0, 0.36);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.search-panel {
  display: flex;
  flex-direction: column;
  width: min(680px, 100%);
  max-height: min(72vh, 640px);
  border-radius: 20px;
  background: var(--apple-bg-elevated);
  border: 0.5px solid var(--apple-separator);
  box-shadow: var(--apple-shadow-2);
  overflow: hidden;
  color: var(--apple-label);
  font-family: var(--font-sans);
}

.search-top {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 12px 0 16px;
  border-bottom: 0.5px solid var(--apple-separator);
}

.search-top-icon {
  width: 18px;
  height: 18px;
  flex: none;
  color: var(--apple-label-3);
}

.search-top input {
  flex: 1;
  min-width: 0;
  height: 54px;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--apple-label);
  font-family: inherit;
  font-size: 16px;
}

.search-top input::placeholder {
  color: var(--apple-label-3);
}

.search-top input::-webkit-search-cancel-button {
  display: none;
}

.esc-kbd {
  flex: none;
  padding: 2px 7px;
  border-radius: 6px;
  background: var(--apple-fill-3);
  color: var(--apple-label-3);
  font-family: var(--font-mono);
  font-size: 10.5px;
  line-height: 1.5;
}

.search-close {
  display: none;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: none;
  border: 0;
  border-radius: 999px;
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
  cursor: pointer;
}

.search-close svg {
  width: 14px;
  height: 14px;
}

.search-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 8px;
  -webkit-overflow-scrolling: touch;
}

.section-label {
  margin: 6px 8px 8px;
  color: var(--apple-label-3);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.quick-section + .quick-section {
  margin-top: 14px;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}

.quick-site {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--apple-label);
  text-align: left;
  cursor: pointer;
  transition: background 0.14s ease;
}

.quick-site:hover {
  background: var(--apple-fill-3);
}

.quick-icon {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  flex: none;
  border-radius: 9px;
  background: var(--site-soft, var(--apple-fill-3));
  color: var(--site-color, var(--apple-label-2));
}

.quick-icon svg {
  width: 16px;
  height: 16px;
}

.quick-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.3;
}

.quick-text b {
  font-size: 13px;
  font-weight: 600;
}

.quick-text small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--apple-label-3);
  font-size: 11px;
}

.hot-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 0 8px;
}

.hot-chip {
  padding: 4px 11px;
  border: 0;
  border-radius: 999px;
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition:
    color 0.14s ease,
    background 0.14s ease;
}

.hot-chip:hover {
  color: var(--apple-label);
  background: var(--apple-fill-2);
}

.search-hint {
  margin: 16px 8px 8px;
  color: var(--apple-label-3);
  font-size: 11.5px;
  line-height: 1.6;
}

.search-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 44px 20px;
  color: var(--apple-label-3);
  font-size: 13px;
  text-align: center;
}

.search-state b {
  color: var(--apple-label);
  font-size: 14px;
  font-weight: 600;
}

.result {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.12s ease;
}

.result.active {
  background: var(--apple-fill-3);
}

.result-icon {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  flex: none;
  border-radius: 9px;
  background: var(--site-soft, var(--apple-fill-3));
  color: var(--site-color, var(--apple-label-2));
}

.result-icon svg {
  width: 16px;
  height: 16px;
}

.result-main {
  display: flex;
  flex-direction: column;
  gap: 1px;
  flex: 1;
  min-width: 0;
}

.result-line {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.result-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13.5px;
  font-weight: 600;
}

.result-badge {
  flex: none;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.5;
}

.result-meta {
  flex: none;
  color: var(--apple-label-3);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.result-sub {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--apple-label-3);
  font-size: 11.5px;
}

.result-site {
  flex: none;
  color: var(--apple-label-3);
  font-size: 11px;
  font-weight: 500;
}

.result-ext {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  flex: none;
  border-radius: 999px;
  color: var(--apple-label-3);
  transition:
    color 0.14s ease,
    background 0.14s ease;
}

.result-ext:hover {
  color: var(--apple-blue);
  background: var(--apple-fill-3);
}

.result-ext svg {
  width: 13px;
  height: 13px;
}

.search-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 14px;
  border-top: 0.5px solid var(--apple-separator);
  color: var(--apple-label-3);
  font-size: 11px;
}

.foot-keys {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.foot-keys kbd {
  padding: 1px 5px;
  border-radius: 5px;
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
  font-family: var(--font-mono);
  font-size: 10px;
  line-height: 1.5;
}

.foot-count {
  font-variant-numeric: tabular-nums;
}

.search-modal-enter-active,
.search-modal-leave-active {
  transition: opacity 0.16s ease;
}

.search-modal-enter-active .search-panel,
.search-modal-leave-active .search-panel {
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.search-modal-enter-from,
.search-modal-leave-to {
  opacity: 0;
}

.search-modal-enter-from .search-panel,
.search-modal-leave-to .search-panel {
  transform: translateY(-8px) scale(0.98);
}

@media (max-width: 640px) {
  .search-fab {
    width: 44px;
    height: 44px;
    padding: 0;
    justify-content: center;
  }

  .fab-label,
  .fab-kbd {
    display: none;
  }

  .search-overlay {
    padding: 8px;
    align-items: flex-start;
  }

  .search-panel {
    max-height: 86vh;
    border-radius: 18px;
  }

  .search-top {
    padding: 0 8px 0 14px;
  }

  .esc-kbd {
    display: none;
  }

  .search-close {
    display: grid;
  }

  .quick-grid {
    grid-template-columns: 1fr;
  }

  .result-site {
    display: none;
  }

  .search-foot {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .search-fab,
  .search-modal-enter-active,
  .search-modal-leave-active,
  .search-modal-enter-active .search-panel,
  .search-modal-leave-active .search-panel {
    transition-duration: 0.01ms !important;
  }
}
</style>
