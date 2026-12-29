<script setup lang="ts">
import portalSummary from '~~/data/portal/summary.json'
import { getPriceStats } from '~/lib/portal/stats'
import { formatUsd, generalFeedbackUrl, SITE_META } from '~/lib/portal/sites'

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

const { init } = useAppTheme()
const { openSearch } = useGlobalSearch()
const { openDrawer } = useFavoritesUI()
const { total: favTotal, load: loadFavorites } = useFavorites()

onMounted(() => {
  init()
  loadFavorites()
})

const priceStats = getPriceStats()
const trackedCount =
  Object.keys(priceStats.sites.esim).length +
  Object.keys(priceStats.sites.sms).length +
  Object.keys(priceStats.sites.vps).length
const esimTracked = Object.keys(priceStats.sites.esim).length
const smsTracked = Object.keys(priceStats.sites.sms).length
const vpsTracked = Object.keys(priceStats.sites.vps).length

const scenarios = [
  {
    key: 'verify',
    title: '注册海外服务 / 收验证码',
    desc: '需要一个能收短信的号码？先看接码平台，再看真号码 eSIM。',
    color: '#34c759',
    soft: 'rgba(52, 199, 89, 0.14)',
    icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/><path d="M8 9h8M8 13h5"/>',
    links: [
      { label: '接码 · 支持 API', to: '/sms?cat=foreign&caps=api' },
      { label: '接码 · 可长租', to: '/sms?cat=foreign&caps=rent' },
      { label: 'eSIM · 真号码', to: '/esim?cat=real' },
    ],
  },
  {
    key: 'travel',
    title: '出国旅行上网',
    desc: '按目的地和天数挑流量 eSIM，先看低价档，再看全球/亚洲覆盖。',
    color: '#007aff',
    soft: 'rgba(0, 122, 255, 0.12)',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/>',
    links: [
      { label: '流量 eSIM · ≤$10', to: '/esim?cat=data&price=10' },
      { label: '短期 ≤7 天', to: '/esim?cat=data&days=short' },
      { label: '全球覆盖', to: '/esim?region=global' },
    ],
  },
  {
    key: 'server',
    title: '建站 / 跑服务',
    desc: '预算优先看国际超便宜，需要稳定线路看亚洲优化，要发票/生态看大厂云。',
    color: '#ff9500',
    soft: 'rgba(255, 149, 0, 0.14)',
    icon: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/>',
    links: [
      { label: '超便宜 · ≤$10/月', to: '/vps?cat=cheap&price=10' },
      { label: '支持支付宝', to: '/vps?caps=a' },
      { label: '亚洲优化', to: '/vps?cat=asia' },
    ],
  },
  {
    key: 'card',
    title: '开港卡 / 海外消费',
    desc: '需要实体卡、邀请码或不想赴港？按条件筛一遍再决定。',
    color: '#af52de',
    soft: 'rgba(175, 82, 222, 0.14)',
    icon: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/><path d="M6.5 15h4"/>',
    links: [
      { label: '港卡 / 虚拟银行', to: '/cards?cat=hk' },
      { label: '有实体卡', to: '/cards?physical=1' },
      { label: '带邀请码', to: '/cards?invite=1' },
    ],
  },
  {
    key: 'keep',
    title: '长期养号 / 保号',
    desc: '需要长期收码就看可长租的接码平台，或能长期保号的真号码 eSIM。',
    color: '#5856d6',
    soft: 'rgba(88, 86, 214, 0.12)',
    icon: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
    links: [
      { label: '接码 · 可长租', to: '/sms?caps=rent' },
      { label: 'eSIM · 真号码 + 短信', to: '/esim?cat=real&caps=sms' },
      { label: 'eSIM · 虚拟号码', to: '/esim?cat=virtual' },
    ],
  },
]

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
    <PortalHeader />

    <main class="page">
      <SharedFavoritesBanner />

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
          <button type="button" class="hero-search" @click="openSearch">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span>搜索 eSIM / 接码 / VPS / 港卡…</span>
            <kbd>⌘K</kbd>
          </button>
          <div class="hero-actions">
            <a class="hero-btn" href="#sites" @click.prevent="browseAll">
              浏览全部工具
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 5v14M6 13l6 6 6-6" />
              </svg>
            </a>
            <button type="button" class="hero-btn ghost" @click="openDrawer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" />
              </svg>
              我的清单
              <span v-if="favTotal > 0" class="hero-count">{{ favTotal }}</span>
            </button>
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

      <section class="scenarios" aria-labelledby="scenarios-title">
        <div class="section-head">
          <div>
            <p class="eyebrow">场景向导</p>
            <h2 id="scenarios-title">我要做什么？</h2>
            <p class="section-sub">按需求直接跳到对应站点，并自动带上筛选条件。</p>
          </div>
        </div>
        <div class="scenario-grid">
          <article
            v-for="scenario in scenarios"
            :key="scenario.key"
            class="scenario"
            :style="{ '--scenario-color': scenario.color, '--scenario-soft': scenario.soft }"
          >
            <div class="scenario-top">
              <span class="scenario-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" v-html="scenario.icon" />
              </span>
              <h3>{{ scenario.title }}</h3>
            </div>
            <p>{{ scenario.desc }}</p>
            <div class="scenario-links">
              <NuxtLink v-for="link in scenario.links" :key="link.to" class="scenario-link" :to="link.to">
                {{ link.label }}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="m9 6 6 6-6 6" />
                </svg>
              </NuxtLink>
            </div>
          </article>
        </div>
      </section>

      <section class="track" aria-labelledby="track-title">
        <div class="section-head">
          <div>
            <p class="eyebrow">价格追踪</p>
            <h2 id="track-title">每天记录价格，降价一眼看到</h2>
            <p class="section-sub">
              已追踪 {{ trackedCount }} 个条目 · 已记录 {{ priceStats.days }} 天<template v-if="priceStats.firstDate">（{{ priceStats.firstDate }} 起）</template>
            </p>
          </div>
          <NuxtLink class="track-link" to="/changelog">
            查看更新日志
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m9 6 6 6-6 6" />
            </svg>
          </NuxtLink>
        </div>

        <div v-if="priceStats.drops.length" class="track-list">
          <NuxtLink
            v-for="drop in priceStats.drops.slice(0, 6)"
            :key="`${drop.site}:${drop.id}`"
            class="track-item"
            :to="{ path: SITE_META[drop.site].href, query: { q: drop.name } }"
          >
            <span class="track-site">{{ SITE_META[drop.site].short }}</span>
            <b>{{ drop.name }}</b>
            <span class="track-change">{{ drop.fromText }} → {{ drop.toText }}</span>
            <span class="track-down">↓ {{ formatUsd(drop.change) }}</span>
          </NuxtLink>
        </div>
        <div v-else class="track-empty">
          <span class="track-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
              <path d="M12 7v5l3 2" />
            </svg>
          </span>
          <div>
            <b>价格基线已建立</b>
            <p>
              今日已记录 eSIM {{ esimTracked }} · 接码 {{ smsTracked }} · VPS {{ vpsTracked }} 个价格。明天 06:00 刷新后，这里会显示降价与涨价，卡片上也会出现「近 7 天最低」。
            </p>
          </div>
        </div>
      </section>

      <footer>
        <span>每日 06:00（北京时间）自动刷新数据并重新部署 · 信息仅供参考，以各官网为准</span>
        <span class="foot-links">
          <NuxtLink to="/changelog">更新日志</NuxtLink>
          <a :href="generalFeedbackUrl()" target="_blank" rel="noopener noreferrer">数据纠错 / 反馈</a>
          <span>© {{ year }} 出海补给站</span>
        </span>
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

