<script setup lang="ts">
import type { EsimMeta, RefreshSummary } from '~/lib/types/esim'

const props = defineProps<{
  meta: EsimMeta
  summary: RefreshSummary
  reportDate: string
  readingGuide: string
  mainlandTips: string
}>()

const statusItems = computed(() => [
  { key: 'ok', label: '链接正常', count: props.summary.ok, tone: 'ok' },
  { key: 'blocked', label: '站点限制', count: props.summary.blocked, tone: 'warn' },
  { key: 'error', label: '本次未连上', count: props.summary.error, tone: 'bad' },
  { key: 'changed', label: '页面有变化', count: props.summary.titleChanged, tone: 'warn' },
])

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-card">
        <div class="footer-grid">
          <section class="footer-col">
            <h3>
              <span class="col-icon icon-blue"><EsimAppIcon name="book" /></span>
              怎么读这张表
            </h3>
            <p>{{ props.readingGuide }}</p>
          </section>

          <section class="footer-col">
            <h3>
              <span class="col-icon icon-amber"><EsimAppIcon name="alert" /></span>
              大陆使用提醒
            </h3>
            <p>{{ props.mainlandTips }}</p>
          </section>

          <section class="footer-col">
            <h3>
              <span class="col-icon icon-teal"><EsimAppIcon name="database" /></span>
              数据与每日核查
            </h3>
            <p>{{ props.meta.sourceNote }}</p>
            <div class="status-chips" aria-label="最近一次链接核查结果">
              <span
                v-for="item in statusItems"
                :key="item.key"
                class="status-chip"
                :class="`tone-${item.tone}`"
              >
                <span class="chip-dot" aria-hidden="true"></span>
                {{ item.label }} <b>{{ item.count }}</b>
              </span>
            </div>
            <p class="refresh-note">
              链接状态由每日自动核查生成（最近 {{ props.reportDate }}）。403 或超时通常由站点防爬、网络波动导致，不代表链接失效，点击仍可打开官网。
            </p>
          </section>
        </div>

        <div class="footer-bottom">
          <div class="footer-meta">
            <span class="meta-pill">
              <EsimAppIcon name="clock" />
              数据更新于 {{ props.meta.lastUpdated }}
            </span>
            <span class="meta-pill">
              <EsimAppIcon name="refresh" />
              最近核查 {{ props.meta.lastChecked }}
            </span>
            <span class="meta-text">Nuxt 4 静态生成 · 每日自动核查并重新部署</span>
          </div>
          <button type="button" class="back-top" @click="scrollToTop">
            回到顶部
            <EsimAppIcon name="arrow-up" />
          </button>
        </div>
      </div>

      <p class="footer-copy">
        信息整理仅供选购参考，价格、条款与可用性以各品牌官网结账页为准。
      </p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  padding: 44px 0 36px;
}

.footer-card {
  padding: clamp(20px, 3vw, 30px);
  border-radius: var(--radius-xl);
  border: 0.5px solid var(--border);
  background: var(--bg-elevated);
  box-shadow: var(--shadow-sm);
}

.footer-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(20px, 3vw, 34px);
}

.footer-col h3 {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 10px;
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.col-icon {
  --icon-accent: var(--accent);
  display: inline-grid;
  place-items: center;
  width: 32px;
  height: 32px;
  flex: none;
  border-radius: 9px;
  color: #fff;
  font-size: 15px;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--icon-accent) 78%, #fff) 0%,
    var(--icon-accent) 100%
  );
  box-shadow: 0 6px 12px -6px color-mix(in srgb, var(--icon-accent) 70%, transparent);
}

.icon-blue {
  --icon-accent: #007aff;
}
.icon-amber {
  --icon-accent: #ff9500;
}
.icon-teal {
  --icon-accent: #34c759;
}

.footer-col p {
  color: var(--text-2);
  font-size: 13px;
  line-height: 1.7;
}

.status-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
}

.status-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  border: 0;
  background: var(--bg-soft);
  color: var(--text-2);
  font-size: 11.5px;
  white-space: nowrap;
}

.status-chip b {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.chip-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.status-chip.tone-ok {
  color: var(--ok);
}
.status-chip.tone-warn {
  color: var(--warn);
}
.status-chip.tone-bad {
  color: var(--bad);
}

.refresh-note {
  margin-top: 10px;
  color: var(--text-3) !important;
  font-size: 12px !important;
}

.footer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-top: 24px;
  padding-top: 18px;
  border-top: 0.5px solid var(--border);
  flex-wrap: wrap;
}

.footer-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.meta-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--bg-soft);
  color: var(--text-2);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

.meta-pill .app-icon {
  font-size: 12.5px;
  color: var(--text-3);
}

.meta-text {
  color: var(--text-3);
  font-size: 12px;
}

.back-top {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 7px 14px;
  border-radius: 999px;
  border: 0;
  background: var(--bg-soft);
  color: var(--text-2);
  font-size: 12.5px;
  font-weight: 500;
  transition:
    color 0.16s ease,
    background 0.16s ease;
}

.back-top:hover {
  color: var(--text);
  background: color-mix(in srgb, var(--text) 10%, transparent);
}

.footer-copy {
  margin-top: 18px;
  text-align: center;
  color: var(--text-3);
  font-size: 12px;
}

@media (max-width: 900px) {
  .footer-grid {
    grid-template-columns: 1fr;
    gap: 22px;
  }
}
</style>
