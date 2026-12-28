<script setup lang="ts">
import type { Category, EsimMeta } from '~/lib/types/esim'

const props = defineProps<{
  meta: EsimMeta
  counts: Record<Category | 'all', number>
  activeCategory: Category | 'all'
}>()

const emit = defineEmits<{
  'select-category': [category: Category | 'all']
}>()

const stats = computed(() => [
  { key: 'all' as const, label: '全部服务商', icon: 'layers', count: props.counts.all },
  { key: 'data' as const, label: '纯流量', icon: 'globe', count: props.counts.data },
  { key: 'real' as const, label: '真号码', icon: 'phone', count: props.counts.real },
  { key: 'virtual' as const, label: '虚拟号码', icon: 'ghost', count: props.counts.virtual },
])
</script>

<template>
  <section class="hero">
    <div class="container hero-inner">
      <div class="hero-eyebrow">
        <span class="eyebrow-dot" aria-hidden="true"></span>
        <span>每日自动核查</span>
        <span class="eyebrow-sep" aria-hidden="true">·</span>
        <span>数据更新于 {{ props.meta.lastUpdated }}</span>
      </div>

      <h1>
        eSIM <span class="grad">全网汇总</span>
      </h1>

      <p class="hero-sub">
        按 <b>流量 · 短信 · 通话</b> 三类整理主流可在线购买的个人 eSIM 与虚拟号码。{{
          props.meta.priceNote
        }}
      </p>

      <div class="hero-stats" role="group" aria-label="按分类快速筛选">
        <button
          v-for="stat in stats"
          :key="stat.key"
          type="button"
          class="stat-card"
          :class="[`stat-${stat.key}`, { active: props.activeCategory === stat.key }]"
          :aria-pressed="props.activeCategory === stat.key"
          @click="emit('select-category', stat.key)"
        >
          <span class="stat-icon">
            <EsimAppIcon :name="stat.icon" />
          </span>
          <span class="stat-body">
            <b>{{ stat.count }}</b>
            <span>{{ stat.label }}</span>
          </span>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  padding: 56px 0 30px;
}

.hero-inner {
  text-align: center;
}

.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--bg-soft);
  color: var(--text-2);
  font-size: 12.5px;
  font-weight: 500;
}

.eyebrow-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--ok);
  box-shadow: 0 0 0 3px var(--ok-soft);
}

.eyebrow-sep {
  color: var(--text-3);
}

h1 {
  margin-top: 18px;
  font-size: clamp(34px, 6vw, 54px);
  line-height: 1.08;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.grad {
  background: linear-gradient(100deg, var(--accent) 0%, var(--accent-2) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero-sub {
  max-width: 720px;
  margin: 14px auto 0;
  color: var(--text-2);
  font-size: clamp(14px, 1.5vw, 16px);
  line-height: 1.65;
}

.hero-sub b {
  color: var(--text);
  font-weight: 600;
}

.hero-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  max-width: 820px;
  margin: 30px auto 0;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 18px;
  border: 0;
  background: var(--bg-elevated);
  box-shadow: var(--shadow-sm);
  text-align: left;
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease,
    background 0.18s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.stat-card.active {
  box-shadow:
    0 0 0 2px var(--accent),
    var(--shadow-sm);
}

.stat-icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex: none;
  border-radius: 11px;
  font-size: 18px;
  background: var(--accent-soft);
  color: var(--accent-text);
}

.stat-data .stat-icon {
  background: var(--sky-soft);
  color: var(--sky);
}

.stat-real .stat-icon {
  background: var(--teal-soft);
  color: var(--teal);
}

.stat-virtual .stat-icon {
  background: var(--violet-soft);
  color: var(--violet);
}

.stat-body {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
  min-width: 0;
}

.stat-body b {
  font-size: 23px;
  font-weight: 700;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.stat-body span {
  margin-top: 3px;
  font-size: 12.5px;
  color: var(--text-3);
  white-space: nowrap;
}

@media (max-width: 720px) {
  .hero {
    padding: 36px 0 24px;
  }
  .hero-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-top: 24px;
  }
  .stat-card {
    padding: 12px 13px;
    gap: 10px;
  }
  .stat-icon {
    width: 34px;
    height: 34px;
    font-size: 16px;
  }
  .stat-body b {
    font-size: 20px;
  }
}
</style>
