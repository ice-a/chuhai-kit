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
  padding: clamp(40px, 5.5vw, 64px) 0 30px;
}

.hero-inner {
  text-align: center;
}

.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 15px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--bg-elevated) 82%, transparent);
  border: 0.5px solid var(--border);
  box-shadow: var(--shadow-sm);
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
  margin-top: 20px;
  font-size: clamp(40px, 6.2vw, 64px);
  line-height: 1.04;
  font-weight: 700;
  letter-spacing: -0.04em;
}

.grad {
  background: linear-gradient(100deg, var(--accent) 0%, var(--accent-2) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero-sub {
  max-width: 680px;
  margin: 16px auto 0;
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
  margin: 32px auto 0;
}

.stat-card {
  --stat-accent: var(--accent);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px 16px;
  border-radius: 20px;
  border: 0.5px solid var(--border);
  background: var(--bg-elevated);
  box-shadow: var(--shadow-sm);
  text-align: left;
  transition:
    transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.stat-card.active {
  border-color: transparent;
  box-shadow:
    0 0 0 2px var(--accent),
    var(--shadow-sm);
}

.stat-data {
  --stat-accent: #30b0c7;
}

.stat-real {
  --stat-accent: #34c759;
}

.stat-virtual {
  --stat-accent: #af52de;
}

.stat-icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex: none;
  border-radius: 12px;
  font-size: 18px;
  color: #fff;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--stat-accent) 78%, #fff) 0%,
    var(--stat-accent) 100%
  );
  box-shadow: 0 8px 16px -8px color-mix(in srgb, var(--stat-accent) 70%, transparent);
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
    margin-top: 26px;
  }
  .stat-card {
    padding: 13px 14px;
    gap: 10px;
  }
  .stat-icon {
    width: 36px;
    height: 36px;
    border-radius: 11px;
    font-size: 16px;
  }
  .stat-body b {
    font-size: 20px;
  }
}
</style>
