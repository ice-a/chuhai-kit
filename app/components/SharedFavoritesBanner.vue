<script setup lang="ts">
import type { SiteKey } from '~/lib/portal/parse'
import { decodeFavorites } from '~/lib/portal/share'
import { SITE_META } from '~/lib/portal/sites'

interface SearchEntry {
  site: SiteKey
  id: string
  name: string
}

const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()
const store = useFavorites()
const { openDrawer } = useFavoritesUI()

const index = ref<Map<string, SearchEntry> | null>(null)
const imported = ref(false)
const dismissed = ref(false)

const raw = computed(() => {
  const value = route.query.fav
  return typeof value === 'string' ? value : ''
})

const entries = computed(() => decodeFavorites(raw.value))

const resolved = computed(() =>
  entries.value.map((entry) => ({
    ...entry,
    name: index.value?.get(`${entry.site}:${entry.id}`)?.name ?? entry.id,
  })),
)

const preview = computed(() =>
  resolved.value
    .slice(0, 4)
    .map((item) => item.name)
    .join('、'),
)

const visible = computed(() => !dismissed.value && entries.value.length > 0)

async function loadIndex() {
  if (!import.meta.client || index.value) return
  try {
    const base = config.app.baseURL || '/'
    const response = await fetch(`${base}data/portal/search-index.json`)
    if (!response.ok) return
    const data = (await response.json()) as { items?: SearchEntry[] }
    const map = new Map<string, SearchEntry>()
    for (const item of data.items ?? []) map.set(`${item.site}:${item.id}`, item)
    index.value = map
  } catch {
    // names fall back to ids
  }
}

function importAll() {
  store.addMany(entries.value)
  imported.value = true
}

function dismiss() {
  dismissed.value = true
  const query = { ...route.query }
  delete query.fav
  router.replace({ path: route.path, query })
}

function openList() {
  openDrawer()
}

watch(
  raw,
  (value) => {
    if (value) {
      imported.value = false
      dismissed.value = false
      loadIndex()
    }
  },
  { immediate: true },
)

onMounted(() => {
  store.load()
})
</script>

<template>
  <div v-if="visible" class="share-banner" role="region" aria-label="分享清单">
    <span class="share-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
      </svg>
    </span>
    <div class="share-text">
      <template v-if="!imported">
        <b>收到一份分享清单（{{ entries.length }} 项）</b>
        <p>
          {{ preview }}<template v-if="entries.length > 4"> 等</template>
          <span v-if="!index"> · 正在加载名称…</span>
        </p>
      </template>
      <template v-else>
        <b>已导入 {{ entries.length }} 项到我的清单</b>
        <p>可以在右上角书签入口随时查看、导出或继续收藏。</p>
      </template>
    </div>
    <div class="share-actions">
      <template v-if="!imported">
        <button type="button" class="share-btn primary" @click="importAll">导入到我的清单</button>
        <button type="button" class="share-btn" @click="dismiss">忽略</button>
      </template>
      <template v-else>
        <button type="button" class="share-btn primary" @click="openList">打开我的清单</button>
        <button type="button" class="share-btn" @click="dismiss">关闭</button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.share-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
  padding: 12px 14px;
  border-radius: 18px;
  background: color-mix(in srgb, var(--apple-blue) 8%, var(--apple-bg-elevated));
  border: 0.5px solid color-mix(in srgb, var(--apple-blue) 26%, transparent);
  box-shadow: var(--apple-shadow-1);
}

.share-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: 10px;
  background: color-mix(in srgb, var(--apple-blue) 14%, transparent);
  color: var(--apple-blue);
}

.share-icon svg {
  width: 18px;
  height: 18px;
}

.share-text {
  flex: 1;
  min-width: 0;
}

.share-text b {
  display: block;
  font-size: 13.5px;
  font-weight: 600;
}

.share-text p {
  margin: 2px 0 0;
  color: var(--apple-label-2);
  font-size: 12px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.share-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: none;
}

.share-btn {
  height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: 999px;
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition:
    color 0.14s ease,
    background 0.14s ease;
}

.share-btn:hover {
  color: var(--apple-label);
  background: var(--apple-fill-2);
}

.share-btn.primary {
  background: var(--apple-blue);
  color: #fff;
}

.share-btn.primary:hover {
  filter: brightness(1.06);
  background: var(--apple-blue);
  color: #fff;
}

@media (max-width: 640px) {
  .share-banner {
    flex-wrap: wrap;
    align-items: flex-start;
  }

  .share-text {
    flex-basis: calc(100% - 48px);
  }

  .share-actions {
    width: 100%;
    padding-left: 48px;
  }
}
</style>