.pulse {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--apple-green);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--apple-green) 22%, transparent);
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

.hero-search {
  display: flex;
  align-items: center;
  gap: 8px;
  width: min(420px, 100%);
  height: 44px;
  margin-top: 20px;
  padding: 0 12px 0 14px;
  border: 0.5px solid var(--apple-separator);
  border-radius: 999px;
  background: color-mix(in srgb, var(--apple-bg-elevated) 88%, transparent);
  color: var(--apple-label-2);
  font-family: inherit;
  font-size: 13.5px;
  text-align: left;
  box-shadow: var(--apple-shadow-1);
  cursor: pointer;
  transition:
    box-shadow 0.18s var(--apple-ease),
    transform 0.18s var(--apple-ease);
}

.hero-search:hover {
  transform: translateY(-1px);
  box-shadow: var(--apple-shadow-2);
}

.hero-search svg {
  width: 16px;
  height: 16px;
  flex: none;
  color: var(--apple-label-3);
}

.hero-search span {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hero-search kbd {
  flex: none;
  padding: 2px 7px;
  border-radius: 6px;
  background: var(--apple-fill-3);
  color: var(--apple-label-3);
  font-family: var(--font-mono);
  font-size: 10.5px;
  line-height: 1.5;
}

.hero-btn.ghost {
  background: var(--apple-bg-elevated);
  color: var(--apple-label);
  border: 0.5px solid var(--apple-separator);
  box-shadow: var(--apple-shadow-1);
}

.hero-btn.ghost:hover {
  background: var(--apple-bg-elevated);
  box-shadow: var(--apple-shadow-2);
  filter: none;
}

.hero-count {
  display: inline-grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--apple-blue) 14%, transparent);
  color: var(--apple-blue);
  font-size: 11px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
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

