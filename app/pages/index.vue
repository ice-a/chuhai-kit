<script setup lang="ts">
import esimData from '~~/data/esim/esims.json'
import esimReport from '~~/data/esim/refresh-report.json'
import smsData from '~~/data/sms/platforms.json'
import smsLinks from '~~/data/sms/link-status.json'
import smsPrices from '~~/data/sms/live-prices.json'
import vpsData from '~~/data/vps/deals.json'
import vpsLinks from '~~/data/vps/link-status.json'
import cardsData from '~~/data/cards/cards.json'

useHead({
  title: '出海三件套 · eSIM / 接码平台 / VPS / 港卡',
  meta: [
    {
      name: 'description',
      content:
        '出海三件套：eSIM 全网汇总、接码雷达、便宜 VPS 全网汇总与港卡 / 国际卡汇总的统一入口，每天自动核查链接与价格并更新。',
    },
  ],
})

const { theme, init, toggle } = useAppTheme()
const mounted = ref(false)

onMounted(() => {
  init()
  mounted.value = true
})

function formatDateTime(iso?: string): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}

function health(summary: { ok?: number; total?: number } | undefined, fallbackTotal: number): string {
  if (!summary) return '链接待核查'
  const ok = summary.ok ?? 0
  const total = summary.total ?? fallbackTotal
  return `${ok} / ${total} 链接正常`
}

const latest = [
  esimReport?.generatedAt,
  smsLinks?.generatedAt,
  smsPrices?.generatedAt,
  vpsLinks?.generatedAt,
]
  .filter(Boolean)
  .sort()
  .at(-1)

const updatedAt = formatDateTime(latest || new Date().toISOString())
const year = new Date().getFullYear()

const esim = {
  count: esimData.providers.length,
  health: health(esimReport.summary, esimReport.total ?? esimData.providers.length),
  date: esimData.meta.lastChecked || esimReport.date || '—',
}

const sms = {
  count: smsData.platforms.length,
  health: health(smsLinks.summary, smsData.platforms.length),
  date: formatDateTime(smsLinks.generatedAt || smsPrices.generatedAt),
}

const vps = {
  count: vpsData.deals.length,
  health: health(vpsLinks.summary, vpsData.deals.length),
  date: vpsData.updatedAt || '—',
}

const cards = {
  count: cardsData.cards.length,
  invites: cardsData.cards.filter((c) => c.inviteCode).length,
  date: cardsData.meta.lastUpdated || '—',
}
</script>

