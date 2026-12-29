<script setup lang="ts">
import portalSummary from '~~/data/portal/summary.json'

useHead({
  title: '出海补给站 · eSIM / 接码 / VPS / 港卡',
  meta: [
    {
      name: 'description',
      content:
        '出海补给站：eSIM 全网汇总、接码雷达、便宜 VPS 全网汇总与港卡 / 国际卡汇总的统一入口，每天自动核查链接与价格并更新。',
    },
  ],
})

const { theme, init, toggle } = useAppTheme()
const mounted = ref(false)

onMounted(() => {
  init()
  mounted.value = true
})

function formatDateTime(iso?: string | null): string {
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

function health(
  summary: { ok?: number; total?: number } | null | undefined,
  fallbackTotal: number,
): string {
  if (!summary) return '链接待核查'
  const ok = summary.ok ?? 0
  const total = summary.total ?? fallbackTotal
  return `${ok} / ${total} 链接正常`
}

const updatedAt = formatDateTime(portalSummary.latest || portalSummary.generatedAt)
const year = new Date().getFullYear()

const esim = {
  count: portalSummary.esim.count,
  health: health(portalSummary.esim.health, portalSummary.esim.count),
  date: portalSummary.esim.date || '—',
}

const sms = {
  count: portalSummary.sms.count,
  health: health(portalSummary.sms.health, portalSummary.sms.count),
  date: formatDateTime(portalSummary.sms.date),
}

const vps = {
  count: portalSummary.vps.count,
  health: health(portalSummary.vps.health, portalSummary.vps.count),
  date: portalSummary.vps.date || '—',
}

const cards = {
  count: portalSummary.cards.count,
  invites: portalSummary.cards.invites,
  date: portalSummary.cards.date || '—',
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const sitesFlash = ref(false)
let flashTimer: ReturnType<typeof setTimeout> | undefined

function browseAll() {
  const el = document.getElementById('sites')
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  sitesFlash.value = false
  requestAnimationFrame(() => {
    sitesFlash.value = true
  })
  if (flashTimer) clearTimeout(flashTimer)
  flashTimer = setTimeout(() => {
    sitesFlash.value = false
  }, 1300)
}

onBeforeUnmount(() => {
  if (flashTimer) clearTimeout(flashTimer)
})
</script>

<template>
  <div class="portal">
    <header class="nav">
      <div class="nav-in">
        <NuxtLink class="brand" to="/" aria-label="出海补给站 首页" @click="scrollToTop">
          <span class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
              <path d="m3 8 9 5 9-5" />
              <path d="M12 13v8" />
            </svg>
          </span>
          <span class="brand-text">
            <span class="brand-name">出海补给站</span>
            <span class="brand-sub">CHUHAI SUPPLY</span>
          </span>
        </NuxtLink>
        <SiteSwitcher />
        <div class="nav-actions">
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
          <a
            class="icon-btn gh-btn"
            href="https://github.com/ice-a"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub · ice-a"
            title="GitHub · ice-a"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
            </svg>
          </a>
          <a
            class="icon-btn repo-btn"
            href="https://github.com/ice-a/chuhai-kit"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="项目仓库 ice-a/chuhai-kit"
            title="项目仓库 · ice-a/chuhai-kit"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m16 18 6-6-6-6" />
              <path d="m8 6-6 6 6 6" />
            </svg>
          </a>
          <a
            class="icon-btn blog-btn"
            href="https://020417.xyz"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="博客 020417.xyz"
            title="博客 · 020417.xyz"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18" />
              <path d="M12 3a14 14 0 0 1 0 18" />
              <path d="M12 3a14 14 0 0 0 0 18" />
            </svg>
          </a>
        </div>
      </div>
    </header>

    <main class="page">
      <section class="hero">
        <div class="hero-copy">
          <span class="eyebrow">
            <span class="pulse" aria-hidden="true"></span>
            每日 06:00 自动更新
            <span class="sep" aria-hidden="true">·</span>
            <time>{{ updatedAt }}</time>
          </span>
          <h1>出海<span class="grad">补给站</span></h1>
          <p class="sub">
            eSIM 流量、接码号码、便宜 VPS、港卡 / 国际卡与 U 卡——出海路上需要的，一站备齐。
          </p>
          <div class="hero-actions">
            <a class="hero-btn" href="#sites" @click.prevent="browseAll">
              浏览全部工具
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 5v14M6 13l6 6 6-6" />
              </svg>
            </a>
            <span class="hero-note">4 个分类 · 一站备齐</span>
          </div>
        </div>

        <div class="hero-visual">
          <div class="hero-glow" aria-hidden="true"></div>
          <div class="tiles">
            <NuxtLink class="tile tile-esim" to="/esim" prefetch-on="interaction">
              <span class="tile-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18" />
                  <path d="M12 3a14 14 0 0 1 0 18" />
                  <path d="M12 3a14 14 0 0 0 0 18" />
                </svg>
              </span>
              <span class="tile-text">
                <b>eSIM 流量</b>
                <small>{{ esim.count }} 家服务商</small>
              </span>
            </NuxtLink>

            <NuxtLink class="tile tile-sms" to="/sms" prefetch-on="interaction">
              <span class="tile-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
                  <path d="M8 9h8M8 13h5" />
                </svg>
              </span>
              <span class="tile-text">
                <b>接码号码</b>
                <small>{{ sms.count }} 家平台</small>
              </span>
            </NuxtLink>

            <NuxtLink class="tile tile-vps" to="/vps" prefetch-on="interaction">
              <span class="tile-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="4" width="18" height="7" rx="2" />
                  <rect x="3" y="13" width="18" height="7" rx="2" />
                  <path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6" />
                </svg>
              </span>
              <span class="tile-text">
                <b>便宜 VPS</b>
                <small>{{ vps.count }} 家商家</small>
              </span>
            </NuxtLink>

            <NuxtLink class="tile tile-cards" to="/cards" prefetch-on="interaction">
              <span class="tile-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="2.5" y="5" width="19" height="14" rx="3" />
                  <path d="M2.5 10h19" />
                  <path d="M6.5 15h4" />
                </svg>
              </span>
              <span class="tile-text">
                <b>港卡 / 国际卡</b>
                <small>{{ cards.count }} 张卡</small>
              </span>
            </NuxtLink>
          </div>
        </div>
      </section>

      <section id="sites" class="grid" :class="{ 'sites-flash': sitesFlash }" aria-label="站点入口">
        <NuxtLink class="card card-esim" to="/esim" prefetch-on="interaction">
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

        <NuxtLink class="card card-sms" to="/sms" prefetch-on="interaction">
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

        <NuxtLink class="card card-vps" to="/vps" prefetch-on="interaction">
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

        <NuxtLink class="card card-cards" to="/cards" prefetch-on="interaction">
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
        <span>© {{ year }} 出海补给站</span>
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
  background-image:
    radial-gradient(
      900px 480px at 12% -10%,
      color-mix(in srgb, var(--apple-blue) 12%, transparent),
      transparent 70%
    ),
    radial-gradient(
      820px 460px at 92% 0%,
      color-mix(in srgb, var(--apple-purple) 10%, transparent),
      transparent 70%
    );
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  overflow-x: clip;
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
  padding: 10px clamp(12px, 3vw, 24px);
  background: transparent;
  pointer-events: none;
}

.nav-in {
  width: 100%;
  max-width: 1120px;
  height: 56px;
  margin-inline: auto;
  padding: 0 10px 0 14px;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
  border-radius: 999px;
  background: var(--apple-material);
  backdrop-filter: var(--apple-blur);
  -webkit-backdrop-filter: var(--apple-blur);
  border: 0.5px solid var(--apple-glass-border);
  box-shadow: var(--apple-glass-shadow), var(--apple-glass-highlight);
  pointer-events: auto;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex: none;
  justify-self: start;
  min-width: 0;
}

.nav-in :deep(.site-switcher) {
  justify-self: center;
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
  background: linear-gradient(180deg, #5ac8fa 0%, #007aff 55%, #5856d6 100%);
  box-shadow: 0 4px 12px -4px rgba(88, 86, 214, 0.55);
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
  justify-self: end;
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
  max-width: 1120px;
  margin-inline: auto;
  padding: clamp(28px, 4.5vw, 56px) clamp(16px, 3vw, 28px) 40px;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  align-items: center;
  gap: clamp(28px, 5vw, 56px);
  margin-bottom: clamp(36px, 5vw, 56px);
}

.hero-copy {
  min-width: 0;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 15px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--apple-bg-elevated) 82%, transparent);
  border: 0.5px solid var(--apple-separator);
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
  font-size: clamp(42px, 6.8vw, 68px);
  line-height: 1.03;
  font-weight: 700;
  letter-spacing: -0.04em;
}

