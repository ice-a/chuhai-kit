<script setup lang="ts">
import changelogData from '~~/data/portal/changelog.json'
import type { SiteKey } from '~/lib/portal/parse'
import { getPriceStats } from '~/lib/portal/stats'
import { formatDateLabel, formatUsd, generalFeedbackUrl, SITE_KEYS, SITE_META } from '~/lib/portal/sites'

interface ChangeItem {
  id: string
  name: string
}

interface PriceChangeItem extends ChangeItem {
  from: number
  to: number
  fromText: string
  toText: string
}

interface StatusChangeItem extends ChangeItem {
  from: string | null
  to: string | null
}

interface InviteChangeItem extends ChangeItem {
  from: string | null
  to: string | null
}

interface SiteDay {
  total: number
  baseline: boolean
  added: ChangeItem[]
  removed: ChangeItem[]
  priceChanged: PriceChangeItem[]
  statusChanged: StatusChangeItem[]
  inviteChanged: InviteChangeItem[]
}

interface Day {
  date: string
  sites: Partial<Record<SiteKey, SiteDay>>
}

const days = (changelogData as unknown as { days: Day[] }).days
const priceStats = getPriceStats()

useHead({
  title: '更新日志 · 出海补给站',
  meta: [
    {
      name: 'description',
      content: '出海补给站每日更新日志：记录 eSIM、接码、VPS、港卡的新增、移除、价格变化与状态变化。',
    },
  ],
})

const STATUS_LABELS: Record<string, string> = {
  active: '正常',
  warning: '注意',
  warn: '注意',
  discontinued: '停运',
  dead: '失效',
}

function statusLabel(value: string | null): string {
  if (!value) return '—'
  return STATUS_LABELS[value] ?? value
}

function changeCount(siteDay: SiteDay): number {
  return (
    siteDay.added.length +
    siteDay.removed.length +
    siteDay.priceChanged.length +
    siteDay.statusChanged.length +
    siteDay.inviteChanged.length
  )
}

function hasChanges(siteDay: SiteDay): boolean {
  return changeCount(siteDay) > 0
}

const totalChanges = computed(() =>
  days.reduce(
    (sum, day) =>
      sum +
      SITE_KEYS.reduce((daySum, site) => {
        const siteDay = day.sites[site]
        return daySum + (siteDay && !siteDay.baseline ? changeCount(siteDay) : 0)
      }, 0),
    0,
  ),
)

const trackedCount =
  Object.keys(priceStats.sites.esim).length +
  Object.keys(priceStats.sites.sms).length +
  Object.keys(priceStats.sites.vps).length

function siteDayEntries(day: Day): Array<{ site: SiteKey; siteDay: SiteDay }> {
  return SITE_KEYS.flatMap((site) => {
    const siteDay = day.sites[site]
    return siteDay ? [{ site, siteDay }] : []
  })
}
</script>

