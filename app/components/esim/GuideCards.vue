<script setup lang="ts">
import type { Recommendation } from '~/lib/types/esim'

defineProps<{
  recommendations: Recommendation[]
}>()
</script>

<template>
  <section class="guides" aria-labelledby="guides-title">
    <div class="section-head">
      <div>
        <span class="section-eyebrow">
          <EsimAppIcon name="sparkles" />
          快速选择建议
        </span>
        <h2 id="guides-title">按需求直接对号入座</h2>
      </div>
      <p class="section-note">先看结论，再往下对比具体套餐与条款。</p>
    </div>

    <div class="guide-grid">
      <article
        v-for="item in recommendations"
        :key="item.id"
        class="guide-card"
        :class="`tone-${item.tone}`"
      >
        <span class="guide-icon" aria-hidden="true">
          <EsimAppIcon :name="item.icon" />
        </span>
        <h3>{{ item.title }}</h3>
        <p>{{ item.body }}</p>
      </article>
    </div>
  </section>
</template>

<style scoped>
.guides {
  padding-top: 36px;
}

.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.section-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--accent-text);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.section-head h2 {
  margin-top: 4px;
  font-size: clamp(22px, 2.8vw, 28px);
  font-weight: 700;
  letter-spacing: -0.03em;
}

.section-note {
  color: var(--text-3);
  font-size: 13px;
}

.guide-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.guide-card {
  --tone: var(--accent);
  position: relative;
  padding: 20px;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--border);
  background: var(--bg-elevated);
  box-shadow: var(--shadow-sm);
  transition:
    transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  animation: esim-fade-up 0.45s ease both;
}

.guide-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-md);
}

.tone-blue {
  --tone: #007aff;
}
.tone-amber {
  --tone: #ff9500;
}
.tone-teal {
  --tone: #34c759;
}
.tone-rose {
  --tone: #ff375f;
}

.guide-icon {
  display: inline-grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  color: #fff;
  font-size: 19px;
  line-height: 1;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--tone) 78%, #fff) 0%,
    var(--tone) 100%
  );
  box-shadow: 0 8px 16px -8px color-mix(in srgb, var(--tone) 70%, transparent);
}

.guide-card h3 {
  margin-top: 14px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.015em;
}

.guide-card p {
  margin-top: 6px;
  color: var(--text-2);
  font-size: 13px;
  line-height: 1.65;
}

@media (max-width: 1020px) {
  .guide-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .guide-grid {
    grid-template-columns: 1fr;
  }
}
</style>