<template>
  <div class="portal">
    <header class="nav">
      <div class="nav-in">
        <span class="brand">
          <span class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="m12 3 9 5-9 5-9-5 9-5Z" />
              <path d="m3 12 9 5 9-5" />
              <path d="m3 16 9 5 9-5" />
            </svg>
          </span>
          <span class="brand-text">
            <span class="brand-name">出海三件套</span>
            <span class="brand-sub">CHUHAI KIT</span>
          </span>
        </span>
        <div class="nav-actions">
          <span class="updated">
            <span class="pulse" aria-hidden="true"></span>
            每日 06:00 更新
          </span>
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
        </div>
      </div>
    </header>

    <main class="page">
      <section class="hero">
        <span class="eyebrow">
          <span class="pulse" aria-hidden="true"></span>
          每日自动更新
          <span class="sep" aria-hidden="true">·</span>
          <time>{{ updatedAt }}</time>
        </span>
        <h1>出海<span class="grad">三件套</span></h1>
        <p class="sub">
          eSIM 流量、接码号码、便宜 VPS，外加港卡 / 国际卡与 U 卡：统一入口，每天自动核查链接与公开价格并部署。
        </p>
      </section>

      <section class="grid" aria-label="站点入口">
        <NuxtLink class="card card-esim" to="/esim">
          <div class="card-top">
            <span class="icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18" />
                <path d="M12 3a14 14 0 0 1 0 18" />
                <path d="M12 3a14 14 0 0 0 0 18" />
              </svg>
            </span>
            <span class="count"><b>{{ esim.count }}</b> 家服务商</span>
          </div>
          <h2>eSIM 全网汇总</h2>
          <p>按流量、短信、通话三类整理主流可在线购买的个人 eSIM 与虚拟号码，含套餐价格、保号成本与使用限制。</p>
          <div class="meta">
            <span class="pill"><span class="dot" aria-hidden="true"></span>{{ esim.health }}</span>
            <span class="pill">最近核查 {{ esim.date }}</span>
          </div>
          <span class="cta">
            进入 eSIM 汇总
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m9 6 6 6-6 6" />
            </svg>
          </span>
        </NuxtLink>

        <NuxtLink class="card card-sms" to="/sms">
          <div class="card-top">
            <span class="icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
                <path d="M8 9h8M8 13h5" />
              </svg>
            </span>
            <span class="count"><b>{{ sms.count }}</b> 家平台</span>
          </div>
          <h2>接码雷达</h2>
          <p>国外付费、国内接码与免费公开 / 长租 / 开发短信服务，含价格速览、支付方式、长租与 API 能力筛选。</p>
          <div class="meta">
            <span class="pill"><span class="dot" aria-hidden="true"></span>{{ sms.health }}</span>
            <span class="pill">最近更新 {{ sms.date }}</span>
          </div>
          <span class="cta">
            进入接码雷达
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m9 6 6 6-6 6" />
            </svg>
          </span>
        </NuxtLink>

        <NuxtLink class="card card-vps" to="/vps">
          <div class="card-top">
            <span class="icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="4" width="18" height="7" rx="2" />
                <rect x="3" y="13" width="18" height="7" rx="2" />
                <path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6" />
              </svg>
            </span>
            <span class="count"><b>{{ vps.count }}</b> 家商家</span>
          </div>
          <h2>便宜 VPS 全网汇总</h2>
          <p>国际超便宜、亚洲优化线路、大厂 / 国内云三类商家，含套餐价格、线路、避坑要点与官网来源。</p>
          <div class="meta">
            <span class="pill"><span class="dot" aria-hidden="true"></span>{{ vps.health }}</span>
            <span class="pill">价格核查 {{ vps.date }}</span>
          </div>
          <span class="cta">
            进入 VPS 汇总
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m9 6 6 6-6 6" />
            </svg>
          </span>
        </NuxtLink>

        <NuxtLink class="card card-cards" to="/cards">
          <div class="card-top">
            <span class="icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2.5" y="5" width="19" height="14" rx="3" />
                <path d="M2.5 10h19" />
                <path d="M6.5 15h4" />
              </svg>
            </span>
            <span class="count"><b>{{ cards.count }}</b> 张卡</span>
          </div>
          <h2>港卡 / 国际卡</h2>
          <p>港卡、虚拟银行、新加坡卡、国内 0 年费国际卡与 U 卡，含邀请码、开户条件与管理费要点。</p>
          <div class="meta">
            <span class="pill"><span class="dot" aria-hidden="true"></span>{{ cards.invites }} 个邀请码</span>
            <span class="pill">整理于 {{ cards.date }}</span>
          </div>
          <span class="cta">
            进入港卡汇总
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m9 6 6 6-6 6" />
            </svg>
          </span>
        </NuxtLink>
      </section>

      <footer>
        <span>每日 06:00（北京时间）自动刷新数据并重新部署 · 信息仅供参考，以各官网为准</span>
        <span>© {{ year }} 出海三件套</span>
      </footer>
    </main>
  </div>
</template>

<style scoped>
.portal {
  --blue: var(--apple-blue);
  --green: var(--apple-green);
  --orange: var(--apple-orange);
  min-height: 100vh;
  font-family: var(--font-sans);
  font-size: 15px;
  line-height: 1.6;
  color: var(--apple-label);
  background-color: var(--apple-bg);
  background-image: radial-gradient(
    1100px 520px at 50% -260px,
    color-mix(in srgb, var(--apple-blue) 9%, transparent),
    transparent 70%
  );
  background-attachment: fixed;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  overflow-x: hidden;
}

.portal ::selection {
  background: var(--apple-blue);
  color: #fff;
}

.portal a {
  color: inherit;
  text-decoration: none;
}

.portal h1,
.portal h2,
.portal h3,
.portal p {
  margin: 0;
}

.nav {
  position: sticky;
  top: 0;
  z-index: 60;
  height: 56px;
  background: var(--apple-material);
  backdrop-filter: var(--apple-blur);
  -webkit-backdrop-filter: var(--apple-blur);
  border-bottom: 0.5px solid var(--apple-separator);
}

