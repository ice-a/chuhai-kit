import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  parseCardFees,
  parseEsimPlans,
  parseSmsHighlights,
  parseVpsPlans,
} from '../app/lib/portal/parse.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const historyDir = path.join(root, 'data', 'history')
const portalDir = path.join(root, 'data', 'portal')
const KEEP_DAYS = 30
const SITES = ['esim', 'sms', 'vps', 'cards']

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'))
}

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`)
}

function shanghaiDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function shiftDate(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + days))
  return dt.toISOString().slice(0, 10)
}

function round(value, digits = 2) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function fmtNum(value) {
  if (value >= 100) return value.toFixed(0)
  if (value >= 10) return value.toFixed(1)
  if (value >= 1) return value.toFixed(2)
  return value.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')
}

function buildCurrentSnapshots() {
  const esimData = readJson('data/esim/esims.json')
  const smsData = readJson('data/sms/platforms.json')
  const vpsData = readJson('data/vps/deals.json')
  const cardsData = readJson('data/cards/cards.json')

  const esimItems = {}
  for (const provider of esimData.providers) {
    const stats = parseEsimPlans(provider.plans)
    esimItems[provider.id] = {
      name: provider.name,
      price: stats.minUsd,
      priceText: stats.minText,
    }
  }

  const smsItems = {}
  for (const platform of smsData.platforms) {
    const stats = parseSmsHighlights(platform.highlights)
    smsItems[platform.id] = {
      name: platform.name,
      price: stats.minUsd,
      priceText: stats.minText,
      status: platform.status,
    }
  }

  const vpsItems = {}
  for (const deal of vpsData.deals) {
    const stats = parseVpsPlans(deal.plans)
    vpsItems[deal.name] = {
      name: deal.name,
      price: stats.minUsd,
      priceText: stats.minText,
      status: deal.status ?? 'active',
    }
  }

  const cardsItems = {}
  for (const card of cardsData.cards) {
    cardsItems[card.id] = {
      name: card.name,
      inviteCode: card.inviteCode ?? null,
    }
  }

  return {
    esim: esimItems,
    sms: smsItems,
    vps: vpsItems,
    cards: cardsItems,
  }
}

function loadHistory(site) {
  const file = path.join(historyDir, `${site}.json`)
  if (!fs.existsSync(file)) return { site, snapshots: [] }
  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'))
    if (Array.isArray(parsed.snapshots)) return { site, snapshots: parsed.snapshots }
  } catch {
    // ignore corrupt history and start fresh
  }
  return { site, snapshots: [] }
}

function updateHistory(site, items, date, capturedAt) {
  const history = loadHistory(site)
  const snapshots = history.snapshots.filter((snapshot) => snapshot.date !== date)
  snapshots.push({ date, capturedAt, items })
  snapshots.sort((a, b) => a.date.localeCompare(b.date))
  const trimmed = snapshots.slice(-KEEP_DAYS)
  writeJson(path.join(historyDir, `${site}.json`), { site, snapshots: trimmed })
  return trimmed
}

function diffItems(site, prevItems, currItems) {
  const prevKeys = Object.keys(prevItems)
  const currKeys = Object.keys(currItems)
  const added = currKeys
    .filter((key) => !(key in prevItems))
    .map((key) => ({ id: key, name: currItems[key].name }))
  const removed = prevKeys
    .filter((key) => !(key in currItems))
    .map((key) => ({ id: key, name: prevItems[key].name }))

  const priceChanged = []
  const statusChanged = []
  const inviteChanged = []

  for (const key of currKeys) {
    if (!(key in prevItems)) continue
    const prev = prevItems[key]
    const curr = currItems[key]
    if (
      typeof prev.price === 'number' &&
      typeof curr.price === 'number' &&
      Math.abs(curr.price - prev.price) >= 0.005
    ) {
      priceChanged.push({
        id: key,
        name: curr.name,
        from: prev.price,
        to: curr.price,
        fromText: prev.priceText ?? '',
        toText: curr.priceText ?? '',
      })
    }
    if (site === 'sms' || site === 'vps') {
      if (prev.status !== curr.status) {
        statusChanged.push({ id: key, name: curr.name, from: prev.status ?? null, to: curr.status ?? null })
      }
    }
    if (site === 'cards') {
      if ((prev.inviteCode ?? null) !== (curr.inviteCode ?? null)) {
        inviteChanged.push({
          id: key,
          name: curr.name,
          from: prev.inviteCode ?? null,
          to: curr.inviteCode ?? null,
        })
      }
    }
  }

  return { added, removed, priceChanged, statusChanged, inviteChanged }
}

function buildChangelog(histories) {
  const dates = new Set()
  for (const site of SITES) {
    for (const snapshot of histories[site]) dates.add(snapshot.date)
  }
  const sortedDates = [...dates].sort()
  const days = sortedDates
    .map((date) => {
      const sites = {}
      for (const site of SITES) {
        const snapshots = histories[site]
        const index = snapshots.findIndex((snapshot) => snapshot.date === date)
        if (index < 0) continue
        const snapshot = snapshots[index]
        const total = Object.keys(snapshot.items).length
        if (index === 0) {
          sites[site] = {
            total,
            baseline: true,
            added: [],
            removed: [],
            priceChanged: [],
            statusChanged: [],
            inviteChanged: [],
          }
        } else {
          const diff = diffItems(site, snapshots[index - 1].items, snapshot.items)
          sites[site] = { total, baseline: false, ...diff }
        }
      }
      return { date, sites }
    })
    .reverse()

  return { generatedAt: new Date().toISOString(), days }
}

function buildPriceStats(histories) {
  const allDates = new Set()
  for (const site of SITES) {
    for (const snapshot of histories[site]) allDates.add(snapshot.date)
  }
  const sortedDates = [...allDates].sort()
  const firstDate = sortedDates[0] ?? null
  const lastDate = sortedDates.at(-1) ?? null

  const sites = {}
  const drops = []
  const rises = []

  for (const site of ['esim', 'sms', 'vps']) {
    const snapshots = histories[site]
    const latest = snapshots.at(-1)
    const stats = {}
    if (latest) {
      const cutoff = shiftDate(latest.date, -6)
      const window = snapshots.filter((snapshot) => snapshot.date >= cutoff)
      const previous = snapshots.length > 1 ? snapshots[snapshots.length - 2] : null

      for (const [id, item] of Object.entries(latest.items)) {
        if (typeof item.price !== 'number') continue
        let minPrice = item.price
        let minText = item.priceText ?? ''
        let minDate = latest.date
        for (const snapshot of window) {
          const candidate = snapshot.items[id]
          if (!candidate || typeof candidate.price !== 'number') continue
          if (candidate.price < minPrice) {
            minPrice = candidate.price
            minText = candidate.priceText ?? ''
            minDate = snapshot.date
          }
        }
        const prevItem = previous?.items?.[id]
        const prevPrice = typeof prevItem?.price === 'number' ? prevItem.price : null
        const change = prevPrice !== null ? round(item.price - prevPrice) : null
        stats[id] = {
          latest: item.price,
          latestText: item.priceText ?? '',
          min7: minPrice,
          min7Text: minText,
          min7Date: minDate,
          prev: prevPrice,
          prevText: prevItem?.priceText ?? null,
          change,
          days: window.length,
          lastDate: latest.date,
        }
        if (change !== null && change < 0) {
          drops.push({
            site,
            id,
            name: item.name,
            from: prevPrice,
            to: item.price,
            fromText: prevItem?.priceText ?? '',
            toText: item.priceText ?? '',
            change,
          })
        } else if (change !== null && change > 0) {
          rises.push({
            site,
            id,
            name: item.name,
            from: prevPrice,
            to: item.price,
            fromText: prevItem?.priceText ?? '',
            toText: item.priceText ?? '',
            change,
          })
        }
      }
    }
    sites[site] = stats
  }

  drops.sort((a, b) => a.change - b.change)
  rises.sort((a, b) => b.change - a.change)

  return {
    generatedAt: new Date().toISOString(),
    days: sortedDates.length,
    firstDate,
    lastDate,
    sites,
    drops: drops.slice(0, 12),
    rises: rises.slice(0, 12),
  }
}

function buildValueStats() {
  const esimData = readJson('data/esim/esims.json')
  const smsData = readJson('data/sms/platforms.json')
  const vpsData = readJson('data/vps/deals.json')
  const cardsData = readJson('data/cards/cards.json')

  const esim = {}
  for (const provider of esimData.providers) {
    const stats = parseEsimPlans(provider.plans)
    if (stats.minUsdPerGb !== null) {
      const perDay = stats.minUsdPerDay !== null ? `，约 $${fmtNum(stats.minUsdPerDay)}/天` : ''
      esim[provider.id] = {
        label: `$${fmtNum(stats.minUsdPerGb)}/GB`,
        title: `按套餐文本折算取最优：$${fmtNum(stats.minUsdPerGb)}/GB${perDay}；多币种按固定汇率估算，仅供参考`,
      }
    } else if (stats.minUsdPerDay !== null) {
      esim[provider.id] = {
        label: `$${fmtNum(stats.minUsdPerDay)}/天`,
        title: `按套餐文本折算取最优：$${fmtNum(stats.minUsdPerDay)}/天；多币种按固定汇率估算，仅供参考`,
      }
    }
  }

  const sms = {}
  for (const platform of smsData.platforms) {
    const stats = parseSmsHighlights(platform.highlights)
    if (stats.minUsd !== null && stats.minText) {
      sms[platform.id] = {
        label: `最低 ${stats.minText}`,
        title: '按亮点中的最低报价折算（多币种按固定汇率估算），实际以平台为准',
      }
    }
  }

  const vps = {}
  for (const deal of vpsData.deals) {
    const stats = parseVpsPlans(deal.plans)
    if (stats.minUsdPerGbRamMonth !== null) {
      const perTb =
        stats.minUsdPerTbTrafficMonth !== null
          ? `；$${fmtNum(stats.minUsdPerTbTrafficMonth)}/TB 流量/月`
          : ''
      const unlimited = stats.unlimitedTraffic ? '；含不限流量套餐' : ''
      vps[deal.name] = {
        label: `$${fmtNum(stats.minUsdPerGbRamMonth)}/GB·月`,
        title: `按各套餐折算取最优：$${fmtNum(stats.minUsdPerGbRamMonth)}/GB 内存/月${perTb}${unlimited}；多币种与年付已折算，仅供参考`,
      }
    } else if (stats.minUsdPerTbTrafficMonth !== null) {
      vps[deal.name] = {
        label: `$${fmtNum(stats.minUsdPerTbTrafficMonth)}/TB·月`,
        title: `按各套餐折算取最优：$${fmtNum(stats.minUsdPerTbTrafficMonth)}/TB 流量/月；多币种与年付已折算，仅供参考`,
      }
    }
  }

  const cards = {}
  for (const card of cardsData.cards) {
    const stats = parseCardFees(card)
    if (stats.feeLabel) {
      cards[card.id] = {
        label: stats.feeLabel,
        title: stats.feeTitle,
        tone: stats.feeTone,
      }
    }
  }

  return { generatedAt: new Date().toISOString(), esim, sms, vps, cards }
}

export function buildHistory() {
  const date = shanghaiDate()
  const capturedAt = new Date().toISOString()
  const current = buildCurrentSnapshots()
  const histories = {}
  for (const site of SITES) {
    histories[site] = updateHistory(site, current[site], date, capturedAt)
  }

  const changelog = buildChangelog(histories)
  writeJson(path.join(portalDir, 'changelog.json'), changelog)

  const priceStats = buildPriceStats(histories)
  writeJson(path.join(portalDir, 'price-stats.json'), priceStats)

  const valueStats = buildValueStats()
  writeJson(path.join(portalDir, 'value-stats.json'), valueStats)

  console.log(
    `[history] ${date} · snapshots ${SITES.map((site) => `${site}:${histories[site].length}`).join(' ')} · days ${priceStats.days}`,
  )
  return { date, histories, changelog, priceStats, valueStats }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  buildHistory()
}