.scenarios,
.track {
  margin-top: clamp(36px, 5vw, 56px);
}

.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.section-head .eyebrow {
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
  color: var(--apple-blue);
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.section-head h2 {
  margin: 6px 0 0;
  font-size: clamp(22px, 2.8vw, 28px);
  font-weight: 700;
  letter-spacing: -0.03em;
}

.section-sub {
  margin: 5px 0 0;
  color: var(--apple-label-3);
  font-size: 12.5px;
  line-height: 1.6;
}

.scenario-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 12px;
}

.scenario {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 18px;
  border-radius: 20px;
  background: var(--apple-bg-elevated);
  border: 0.5px solid var(--apple-separator);
  box-shadow: var(--apple-shadow-1);
  transition:
    transform 0.2s var(--apple-ease),
    box-shadow 0.2s var(--apple-ease);
}

.scenario:hover {
  transform: translateY(-2px);
  box-shadow: var(--apple-shadow-2);
}

.scenario-top {
  display: flex;
  align-items: center;
  gap: 9px;
}

.scenario-icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 10px;
  background: var(--scenario-soft);
  color: var(--scenario-color);
}

.scenario-icon svg {
  width: 17px;
  height: 17px;
}

.scenario h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.scenario p {
  margin: 0;
  color: var(--apple-label-2);
  font-size: 12.5px;
  line-height: 1.6;
}

.scenario-links {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: auto;
  padding-top: 4px;
}

.scenario-link {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
  font-size: 12px;
  font-weight: 500;
  text-decoration: none;
  transition:
    color 0.15s ease,
    background 0.15s ease;
}

.scenario-link:hover {
  background: var(--scenario-soft);
  color: var(--scenario-color);
}

.scenario-link svg {
  width: 11px;
  height: 11px;
}

.track-link {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 7px 14px;
  border-radius: 999px;
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
  font-size: 12.5px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  transition:
    color 0.15s ease,
    background 0.15s ease;
}

.track-link:hover {
  color: var(--apple-label);
  background: var(--apple-fill-2);
}

.track-link svg {
  width: 12px;
  height: 12px;
}

.track-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 8px;
}

.track-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 14px;
  background: var(--apple-bg-elevated);
  border: 0.5px solid var(--apple-separator);
  box-shadow: var(--apple-shadow-1);
  text-decoration: none;
  min-width: 0;
  transition:
    transform 0.16s ease,
    box-shadow 0.16s ease;
}

.track-item:hover {
  transform: translateY(-1px);
  box-shadow: var(--apple-shadow-2);
}

.track-site {
  flex: none;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
  font-size: 10.5px;
  font-weight: 600;
}

.track-item b {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  font-weight: 600;
}

.track-change {
  margin-left: auto;
  flex: none;
  color: var(--apple-label-3);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

.track-down {
  flex: none;
  color: var(--apple-green);
  font-size: 11.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.track-empty {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  border-radius: 18px;
  background: var(--apple-bg-elevated);
  border: 0.5px solid var(--apple-separator);
  box-shadow: var(--apple-shadow-1);
}

.track-empty-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: 10px;
  background: color-mix(in srgb, var(--apple-blue) 12%, transparent);
  color: var(--apple-blue);
}

.track-empty-icon svg {
  width: 18px;
  height: 18px;
}

.track-empty b {
  font-size: 13.5px;
  font-weight: 600;
}

.track-empty p {
  margin: 3px 0 0;
  color: var(--apple-label-2);
  font-size: 12.5px;
  line-height: 1.6;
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

.foot-links {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 14px;
}

.foot-links a {
  color: var(--apple-label-2);
  text-decoration: none;
  transition: color 0.15s ease;
}

.foot-links a:hover {
  color: var(--apple-blue);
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

  .hero-search {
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