<template>
  <div class="changelog-page">
    <PortalHeader />

    <main class="page">
      <section class="intro">
        <p class="eyebrow">更新日志</p>
        <h1>每天记录一点<span class="grad">变化</span></h1>
        <p class="sub">
          每天 06:00（北京时间）自动对比 4 个站点的数据，记录新增、移除、价格变化与状态变化。价格历史从
          {{ priceStats.firstDate || '今天' }} 开始累积，已追踪 {{ trackedCount }} 个条目。
        </p>
        <div class="intro-meta">
          <span class="meta-pill"><b>{{ priceStats.days }}</b> 天记录</span>
          <span class="meta-pill"><b>{{ totalChanges }}</b> 条变化</span>
          <span class="meta-pill">最近更新 {{ priceStats.lastDate || '—' }}</span>
          <NuxtLink class="meta-link" to="/">← 返回首页</NuxtLink>
        </div>
      </section>

      <section v-if="priceStats.drops.length || priceStats.rises.length" class="price-changes" aria-labelledby="price-changes-title">
        <h2 id="price-changes-title">最近价格变化</h2>
        <div class="price-grid">
          <NuxtLink
            v-for="item in [...priceStats.drops, ...priceStats.rises].slice(0, 8)"
            :key="`${item.site}:${item.id}`"
            class="price-item"
            :to="{ path: SITE_META[item.site].href, query: { q: item.name } }"
          >
            <span class="site-tag" :style="{ '--site-color': SITE_META[item.site].color, '--site-soft': SITE_META[item.site].soft }">
              {{ SITE_META[item.site].short }}
            </span>
            <b>{{ item.name }}</b>
            <span class="price-from">{{ item.fromText }} → {{ item.toText }}</span>
            <span class="price-delta" :class="item.change < 0 ? 'down' : 'up'">
              {{ item.change < 0 ? '↓' : '↑' }} {{ formatUsd(item.change) }}
            </span>
          </NuxtLink>
        </div>
      </section>

      <section class="timeline" aria-label="每日更新记录">
        <article v-for="day in days" :key="day.date" class="day">
          <header class="day-head">
            <div class="day-date">
              <span class="day-dot" aria-hidden="true"></span>
              <h2>{{ day.date }}</h2>
              <span class="day-label">{{ formatDateLabel(day.date) }}</span>
              <span v-if="day.date === priceStats.lastDate" class="day-today">最新</span>
            </div>
            <span class="day-count">
              {{ SITE_KEYS.reduce((sum, site) => sum + (day.sites[site]?.total ?? 0), 0) }} 个条目
            </span>
          </header>

          <div class="site-days">
            <section
              v-for="entry in siteDayEntries(day)"
              :key="entry.site"
              class="site-day"
              :style="{ '--site-color': SITE_META[entry.site].color, '--site-soft': SITE_META[entry.site].soft }"
            >
              <header class="site-day-head">
                <span class="site-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" v-html="SITE_META[entry.site].icon" />
                </span>
                <h3>{{ SITE_META[entry.site].label }}</h3>
                <span class="site-total">{{ entry.siteDay.total }} 项</span>
                <span v-if="entry.siteDay.baseline" class="site-state baseline">基线建立</span>
                <span v-else-if="!hasChanges(entry.siteDay)" class="site-state quiet">无变化</span>
                <span v-else class="site-state changed">{{ changeCount(entry.siteDay) }} 条变化</span>
              </header>

              <p v-if="entry.siteDay.baseline" class="baseline-note">
                首次记录基线：共 {{ entry.siteDay.total }} 个条目。后续每日刷新会在这里显示新增、移除、价格与状态变化。
              </p>
              <p v-else-if="!hasChanges(entry.siteDay)" class="quiet-note">今日无变化。</p>

              <div v-else class="change-lists">
                <div v-if="entry.siteDay.added.length" class="change-group">
                  <span class="change-label add">新增 {{ entry.siteDay.added.length }}</span>
                  <ul>
                    <li v-for="item in entry.siteDay.added" :key="item.id">
                      <span class="mark add">+</span>{{ item.name }}
                    </li>
                  </ul>
                </div>
                <div v-if="entry.siteDay.removed.length" class="change-group">
                  <span class="change-label remove">移除 {{ entry.siteDay.removed.length }}</span>
                  <ul>
                    <li v-for="item in entry.siteDay.removed" :key="item.id">
                      <span class="mark remove">−</span>{{ item.name }}
                    </li>
                  </ul>
                </div>
                <div v-if="entry.siteDay.priceChanged.length" class="change-group">
                  <span class="change-label price">价格变化 {{ entry.siteDay.priceChanged.length }}</span>
                  <ul>
                    <li v-for="item in entry.siteDay.priceChanged" :key="item.id">
                      <span class="mark" :class="item.to < item.from ? 'down' : 'up'">{{ item.to < item.from ? '↓' : '↑' }}</span>
                      <b>{{ item.name }}</b>
                      <span class="from-to">{{ item.fromText }} → {{ item.toText }}</span>
                    </li>
                  </ul>
                </div>
                <div v-if="entry.siteDay.statusChanged.length" class="change-group">
                  <span class="change-label status">状态变化 {{ entry.siteDay.statusChanged.length }}</span>
                  <ul>
                    <li v-for="item in entry.siteDay.statusChanged" :key="item.id">
                      <span class="mark">·</span>
                      <b>{{ item.name }}</b>
                      <span class="from-to">{{ statusLabel(item.from) }} → {{ statusLabel(item.to) }}</span>
                    </li>
                  </ul>
                </div>
                <div v-if="entry.siteDay.inviteChanged.length" class="change-group">
                  <span class="change-label invite">邀请码变化 {{ entry.siteDay.inviteChanged.length }}</span>
                  <ul>
                    <li v-for="item in entry.siteDay.inviteChanged" :key="item.id">
                      <span class="mark">·</span>
                      <b>{{ item.name }}</b>
                      <span class="from-to">{{ item.from || '无' }} → {{ item.to || '无' }}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </section>
          </div>
        </article>
      </section>

      <footer class="page-foot">
        <span>数据每天 06:00（北京时间）自动刷新 · 价格按美元近似折算，仅供参考</span>
        <span class="foot-links">
          <NuxtLink to="/">返回首页</NuxtLink>
          <a :href="generalFeedbackUrl()" target="_blank" rel="noopener noreferrer">数据纠错 / 反馈</a>
        </span>
      </footer>
    </main>
  </div>
