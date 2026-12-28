import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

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

  const portalDir = path.join(root, 'data', 'portal')
  fs.mkdirSync(portalDir, { recursive: true })
  fs.writeFileSync(path.join(portalDir, 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`)
  console.log('[sync-data] wrote data/portal/summary.json')
}

buildPortalSummary()
