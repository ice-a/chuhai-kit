import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildHistory } from './build-history.mjs'
import { parseEsimPlans, parseSmsHighlights, parseVpsPlans } from '../app/lib/portal/parse.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(root, 'data', 'sms')
const destDir = path.join(root, 'public', 'data')
const files = ['platforms.json', 'link-status.json', 'live-prices.json']

fs.mkdirSync(destDir, { recursive: true })

let copied = 0
for (const file of files) {
  const src = path.join(srcDir, file)
  if (!fs.existsSync(src)) {
    console.warn(`[sync-data] skip missing ${file}`)
    continue
  }
  fs.copyFileSync(src, path.join(destDir, file))
  copied++
}

console.log(`[sync-data] copied ${copied} data file(s) to public/data`)

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'))
}

function writeJson(rel, data) {
  const file = path.join(root, rel)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`)
}

function buildPortalSummary() {
  const esimData = readJson('data/esim/esims.json')
  const esimReport = readJson('data/esim/refresh-report.json')
  const smsData = readJson('data/sms/platforms.json')
  const smsLinks = readJson('data/sms/link-status.json')
  const smsPrices = readJson('data/sms/live-prices.json')
  const vpsData = readJson('data/vps/deals.json')
  const vpsLinks = readJson('data/vps/link-status.json')
  const cardsData = readJson('data/cards/cards.json')

  const health = (summary, fallbackTotal) =>
    summary ? { ok: summary.ok ?? 0, total: summary.total ?? fallbackTotal } : null

  const latest =
    [
      esimReport?.generatedAt,
      smsLinks?.generatedAt,
      smsPrices?.generatedAt,
      vpsLinks?.generatedAt,
    ]
      .filter(Boolean)
      .sort()
      .at(-1) || null

  const summary = {
    generatedAt: new Date().toISOString(),
    latest,
    esim: {
      count: esimData.providers.length,
      health: health(esimReport.summary, esimReport.total ?? esimData.providers.length),
      date: esimData.meta.lastChecked || esimReport.date || '—',
    },
    sms: {
      count: smsData.platforms.length,
      health: health(smsLinks.summary, smsData.platforms.length),
      date: smsLinks.generatedAt || smsPrices.generatedAt || null,
    },
    vps: {
      count: vpsData.deals.length,
      health: health(vpsLinks.summary, vpsData.deals.length),
      date: vpsData.updatedAt || '—',
    },
    cards: {
      count: cardsData.cards.length,
      invites: cardsData.cards.filter((card) => card.inviteCode).length,
      date: cardsData.meta.lastUpdated || '—',
    },
  }

  writeJson('data/portal/summary.json', summary)
  console.log('[sync-data] wrote data/portal/summary.json')
}

const ESIM_CATEGORY_LABELS = { data: '纯流量', real: '真号码', virtual: '虚拟号码' }
const ESIM_CAP_LABELS = { data: '流量', sms: '短信', voice: '通话' }
const SMS_CATEGORY_LABELS = { foreign: '国外付费', domestic: '国内接码', free: '免费公开' }
const SMS_CAP_LABELS = { alipay: '支付宝', rent: '长租', api: 'API' }

function highlightText(item) {
  return typeof item === 'string' ? item : item.text
}

function planText(item) {
  return typeof item === 'string' ? item : item.text
}

function buildSearchIndex() {
  const esimData = readJson('data/esim/esims.json')
  const smsData = readJson('data/sms/platforms.json')
  const vpsData = readJson('data/vps/deals.json')
  const cardsData = readJson('data/cards/cards.json')
  const items = []

  for (const provider of esimData.providers) {
    const stats = parseEsimPlans(provider.plans)
    const category = ESIM_CATEGORY_LABELS[provider.category] ?? provider.category
    items.push({
      site: 'esim',
      id: provider.id,
      name: provider.name,
      subtitle: provider.tagline,
      keywords: [
        provider.name,
        provider.tagline,
        provider.note,
        category,
        ...provider.capabilities.map((cap) => ESIM_CAP_LABELS[cap] ?? cap),
        ...provider.plans.map(planText),
      ].join(' '),
      category,
      url: provider.url,
      query: provider.name,
      badge: category,
      meta: stats.minText ? `${stats.minText} 起` : '',
    })
  }

  for (const platform of smsData.platforms) {
    const stats = parseSmsHighlights(platform.highlights)
    const category = SMS_CATEGORY_LABELS[platform.category] ?? platform.category
    items.push({
      site: 'sms',
      id: platform.id,
      name: platform.name,
      subtitle: platform.summary,
      keywords: [
        platform.name,
        platform.summary,
        platform.note,
        platform.kind ?? '',
        platform.statusLabel ?? '',
        category,
        ...platform.caps.map((cap) => SMS_CAP_LABELS[cap] ?? cap),
        ...platform.highlights.map(highlightText),
      ].join(' '),
      category,
      url: platform.url,
      query: platform.name,
      badge: category,
      meta: stats.minText ? `${stats.minText} 起` : '',
    })
  }

  for (const deal of vpsData.deals) {
    const stats = parseVpsPlans(deal.plans)
    const category = vpsData.categories[deal.category]?.label ?? deal.category
    items.push({
      site: 'vps',
      id: deal.name,
      name: deal.name,
      subtitle: deal.tagline,
      keywords: [
        deal.name,
        deal.tagline,
        deal.notes,
        deal.url,
        deal.statusLabel ?? '',
        category,
        ...deal.caps.map((cap) => vpsData.caps[cap] ?? cap),
        ...deal.plans.map(planText),
      ].join(' '),
      category,
      url: deal.url,
      query: deal.name,
      badge: vpsData.categories[deal.category]?.short ?? category,
      meta: stats.minText ? `${stats.minText} 起` : '',
    })
  }

  for (const card of cardsData.cards) {
    const category = cardsData.categories[card.category]?.label ?? card.category
    items.push({
      site: 'cards',
      id: card.id,
      name: card.name,
      subtitle: card.tagline,
      keywords: [
        card.name,
        card.tagline,
        card.note,
        card.inviteCode ?? '',
        category,
        ...card.highlights.map(highlightText),
      ].join(' '),
      category,
      url: card.url,
      query: card.name,
      badge: cardsData.categories[card.category]?.short ?? category,
      meta: card.inviteCode ? `邀请码 ${card.inviteCode}` : '',
    })
  }

  const index = { generatedAt: new Date().toISOString(), items }
  writeJson('data/portal/search-index.json', index)
  writeJson('public/data/portal/search-index.json', index)
  console.log(`[sync-data] wrote search index (${items.length} items)`)
}

buildHistory()
buildPortalSummary()
buildSearchIndex()