</template>

<style scoped>
.changelog-page {
  min-height: 100vh;
  font-family: var(--font-sans);
  font-size: 15px;
  line-height: 1.6;
  color: var(--apple-label);
  background-color: var(--apple-bg);
  background-image:
    radial-gradient(900px 480px at 12% -10%, color-mix(in srgb, var(--apple-blue) 12%, transparent), transparent 70%),
    radial-gradient(820px 460px at 92% 0%, color-mix(in srgb, var(--apple-purple) 10%, transparent), transparent 70%);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  overflow-x: clip;
}

.changelog-page a {
  color: inherit;
  text-decoration: none;
}

.page {
  width: 100%;
  max-width: 1120px;
  margin-inline: auto;
  padding: clamp(28px, 4.5vw, 56px) clamp(16px, 3vw, 28px) 40px;
}

.intro {
  margin-bottom: clamp(28px, 4vw, 44px);
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  padding: 7px 15px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--apple-bg-elevated) 82%, transparent);
  border: 0.5px solid var(--apple-separator);
  color: var(--apple-blue);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  box-shadow: var(--apple-shadow-1);
}

.intro h1 {
  margin: 18px 0 0;
  font-size: clamp(36px, 5.4vw, 56px);
  line-height: 1.05;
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
  max-width: 620px;
  margin: 14px 0 0;
  color: var(--apple-label-2);
  font-size: 14.5px;
  line-height: 1.7;
}

.intro-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 18px;
}

.meta-pill {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  padding: 5px 11px;
  border-radius: 999px;
  background: var(--apple-bg-elevated);
  border: 0.5px solid var(--apple-separator);
  color: var(--apple-label-2);
  font-size: 12px;
  box-shadow: var(--apple-shadow-1);
  font-variant-numeric: tabular-nums;
}

.meta-pill b {
  color: var(--apple-label);
  font-size: 13px;
  font-weight: 700;
}

.meta-link {
  margin-left: auto;
  padding: 5px 11px;
  border-radius: 999px;
  background: var(--apple-fill-3);
  color: var(--apple-label-2);
  font-size: 12px;
  font-weight: 600;
  transition:
    color 0.15s ease,
    background 0.15s ease;
}

.meta-link:hover {
  color: var(--apple-label);
  background: var(--apple-fill-2);
}

.price-changes {
  margin-bottom: clamp(28px, 4vw, 40px);
}

.price-changes h2 {
  margin: 0 0 12px;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.price-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 8px;
}

.price-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 14px;
  background: var(--apple-bg-elevated);
  border: 0.5px solid var(--apple-separator);
  box-shadow: var(--apple-shadow-1);
  min-width: 0;
  transition:
    transform 0.16s ease,
    box-shadow 0.16s ease;
}

.price-item:hover {
  transform: translateY(-1px);
  box-shadow: var(--apple-shadow-2);
}

.site-tag {
  flex: none;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--site-soft);
  color: var(--site-color);
  font-size: 10.5px;
  font-weight: 600;
}

.price-item b {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  font-weight: 600;
}

.price-from {
  margin-left: auto;
  flex: none;
  color: var(--apple-label-3);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

.price-delta {
  flex: none;
  font-size: 11.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.price-delta.down {
  color: var(--apple-green);
}

.price-delta.up {
  color: var(--apple-red);
}

.timeline {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.day {
  padding: 18px;
  border-radius: 22px;
  background: color-mix(in srgb, var(--apple-bg-elevated) 86%, transparent);
  border: 0.5px solid var(--apple-separator);
  box-shadow: var(--apple-shadow-1);
}

.day-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.day-date {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.day-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--apple-blue);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--apple-blue) 18%, transparent);
}

