<script setup lang="ts">
import type { SiteKey } from '~/lib/portal/parse'
import { encodeFavorites } from '~/lib/portal/share'
import { SITE_KEYS, SITE_META } from '~/lib/portal/sites'

interface SearchEntry {
  site: SiteKey
  id: string
  name: string
  subtitle: string
  url: string
  query: string
  badge: string
  meta: string
}

const { open, closeDrawer } = useFavoritesUI()
const { openSearch } = useGlobalSearch()
const store = useFavorites()
const router = useRouter()
const config = useRuntimeConfig()

const index = ref<Map<string, SearchEntry> | null>(null)
const loadingIndex = ref(false)
const copied = ref(false)
const status = ref('')
const confirmClear = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined
let statusTimer: ReturnType<typeof setTimeout> | undefined
let confirmTimer: ReturnType<typeof setTimeout> | undefined

async function loadIndex() {
  if (index.value || loadingIndex.value) return
  loadingIndex.value = true
  try {
    const base = config.app.baseURL || '/'
    const response = await fetch(`${base}data/portal/search-index.json`)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = (await response.json()) as { items?: SearchEntry[] }
    const map = new Map<string, SearchEntry>()
    for (const item of data.items ?? []) map.set(`${item.site}:${item.id}`, item)
    index.value = map
  } catch {
    index.value = new Map()
  } finally {
    loadingIndex.value = false
  }
}

interface ResolvedItem {
  site: SiteKey
  id: string
  name: string
  subtitle: string
  url: string
  query: string
  meta: string
}

const sections = computed(() => {
  const map = index.value
  return SITE_KEYS.map((site) => ({
    site,
    meta: SITE_META[site],
    items: store.favorites.value[site].map<ResolvedItem>((id) => {
      const entry = map?.get(`${site}:${id}`)
      return {
        site,
        id,
        name: entry?.name ?? id,
        subtitle: entry?.subtitle ?? '',
        url: entry?.url ?? '',
        query: entry?.query ?? id,
        meta: entry?.meta ?? '',
      }
    }),
  })).filter((section) => section.items.length > 0)
})

const total = computed(() => store.total.value)

watch(open, async (value) => {
  if (!import.meta.client) return
  document.body.style.overflow = value ? 'hidden' : ''
  if (value) {
    confirmClear.value = false
    status.value = ''
    await loadIndex()
  }
})

function showStatus(text: string) {
  status.value = text
  if (statusTimer) clearTimeout(statusTimer)
  statusTimer = setTimeout(() => {
    status.value = ''
  }, 2200)
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // fall through to legacy copy
  }
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    textarea.remove()
    return ok
  } catch {
    return false
  }
}

async function copyShareLink() {
  const base = config.app.baseURL || '/'
  const payload = encodeFavorites(store.favorites.value)
  const url = `${window.location.origin}${base}?fav=${encodeURIComponent(payload)}`
  const ok = await copyText(url)
  copied.value = ok
  showStatus(ok ? '分享链接已复制，打开后会提示导入' : '复制失败，请手动复制')
  if (ok) {
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 1800)
  }
}

function download(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

function todayStamp() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function exportMarkdown() {
  const lines: string[] = ['# 我的出海清单', '']
  lines.push(`导出时间：${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })}`)
  lines.push('')
  for (const section of sections.value) {
    lines.push(`## ${section.meta.label}（${section.items.length}）`, '')
    for (const item of section.items) {
      const parts = [`- [${item.name}](${item.url || section.meta.href})`]
      if (item.subtitle) parts.push(`— ${item.subtitle}`)
      if (item.meta) parts.push(`（${item.meta}）`)
      lines.push(parts.join(' '))
    }
    lines.push('')
  }
  lines.push('---', '由出海补给站导出 · https://more.020417.xyz/')
  download(`chuhai-favorites-${todayStamp()}.md`, `${lines.join('\n')}\n`, 'text/markdown;charset=utf-8')
  showStatus('已导出 Markdown')
}

function exportJson() {
  const data = {
    exportedAt: new Date().toISOString(),
    source: 'https://more.020417.xyz/',
    favorites: Object.fromEntries(
      sections.value.map((section) => [
        section.site,
        section.items.map((item) => ({
          id: item.id,
          name: item.name,
          subtitle: item.subtitle,
          url: item.url,
          meta: item.meta,
        })),
      ]),
    ),
  }
  download(
    `chuhai-favorites-${todayStamp()}.json`,
    `${JSON.stringify(data, null, 2)}\n`,
    'application/json;charset=utf-8',
  )
  showStatus('已导出 JSON')
}

function clearAll() {
  if (!confirmClear.value) {
    confirmClear.value = true
    if (confirmTimer) clearTimeout(confirmTimer)
    confirmTimer = setTimeout(() => {
      confirmClear.value = false
    }, 3200)
    return
  }
  store.clear()
  confirmClear.value = false
  showStatus('已清空全部收藏')
}

function goSite(item: ResolvedItem) {
  closeDrawer()
  router.push({ path: SITE_META[item.site].href, query: { q: item.query } })
}

function goSearch() {
  closeDrawer()
  openSearch()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) closeDrawer()
}