.nav-in {
  width: 100%;
  max-width: 1080px;
  height: 100%;
  margin-inline: auto;
  padding-inline: clamp(16px, 3vw, 28px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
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
  background: linear-gradient(180deg, #4da2ff 0%, #007aff 100%);
  box-shadow: 0 4px 12px -4px rgba(0, 122, 255, 0.55);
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
}

.updated {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
}

.pulse {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--apple-green);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--apple-green) 22%, transparent);
}

.icon-btn {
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

.page {
  width: 100%;
  max-width: 1080px;
  margin-inline: auto;
  padding: clamp(40px, 6vw, 72px) clamp(16px, 3vw, 28px) 40px;
}

.hero {
  text-align: center;
  margin-bottom: clamp(28px, 5vw, 44px);
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--apple-bg-elevated);
  color: var(--apple-label-2);
  font-size: 12.5px;
  font-weight: 500;
  box-shadow: var(--apple-shadow-1);
}

.eyebrow time {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--apple-label-3);
  font-variant-numeric: tabular-nums;
}

.sep {
  color: var(--apple-label-3);
}

h1 {
  margin-top: 20px;
  font-size: clamp(36px, 6vw, 54px);
  line-height: 1.08;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.grad {
  background: linear-gradient(100deg, var(--apple-blue) 0%, var(--apple-indigo) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.sub {
  max-width: 620px;
  margin: 16px auto 0;
  color: var(--apple-label-2);
  font-size: clamp(14px, 1.5vw, 16px);
  line-height: 1.65;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 14px;
}

.card {
  --accent: var(--blue);
  --accent-soft: color-mix(in srgb, var(--blue) 12%, transparent);
  --accent-text: color-mix(in srgb, var(--blue) 82%, var(--apple-label));
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 22px;
  border-radius: 22px;
  border: 0;
  background: var(--apple-bg-elevated);
  box-shadow: var(--apple-shadow-1);
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: var(--apple-shadow-2);
}

.card-esim {
  --accent: var(--blue);
  --accent-soft: color-mix(in srgb, var(--blue) 12%, transparent);
  --accent-text: color-mix(in srgb, var(--blue) 82%, var(--apple-label));
}

.card-sms {
  --accent: var(--green);
  --accent-soft: color-mix(in srgb, var(--green) 14%, transparent);
  --accent-text: color-mix(in srgb, var(--green) 78%, var(--apple-label));
}

.card-vps {
  --accent: var(--orange);
  --accent-soft: color-mix(in srgb, var(--orange) 14%, transparent);
  --accent-text: color-mix(in srgb, var(--orange) 78%, var(--apple-label));
}

.card-cards {
  --accent: var(--apple-purple);
  --accent-soft: color-mix(in srgb, var(--apple-purple) 14%, transparent);
  --accent-text: color-mix(in srgb, var(--apple-purple) 78%, var(--apple-label));
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  flex: none;
  border-radius: 13px;
  color: #fff;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--accent) 78%, #fff) 0%,
    var(--accent) 100%
  );
  box-shadow: 0 6px 16px -6px color-mix(in srgb, var(--accent) 65%, transparent);
}

.icon svg {
  width: 24px;
  height: 24px;
}

.count {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent-text);
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.count b {
  font-size: 15px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.card h2 {
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.card p {
  color: var(--apple-label-2);
  font-size: 13.5px;
  line-height: 1.6;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: auto;
  padding-top: 4px;
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.pill .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
}

.cta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-top: 4px;
  padding-top: 12px;
  border-top: 0.5px solid var(--apple-separator);
  color: var(--accent-text);
  font-size: 13.5px;
  font-weight: 600;
}

.cta svg {
  width: 15px;
  height: 15px;
  transition: transform 0.16s ease;
}

.card:hover .cta svg {
  transform: translateX(3px);
}

footer {
  margin-top: clamp(32px, 5vw, 48px);
  padding-top: 20px;
  border-top: 0.5px solid var(--apple-separator);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 20px;
  color: var(--apple-label-3);
  font-size: 12px;
}

@media (prefers-reduced-motion: reduce) {
  .portal *,
  .portal *::before,
  .portal *::after {
    transition-duration: 0.01ms !important;
  }
}
</style>