.day-date h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.day-label {
  color: var(--apple-label-3);
  font-size: 12px;
}

.day-today {
  padding: 2px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--apple-blue) 12%, transparent);
  color: var(--apple-blue);
  font-size: 10.5px;
  font-weight: 700;
}

.day-count {
  color: var(--apple-label-3);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.site-days {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 10px;
}

.site-day {
  padding: 14px;
  border-radius: 16px;
  background: var(--apple-bg-elevated);
  border: 0.5px solid var(--apple-separator);
  min-width: 0;
}

.site-day-head {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}

.site-icon {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  flex: none;
  border-radius: 8px;
  background: var(--site-soft);
  color: var(--site-color);
}

.site-icon svg {
  width: 14px;
  height: 14px;
}

.site-day-head h3 {
  margin: 0;
  font-size: 13.5px;
  font-weight: 600;
}

.site-total {
  color: var(--apple-label-3);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

.site-state {
  margin-left: auto;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  white-space: nowrap;
}

.site-state.baseline {
  background: color-mix(in srgb, var(--apple-blue) 12%, transparent);
  color: var(--apple-blue);
}

.site-state.quiet {
  background: var(--apple-fill-3);
  color: var(--apple-label-3);
}

.site-state.changed {
  background: color-mix(in srgb, var(--apple-orange) 14%, transparent);
  color: color-mix(in srgb, var(--apple-orange) 78%, var(--apple-label));
}

.baseline-note,
.quiet-note {
  margin: 10px 0 0;
  color: var(--apple-label-3);
  font-size: 12px;
  line-height: 1.6;
}

.change-lists {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 10px;
}

.change-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.change-label {
  align-self: flex-start;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
}

.change-label.add {
  background: color-mix(in srgb, var(--apple-green) 14%, transparent);
  color: color-mix(in srgb, var(--apple-green) 72%, var(--apple-label));
}

.change-label.remove {
  background: color-mix(in srgb, var(--apple-red) 12%, transparent);
  color: color-mix(in srgb, var(--apple-red) 78%, var(--apple-label));
}

.change-label.price {
  background: color-mix(in srgb, var(--apple-blue) 12%, transparent);
  color: var(--apple-blue);
}

.change-label.status {
  background: color-mix(in srgb, var(--apple-orange) 14%, transparent);
  color: color-mix(in srgb, var(--apple-orange) 78%, var(--apple-label));
}

.change-label.invite {
  background: color-mix(in srgb, var(--apple-purple) 12%, transparent);
  color: color-mix(in srgb, var(--apple-purple) 78%, var(--apple-label));
}

.change-group ul {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.change-group li {
  display: flex;
  align-items: baseline;
  gap: 5px;
  flex-wrap: wrap;
  color: var(--apple-label-2);
  font-size: 12.5px;
  line-height: 1.55;
}

.change-group li b {
  color: var(--apple-label);
  font-weight: 600;
}

.mark {
  flex: none;
  width: 12px;
  font-weight: 700;
  text-align: center;
}

.mark.add {
  color: var(--apple-green);
}

.mark.remove {
  color: var(--apple-red);
}

.mark.down {
  color: var(--apple-green);
}

.mark.up {
  color: var(--apple-red);
}

.from-to {
  color: var(--apple-label-3);
  font-variant-numeric: tabular-nums;
}

.page-foot {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 20px;
  margin-top: clamp(32px, 5vw, 48px);
  padding-top: 20px;
  border-top: 0.5px solid var(--apple-separator);
  color: var(--apple-label-3);
  font-size: 12px;
}

.foot-links {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px 14px;
}

.foot-links a {
  color: var(--apple-label-2);
  transition: color 0.15s ease;
}

.foot-links a:hover {
  color: var(--apple-blue);
}

@media (max-width: 640px) {
  .day {
    padding: 14px;
    border-radius: 18px;
  }

  .site-days {
    grid-template-columns: 1fr;
  }

  .meta-link {
    margin-left: 0;
  }
}
</style>