onMounted(() => {
  store.load()
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (copyTimer) clearTimeout(copyTimer)
  if (statusTimer) clearTimeout(statusTimer)
  if (confirmTimer) clearTimeout(confirmTimer)
  if (import.meta.client) document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="fav-drawer">
      <div v-if="open" class="fav-overlay" @click.self="closeDrawer">
        <aside class="fav-panel" role="dialog" aria-modal="true" aria-label="我的清单">
          <header class="fav-head">
            <div class="fav-title">
              <span class="fav-title-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" />
                </svg>
              </span>
              <div>
                <h2>我的清单</h2>
                <p>已收藏 {{ total }} 项 · 跨 4 个站点</p>
              </div>
            </div>
            <button type="button" class="fav-close" aria-label="关闭我的清单" @click="closeDrawer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </header>

          <div class="fav-body">
            <div v-if="!total" class="fav-empty">
              <span class="fav-empty-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" />
                </svg>
              </span>
              <h3>清单还是空的</h3>
              <p>在任意卡片上点 ☆ 收藏，或打开全局搜索快速找到条目。</p>
              <button type="button" class="fav-empty-btn" @click="goSearch">打开搜索</button>
            </div>

            <template v-else>
              <section v-for="section in sections" :key="section.site" class="fav-section">
                <div class="fav-section-head">
                  <span
                    class="fav-section-icon"
                    :style="{ '--site-color': section.meta.color, '--site-soft': section.meta.soft }"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" v-html="section.meta.icon" />
                  </span>
                  <h3>{{ section.meta.label }}</h3>
                  <span class="fav-section-count">{{ section.items.length }}</span>
                </div>
                <ul class="fav-list">
                  <li v-for="item in section.items" :key="item.id" class="fav-item">
                    <div class="fav-item-main">
                      <button type="button" class="fav-item-name" @click="goSite(item)">
                        {{ item.name }}
                      </button>
                      <p v-if="item.subtitle" class="fav-item-sub">{{ item.subtitle }}</p>
                      <span v-if="item.meta" class="fav-item-meta">{{ item.meta }}</span>
                    </div>
                    <div class="fav-item-actions">
                      <button type="button" class="fav-action" title="在站点中查看" @click="goSite(item)">
                        查看
                      </button>
                      <a
                        v-if="item.url"
                        class="fav-action fav-action-icon"
                        :href="item.url"
                        target="_blank"
                        rel="noopener noreferrer"
                        :title="`打开 ${item.name} 官网`"
                        :aria-label="`打开 ${item.name} 官网`"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <path d="M7 17 17 7M8 7h9v9" />
                        </svg>
                      </a>
                      <button
                        type="button"
                        class="fav-action fav-action-icon"
                        :title="`移除 ${item.name}`"
                        :aria-label="`移除 ${item.name}`"
                        @click="store.remove(section.site, item.id)"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                          <path d="M18 6 6 18M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </li>
                </ul>
              </section>
              <p v-if="loadingIndex" class="fav-loading">正在加载条目信息…</p>
            </template>
          </div>

          <footer v-if="total" class="fav-foot">
            <div class="fav-foot-actions">
              <button type="button" class="fav-btn primary" @click="copyShareLink">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
                </svg>
                {{ copied ? '已复制' : '复制分享链接' }}
              </button>
              <button type="button" class="fav-btn" @click="exportMarkdown">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M12 3v12M7 10l5 5 5-5" />
                  <path d="M5 21h14" />
                </svg>
                Markdown
              </button>
              <button type="button" class="fav-btn" @click="exportJson">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M8 3H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1" />
                  <path d="M16 3h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1" />
                </svg>
                JSON
              </button>
              <button type="button" class="fav-btn danger" @click="clearAll">
                {{ confirmClear ? '再点一次清空' : '清空' }}
              </button>
            </div>
            <p v-if="status" class="fav-status" role="status">{{ status }}</p>
            <p v-else class="fav-tip">分享链接会把清单编码在网址里，对方打开后可一键导入。</p>
          </footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fav-overlay {
  position: fixed;
  inset: 0;
  z-index: 105;
  display: flex;
  justify-content: flex-end;
  background: rgba(0, 0, 0, 0.36);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.fav-panel {
  display: flex;
  flex-direction: column;
  width: min(430px, 100vw);
  height: 100%;
  background: var(--apple-bg-elevated);
  border-left: 0.5px solid var(--apple-separator);
  box-shadow: var(--apple-shadow-2);
  color: var(--apple-label);
  font-family: var(--font-sans);
}

.fav-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 14px;
  border-bottom: 0.5px solid var(--apple-separator);
}

.fav-title {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.fav-title-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: 10px;
  background: color-mix(in srgb, var(--apple-blue) 12%, transparent);
  color: var(--apple-blue);
}

.fav-title-icon svg {
  width: 18px;
  height: 18px;
}

.fav-title h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.fav-title p {
  margin: 2px 0 0;
  color: var(--apple-label-3);
  font-size: 11.5px;
}

.fav-close {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  flex: none;
  border: 0;
  border-radius: 999px;
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
  cursor: pointer;
}

.fav-close:hover {
  color: var(--apple-label);
  background: var(--apple-fill-2);
}

.fav-close svg {
  width: 15px;
  height: 15px;
}

.fav-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 12px 12px 16px;
  -webkit-overflow-scrolling: touch;
}

.fav-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 64px 20px 40px;
  text-align: center;
}