.grad {
  background: linear-gradient(100deg, var(--apple-blue) 0%, var(--apple-indigo) 52%, var(--apple-purple) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.sub {
  max-width: 480px;
  margin: 16px 0 0;
  color: var(--apple-label-2);
  font-size: clamp(14px, 1.5vw, 16px);
  line-height: 1.7;
}

.hero-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 16px;
  margin-top: 26px;
}

.hero-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 44px;
  padding: 0 20px;
  border-radius: 999px;
  background: var(--apple-blue);
  color: #fff;
  font-size: 14.5px;
  font-weight: 600;
  box-shadow: 0 10px 22px -10px color-mix(in srgb, var(--apple-blue) 75%, transparent);
  transition:
    transform 0.16s ease,
    box-shadow 0.16s ease,
    filter 0.16s ease;
}

.hero-btn:hover {
  transform: translateY(-1px);
  filter: brightness(1.05);
  box-shadow: 0 14px 26px -10px color-mix(in srgb, var(--apple-blue) 80%, transparent);
}

.hero-btn svg {
  width: 15px;
  height: 15px;
}

.hero-note {
  color: var(--apple-label-3);
  font-size: 12.5px;
  font-weight: 500;
}

.hero-visual {
  position: relative;
  min-width: 0;
}

.hero-glow {
  position: absolute;
  inset: -48px -36px;
  z-index: 0;
  background:
    radial-gradient(260px 210px at 18% 18%, color-mix(in srgb, var(--apple-blue) 30%, transparent), transparent 70%),
    radial-gradient(260px 210px at 86% 22%, color-mix(in srgb, var(--apple-green) 24%, transparent), transparent 70%),
    radial-gradient(260px 210px at 16% 84%, color-mix(in srgb, var(--apple-orange) 26%, transparent), transparent 70%),
    radial-gradient(260px 210px at 86% 86%, color-mix(in srgb, var(--apple-purple) 28%, transparent), transparent 70%);
  -webkit-mask-image: radial-gradient(ellipse 72% 72% at 50% 50%, #000 42%, transparent 100%);
  mask-image: radial-gradient(ellipse 72% 72% at 50% 50%, #000 42%, transparent 100%);
  opacity: 0.9;
  pointer-events: none;
}

.tiles {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.tile {
  --tile-accent: var(--apple-blue);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px;
  border-radius: 20px;
  background: color-mix(in srgb, var(--apple-bg-elevated) 92%, transparent);
  border: 0.5px solid var(--apple-separator);
  box-shadow: var(--apple-shadow-1);
  transition:
    transform 0.22s var(--apple-ease),
    box-shadow 0.22s var(--apple-ease);
}

.tile:hover {
  transform: translateY(-2px);
  box-shadow: var(--apple-shadow-2);
}

.tile:nth-child(even) {
  margin-top: 18px;
}

.tile-esim {
  --tile-accent: var(--apple-blue);
}

.tile-sms {
  --tile-accent: var(--apple-green);
}

.tile-vps {
  --tile-accent: var(--apple-orange);
}

.tile-cards {
  --tile-accent: var(--apple-purple);
}

.tile-icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex: none;
  border-radius: 12px;
  color: #fff;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--tile-accent) 78%, #fff) 0%,
    var(--tile-accent) 100%
  );
  box-shadow: 0 8px 16px -8px color-mix(in srgb, var(--tile-accent) 70%, transparent);
}

.tile-icon svg {
  width: 19px;
  height: 19px;
}

.tile-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.25;
}

