<script setup lang="ts">
import type { CompareItem } from '~/lib/portal/sites'

const props = defineProps<{
  open: boolean
  siteLabel: string
  items: CompareItem[]
}>()

const emit = defineEmits<{
  close: []
  remove: [id: string]
}>()

const rowLabels = computed(() => {
  const labels: string[] = []
  for (const item of props.items) {
    for (const row of item.rows) {
      if (!labels.includes(row.label)) labels.push(row.label)
    }
  }
  return labels
})

function valueFor(item: CompareItem, label: string): string {
  return item.rows.find((row) => row.label === label)?.value ?? '—'
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) emit('close')
}

watch(
  () => props.open,
  (open) => {
    if (!import.meta.client) return
    document.body.style.overflow = open ? 'hidden' : ''
  },
)

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (import.meta.client) document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="compare-modal">
      <div
        v-if="props.open"
        class="compare-overlay"
        role="dialog"
        aria-modal="true"
        :aria-label="`${props.siteLabel} 对比`"
        @click.self="emit('close')"
      >
        <div class="compare-panel">
          <header class="compare-head">
            <div class="compare-title">
              <h2>对比 · {{ props.siteLabel }}</h2>
              <span>{{ props.items.length }} / 4 项</span>
            </div>
            <button type="button" class="close-btn" aria-label="关闭对比" @click="emit('close')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </header>

          <div v-if="props.items.length" class="compare-body">
            <table class="compare-table">
              <thead>
                <tr>
                  <th class="row-label" scope="col"><span class="sr-only">对比项</span></th>
                  <th v-for="item in props.items" :key="item.id" scope="col" class="item-head">
                    <div class="item-head-inner">
                      <div class="item-name">{{ item.name }}</div>
                      <div v-if="item.subtitle" class="item-sub">{{ item.subtitle }}</div>
                      <div class="item-actions">
                        <a
                          v-if="item.url"
                          class="item-link"
                          :href="item.url"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          官网
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M7 17 17 7M8 7h9v9" />
                          </svg>
                        </a>
                        <button type="button" class="item-remove" @click="emit('remove', item.id)">
                          移除
                        </button>
                      </div>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="label in rowLabels" :key="label">
                  <th class="row-label" scope="row">{{ label }}</th>
                  <td v-for="item in props.items" :key="item.id">{{ valueFor(item, label) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-else class="compare-empty">
            <p>还没有加入对比的条目。</p>
            <button type="button" class="empty-close" @click="emit('close')">返回列表</button>
          </div>

          <footer class="compare-foot">
            <span>最多对比 4 项 · 数据来自各站汇总，以官网为准</span>
            <button type="button" class="foot-close" @click="emit('close')">关闭</button>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.compare-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.42);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.compare-panel {
  display: flex;
  flex-direction: column;
  width: min(1040px, 100%);
  max-height: min(86vh, 820px);
  border-radius: 24px;
  background: var(--apple-bg-elevated);
  border: 0.5px solid var(--apple-separator);
  box-shadow: var(--apple-shadow-2);
  overflow: hidden;
  color: var(--apple-label);
}

.compare-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px;
  border-bottom: 0.5px solid var(--apple-separator);
}

.compare-title {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}

.compare-title h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.compare-title span {
  color: var(--apple-label-3);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.close-btn {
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
  transition:
    color 0.15s ease,
    background 0.15s ease;
}

.close-btn:hover {
  color: var(--apple-label);
  background: var(--apple-fill-2);
}

.close-btn svg {
  width: 15px;
  height: 15px;
}

.compare-body {
  flex: 1;
  overflow: auto;
  -webkit-overflow-scrolling: touch;
}

.compare-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 13px;
  line-height: 1.55;
}

.compare-table th,
.compare-table td {
  padding: 10px 12px;
  text-align: left;
  vertical-align: top;
  border-bottom: 0.5px solid var(--apple-separator);
  border-right: 0.5px solid var(--apple-separator);
  overflow-wrap: anywhere;
}

.compare-table tr > :last-child {
  border-right: 0;
}

.compare-table thead th {
  position: sticky;
  top: 0;
  z-index: 2;
  background: var(--apple-bg-elevated);
  border-bottom: 0.5px solid var(--apple-separator);
}

.compare-table .row-label {
  position: sticky;
  left: 0;
  z-index: 1;
  width: 96px;
  min-width: 96px;
  background: var(--apple-bg-elevated);
  color: var(--apple-label-3);
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.compare-table thead .row-label {
  z-index: 3;
}

.item-head {
  min-width: 190px;
}

.item-head-inner {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item-name {
  font-size: 14.5px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.item-sub {
  color: var(--apple-label-2);
  font-size: 12px;
  font-weight: 400;
  line-height: 1.45;
}

.item-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 2px;
}

.item-link,
.item-remove {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 8px;
  border: 0;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.5;
  text-decoration: none;
  cursor: pointer;
}

.item-link {
  background: color-mix(in srgb, var(--apple-blue) 12%, transparent);
  color: var(--apple-blue);
}

.item-link svg {
  width: 10px;
  height: 10px;
}

.item-remove {
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
}

.item-remove:hover {
  color: var(--apple-red);
}

.compare-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 56px 20px;
  color: var(--apple-label-2);
  font-size: 14px;
}

.empty-close,
.foot-close {
  padding: 7px 16px;
  border: 0;
  border-radius: 999px;
  background: var(--apple-blue);
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.compare-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 18px;
  border-top: 0.5px solid var(--apple-separator);
  color: var(--apple-label-3);
  font-size: 11.5px;
}

.foot-close {
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
}

.foot-close:hover {
  color: var(--apple-label);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.compare-modal-enter-active,
.compare-modal-leave-active {
  transition: opacity 0.18s ease;
}

.compare-modal-enter-active .compare-panel,
.compare-modal-leave-active .compare-panel {
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.compare-modal-enter-from,
.compare-modal-leave-to {
  opacity: 0;
}

.compare-modal-enter-from .compare-panel,
.compare-modal-leave-to .compare-panel {
  transform: translateY(12px) scale(0.98);
}

@media (max-width: 640px) {
  .compare-overlay {
    padding: 8px;
    align-items: flex-end;
  }

  .compare-panel {
    max-height: 88vh;
    border-radius: 20px;
  }

  .compare-head {
    padding: 14px 14px;
  }

  .compare-foot {
    padding: 10px 14px;
  }

  .compare-foot > span {
    display: none;
  }

  .compare-foot {
    justify-content: flex-end;
  }
}
</style>