.fav-empty-icon {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  border-radius: 16px;
  background: var(--apple-fill-3);
  color: var(--apple-label-3);
}

.fav-empty-icon svg {
  width: 26px;
  height: 26px;
}

.fav-empty h3 {
  margin: 14px 0 0;
  font-size: 15px;
  font-weight: 600;
}

.fav-empty p {
  max-width: 260px;
  margin: 6px 0 0;
  color: var(--apple-label-3);
  font-size: 12.5px;
  line-height: 1.6;
}

.fav-empty-btn {
  margin-top: 16px;
  padding: 8px 18px;
  border: 0;
  border-radius: 999px;
  background: var(--apple-blue);
  color: #fff;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.fav-section + .fav-section {
  margin-top: 14px;
}

.fav-section-head {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 4px 6px 8px;
}

.fav-section-icon {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  flex: none;
  border-radius: 7px;
  background: var(--site-soft, var(--apple-fill-3));
  color: var(--site-color, var(--apple-label-2));
}

.fav-section-icon svg {
  width: 13px;
  height: 13px;
}

.fav-section-head h3 {
  margin: 0;
  font-size: 12.5px;
  font-weight: 600;
}

.fav-section-count {
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--apple-fill-3);
  color: var(--apple-label-3);
  font-size: 10.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.fav-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.fav-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 10px 10px 12px;
  border-radius: 14px;
  background: var(--apple-fill-4);
  border: 0.5px solid var(--apple-separator);
}

.fav-item-main {
  flex: 1;
  min-width: 0;
}

.fav-item-name {
  display: block;
  max-width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--apple-label);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  overflow-wrap: anywhere;
}

.fav-item-name:hover {
  color: var(--apple-blue);
}

.fav-item-sub {
  margin: 3px 0 0;
  color: var(--apple-label-2);
  font-size: 11.5px;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.fav-item-meta {
  display: inline-block;
  margin-top: 4px;
  color: var(--apple-label-3);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.fav-item-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: none;
}

.fav-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  padding: 0 9px;
  border: 0;
  border-radius: 999px;
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition:
    color 0.14s ease,
    background 0.14s ease;
}

.fav-action:hover {
  color: var(--apple-label);
  background: var(--apple-fill-2);
}

.fav-action-icon {
  width: 28px;
  padding: 0;
}

.fav-action-icon svg {
  width: 13px;
  height: 13px;
}

.fav-loading {
  margin: 12px 0 0;
  color: var(--apple-label-3);
  font-size: 11.5px;
  text-align: center;
}

.fav-foot {
  padding: 10px 12px 12px;
  border-top: 0.5px solid var(--apple-separator);
  background: var(--apple-bg-elevated);
}

.fav-foot-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.fav-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 32px;
  padding: 0 11px;
  border: 0;
  border-radius: 999px;
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  transition:
    color 0.14s ease,
    background 0.14s ease;
}

.fav-btn:hover {
  color: var(--apple-label);
  background: var(--apple-fill-2);
}

.fav-btn svg {
  width: 13px;
  height: 13px;
}

.fav-btn.primary {
  background: var(--apple-blue);
  color: #fff;
}

.fav-btn.primary:hover {
  filter: brightness(1.06);
  background: var(--apple-blue);
  color: #fff;
}

.fav-btn.danger {
  margin-left: auto;
  color: var(--apple-red);
}

.fav-btn.danger:hover {
  background: color-mix(in srgb, var(--apple-red) 12%, transparent);
  color: var(--apple-red);
}

.fav-tip,
.fav-status {
  margin: 8px 2px 0;
  color: var(--apple-label-3);
  font-size: 11px;
  line-height: 1.5;
}

.fav-status {
  color: var(--apple-blue);
  font-weight: 500;
}

.fav-drawer-enter-active,
.fav-drawer-leave-active {
  transition: opacity 0.18s ease;
}

.fav-drawer-enter-active .fav-panel,
.fav-drawer-leave-active .fav-panel {
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.fav-drawer-enter-from,
.fav-drawer-leave-to {
  opacity: 0;
}

.fav-drawer-enter-from .fav-panel,
.fav-drawer-leave-to .fav-panel {
  transform: translateX(100%);
}

@media (max-width: 640px) {
  .fav-panel {
    width: 100vw;
    border-left: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .fav-drawer-enter-active,
  .fav-drawer-leave-active,
  .fav-drawer-enter-active .fav-panel,
  .fav-drawer-leave-active .fav-panel {
    transition-duration: 0.01ms !important;
  }
}
</style>
