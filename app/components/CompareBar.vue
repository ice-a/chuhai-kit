<script setup lang="ts">
import type { SiteKey } from '~/lib/portal/parse'
import { SITE_META, type CompareItem } from '~/lib/portal/sites'

const props = defineProps<{
  site: SiteKey
  items: CompareItem[]
}>()

const { clear, remove } = useCompare(props.site)
const open = ref(false)

const siteLabel = computed(() => SITE_META[props.site].label)

function removeItem(id: string) {
  remove(id)
}

watch(
  () => props.items.length,
  (length) => {
    if (length === 0) open.value = false
  },
)
</script>

<template>
  <template v-if="props.items.length">
    <div class="compare-bar" role="region" aria-label="对比清单">
      <div class="compare-bar-inner">
        <span class="compare-count">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="7" height="16" rx="2" />
            <rect x="14" y="4" width="7" height="16" rx="2" />
          </svg>
          已选 <b>{{ props.items.length }}</b> 项
        </span>
        <span class="compare-names">
          {{ props.items.map((item) => item.name).join(' · ') }}
        </span>
        <div class="compare-actions">
          <button type="button" class="bar-clear" @click="clear">清空</button>
          <button type="button" class="bar-go" @click="open = true">
            开始对比
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m9 6 6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <CompareDialog
      :open="open"
      :site-label="siteLabel"
      :items="props.items"
      @close="open = false"
      @remove="removeItem"
    />
  </template>
</template>

<style scoped>
.compare-bar {
  position: fixed;
  left: 50%;
  bottom: 16px;
  z-index: 70;
  width: min(640px, calc(100vw - 24px));
  transform: translateX(-50%);
  pointer-events: none;
}

.compare-bar-inner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px 8px 14px;
  border-radius: 999px;
  background: var(--apple-material-strong);
  backdrop-filter: saturate(180%) blur(24px);
  -webkit-backdrop-filter: saturate(180%) blur(24px);
  border: 0.5px solid var(--apple-glass-border);
  box-shadow: var(--apple-glass-shadow), var(--apple-glass-highlight);
  pointer-events: auto;
  color: var(--apple-label);
}

.compare-count {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: none;
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
}

.compare-count svg {
  width: 14px;
  height: 14px;
  color: var(--apple-blue);
}

.compare-count b {
  font-variant-numeric: tabular-nums;
}

.compare-names {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--apple-label-3);
  font-size: 12px;
}

.compare-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: none;
}

.bar-clear {
  height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: 999px;
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition:
    color 0.15s ease,
    background 0.15s ease;
}

.bar-clear:hover {
  color: var(--apple-label);
  background: var(--apple-fill-2);
}

.bar-go {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 32px;
  padding: 0 14px;
  border: 0;
  border-radius: 999px;
  background: var(--apple-blue);
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: filter 0.15s ease;
}

.bar-go:hover {
  filter: brightness(1.06);
}

.bar-go svg {
  width: 12px;
  height: 12px;
}

@media (max-width: 900px) {
  .compare-bar {
    bottom: 76px;
  }
}

@media (max-width: 640px) {
  .compare-bar-inner {
    padding: 7px 8px 7px 12px;
    gap: 8px;
  }

  .compare-names {
    display: none;
  }

  .compare-actions {
    margin-left: auto;
  }
}
</style>