.tile-text b {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tile-text small {
  margin-top: 2px;
  color: var(--apple-label-3);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 14px;
  scroll-margin-top: 72px;
}

.grid.sites-flash .card {
  transform: translateY(-3px);
  box-shadow:
    0 0 0 2px color-mix(in srgb, var(--accent) 50%, transparent),
    var(--apple-shadow-2);
}

.card {
  --accent: var(--blue);
  --accent-soft: color-mix(in srgb, var(--blue) 12%, transparent);
  --accent-text: color-mix(in srgb, var(--blue) 82%, var(--apple-label));
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 24px;
  border-radius: 24px;
  border: 0.5px solid var(--apple-separator);
  background: var(--apple-bg-elevated);
  box-shadow: var(--apple-shadow-1);
  transition:
    transform 0.22s var(--apple-ease),
    box-shadow 0.22s var(--apple-ease);
}

.card:hover {
  transform: translateY(-3px);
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
  width: 50px;
  height: 50px;
  flex: none;
  border-radius: 14px;
  color: #fff;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--accent) 78%, #fff) 0%,
    var(--accent) 100%
  );
  box-shadow: 0 8px 18px -8px color-mix(in srgb, var(--accent) 70%, transparent);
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

@media (max-width: 860px) {
  .hero {
    grid-template-columns: 1fr;
    gap: 30px;
    text-align: center;
  }

  .sub {
    margin-inline: auto;
  }

  .hero-actions {
    justify-content: center;
  }

  .hero-visual {
    width: 100%;
    max-width: 440px;
    margin-inline: auto;
  }
}

@media (max-width: 1023px) {
  .nav {
    padding: 8px 12px;
  }

  .nav-in {
    display: flex;
    flex-wrap: wrap;
    height: auto;
    min-height: 52px;
    padding: 8px 10px 8px 12px;
    gap: 6px 10px;
    border-radius: 24px;
  }

  .brand {
    order: 1;
  }

  .nav-actions {
    order: 2;
    margin-left: auto;
  }

  .nav-in :deep(.site-switcher) {
    order: 3;
    flex: 1 0 100%;
    width: 100%;
  }
}

@media (max-width: 340px) {
  .brand-sub {
    display: none;
  }

  .nav-actions {
    gap: 6px;
  }

  .icon-btn {
    width: 30px;
    height: 30px;
  }
}

@media (max-width: 420px) {
  .tile {
    padding: 12px;
    gap: 9px;
    border-radius: 16px;
  }

  .tile-icon {
    width: 34px;
    height: 34px;
    border-radius: 10px;
  }

  .tile-icon svg {
    width: 17px;
    height: 17px;
  }

  .tile-text b {
    font-size: 13px;
  }

  .tile-text small {
    font-size: 11px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .portal *,
  .portal *::before,
  .portal *::after {
    transition-duration: 0.01ms !important;
  }
}
</style>
