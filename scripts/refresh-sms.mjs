import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = path.join(root, 'data', 'sms')
const platformsFile = path.join(dataDir, 'platforms.json')
const linkStatusFile = path.join(dataDir, 'link-status.json')
const livePricesFile = path.join(dataDir, 'live-prices.json')
const referralsFile = path.join(dataDir, 'referrals.json')

const argv = process.argv.slice(2)
const flags = new Set(argv.filter((a) => a.startsWith('--')))
const options = Object.fromEntries(
  argv
    .filter((a) => a.startsWith('--') && a.includes('='))
    .map((a) => {
      const idx = a.indexOf('=')
      return [a.slice(2, idx), a.slice(idx + 1)]
    }),
)

const skipLinks = flags.has('--skip-links')
const skipPrices = flags.has('--skip-prices')
const validateOnly = flags.has('--validate-only')
const concurrency = Math.max(1, Number(options.concurrency) || 10)
const timeoutMs = Math.max(3000, Number(options.timeout) || 12000)

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 SMS-Code-Radar/1.0'

function log(...args) {
  console.log('[refresh]', ...args)
}

function readJson(file, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return fallback
  }
}

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n')
}

function round(value, digits = 4) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

async function mapPool(items, limit, worker) {
  const results = new Array(items.length)
  let cursor = 0
  let done = 0
  async function run() {
    while (cursor < items.length) {
      const index = cursor++
      results[index] = await worker(items[index], index)
      done++
      if (done % 25 === 0 || done === items.length) log(`links ${done}/${items.length}`)
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run))
  return results
}

let curlCounter = 0

async function curlRequest(url, { maxBuffer = 1024 * 1024, timeout = timeoutMs } = {}) {
  const tmpFile = path.join(os.tmpdir(), `sms-radar-${process.pid}-${curlCounter++}.tmp`)
  try {
    const { stdout } = await execFileAsync(
      'curl',
      [
        '-sS',
        '-L',
        '--max-time',
        String(Math.max(1, Math.ceil(timeout / 1000))),
        '-A',
        UA,
        '-H',
        'Accept: text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
        '-H',
        'Accept-Language: zh-CN,zh;q=0.9,en;q=0.8',
        '-o',
        tmpFile,
        '-w',
        '%{http_code}\n%{url_effective}',
        url,
      ],
      { maxBuffer, timeout: timeout + 5000, windowsHide: true },
    )
    const [statusLine, finalUrl] = stdout.trim().split(/\r?\n/)
    return { status: Number(statusLine) || 0, finalUrl: finalUrl || url, body: null }
  } finally {
    fs.rmSync(tmpFile, { force: true })
  }
}

async function curlGetText(url, timeout = 20000) {
  const { stdout } = await execFileAsync(
    'curl',
    [
      '-sS',
      '-L',
      '--max-time',
      String(Math.max(1, Math.ceil(timeout / 1000))),
      '-A',
      UA,
      '-H',
      'Accept: application/json,text/plain,*/*',
      url,
    ],
    { maxBuffer: 8 * 1024 * 1024, timeout: timeout + 5000, windowsHide: true },
  )
  return stdout
}

function classifyStatus(status) {
  if (status >= 200 && status < 400) return 'ok'
  if (status === 401 || status === 403 || status === 429 || status === 503) return 'restricted'
  if (status === 404 || status === 410) return 'dead'
  return 'error'
}

async function checkLink(platform) {
  const checkedAt = new Date().toISOString()
  try {
    const res = await fetch(platform.url, {
      method: 'GET',
      redirect: 'follow',
      headers: {
        'user-agent': UA,
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8',
      },
      signal: AbortSignal.timeout(timeoutMs),
    })
    try {
      await res.body?.cancel()
    } catch {}
    const result = { state: classifyStatus(res.status), status: res.status, checkedAt }
    if (res.url && res.url !== platform.url) result.finalUrl = res.url
    return result
  } catch (err) {
    const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError'
    const code = err?.cause?.code || err?.code || ''
    if (isTimeout) return { state: 'error', status: 0, error: 'timeout', checkedAt }

    try {
      const viaCurl = await curlRequest(platform.url)
      if (viaCurl.status > 0) {
        const result = { state: classifyStatus(viaCurl.status), status: viaCurl.status, checkedAt }
        if (viaCurl.finalUrl && viaCurl.finalUrl !== platform.url) result.finalUrl = viaCurl.finalUrl
        return result
      }
      return { state: 'error', status: 0, error: code || 'fetch_failed', checkedAt }
    } catch (curlErr) {
      const curlCode = typeof curlErr?.code === 'number' ? curlErr.code : 0
      if (curlCode === 6) return { state: 'dead', status: 0, error: 'dns_not_found', checkedAt }
      if (curlCode === 28) return { state: 'error', status: 0, error: 'timeout', checkedAt }
      return { state: 'error', status: 0, error: code || 'fetch_failed', checkedAt }
    }
  }
}

async function refreshLinks(platforms) {
  log(`checking ${platforms.length} links (concurrency ${concurrency}, timeout ${timeoutMs}ms)`)
  const results = await mapPool(platforms, concurrency, async (platform) => [platform.id, await checkLink(platform)])
  const ordered = Object.fromEntries(results)
  const summary = { total: platforms.length, ok: 0, restricted: 0, dead: 0, error: 0 }
  for (const result of Object.values(ordered)) summary[result.state] = (summary[result.state] || 0) + 1
  const payload = { generatedAt: new Date().toISOString(), summary, results: ordered }
  writeJson(linkStatusFile, payload)
  log(
    `links done: ok ${summary.ok}, restricted ${summary.restricted}, dead ${summary.dead}, error ${summary.error}`,
  )
  const problems = Object.entries(ordered).filter(([, r]) => r.state !== 'ok')
  for (const [id, r] of problems) {
    log(`  ! ${id}: ${r.state}${r.status ? ` (HTTP ${r.status})` : ''}${r.error ? ` (${r.error})` : ''}`)
  }
  return payload
}

const PRICE_SERVICES = [
  { key: 'telegram', label: 'Telegram' },
  { key: 'whatsapp', label: 'WhatsApp' },
  { key: 'google', label: 'Google' },
]

async function fetch5sim() {
  const services = []
  for (const svc of PRICE_SERVICES) {
    const url = `https://5sim.net/v1/guest/prices?product=${svc.key}&country=usa`
    const res = await fetch(url, {
      headers: { 'user-agent': UA, accept: 'application/json' },
      signal: AbortSignal.timeout(15000),
    })
    if (!res.ok) throw new Error(`5SIM ${svc.key}: HTTP ${res.status}`)
    const json = await res.json()
    const operators = json?.usa?.[svc.key] || {}
    const entries = Object.entries(operators)
      .map(([operator, value]) => ({
        operator,
        cost: Number(value?.cost),
        count: Number(value?.count) || 0,
        rate24: Number(value?.rate24) || 0,
      }))
      .filter((entry) => Number.isFinite(entry.cost) && entry.cost > 0)
    if (!entries.length) continue

    const inStock = entries.filter((entry) => entry.count > 0)
    const pool = inStock.length ? inStock : entries
    const best = pool.reduce((a, b) => (b.cost < a.cost || (b.cost === a.cost && b.count > a.count) ? b : a))
    const minCost = entries.reduce((min, entry) => Math.min(min, entry.cost), Infinity)
    services.push({
      key: svc.key,
      label: svc.label,
      cost: round(best.cost),
      operator: best.operator,
      stock: best.count,
      rate24: round(best.rate24, 2),
      totalStock: entries.reduce((sum, entry) => sum + entry.count, 0),
      minCost: round(minCost),
      inStock: inStock.length > 0,
    })
  }
  if (!services.length) throw new Error('5SIM returned no services')
  return {
    platformId: '5sim',
    platformName: '5SIM',
    source: '5SIM 公开价格接口',
    sourceUrl: 'https://5sim.net/prices',
    country: 'usa',
    countryLabel: '美国',
    fetchedAt: new Date().toISOString(),
    services,
  }
}

async function fetchOnlineSim() {
  const text = await curlGetText('https://onlinesim.io/api/getTariffs.php?country=1')
  const json = JSON.parse(text)
  const map = json?.services || {}
  const entries = Object.values(map)
  const services = []
  for (const svc of PRICE_SERVICES) {
    const entry = entries.find((item) => item && item.slug === svc.key)
    if (!entry) continue
    const cost = Number(entry.price)
    if (!Number.isFinite(cost) || cost <= 0) continue
    const stock = Number(entry.count) || 0
    services.push({
      key: svc.key,
      label: svc.label,
      cost: round(cost),
      stock,
      unlimited: stock >= 9999,
    })
  }
  if (!services.length) throw new Error('OnlineSim returned no services')
  return {
    platformId: 'onlinesim',
    platformName: 'OnlineSim',
    source: 'OnlineSim 公开价目接口',
    sourceUrl: 'https://onlinesim.io/price-list',
    country: 'usa',
    countryLabel: '美国',
    fetchedAt: new Date().toISOString(),
    services,
  }
}

async function refreshPrices() {
  const previous = readJson(livePricesFile, { sources: [] })
  const previousById = new Map((previous?.sources || []).map((source) => [source.platformId, source]))
  const probes = [
    ['5sim', fetch5sim],
    ['onlinesim', fetchOnlineSim],
  ]
  const sources = []
  for (const [id, probe] of probes) {
    try {
      const fresh = await probe()
      sources.push(fresh)
      log(`prices ${id}: ${fresh.services.map((s) => `${s.label} $${s.cost}`).join(', ')}`)
    } catch (err) {
      const stale = previousById.get(id)
      if (stale) {
        sources.push({ ...stale, stale: true })
        log(`prices ${id}: failed (${err.message}), keeping previous snapshot from ${stale.fetchedAt}`)
      } else {
        log(`prices ${id}: failed (${err.message}), no previous snapshot`)
      }
    }
  }
  const freshCount = sources.filter((source) => !source.stale).length
  const latestFetchedAt = sources
    .map((source) => source.fetchedAt)
    .filter(Boolean)
    .sort()
    .at(-1)
  const payload = {
    generatedAt: freshCount > 0 ? new Date().toISOString() : latestFetchedAt || new Date().toISOString(),
    sources,
  }
  writeJson(livePricesFile, payload)
  return payload
}

const CATEGORIES = new Set(['foreign', 'domestic', 'free'])
const CAPS = new Set(['alipay', 'rent', 'api'])
const STATUSES = new Set(['active', 'warning', 'discontinued'])
const ID_RE = /^[a-z0-9][a-z0-9-]*$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function validatePlatforms(file) {
  const errors = []
  const meta = file.meta
  if (!meta || typeof meta !== 'object') errors.push('platforms.json: missing meta')
  else if (!DATE_RE.test(meta.priceCheckedAt || '')) errors.push('platforms.json: meta.priceCheckedAt must be YYYY-MM-DD')
  const platforms = file.platforms
  const seenIds = new Set()
  platforms.forEach((p, i) => {
    const where = `platforms[${i}]${p?.name ? ` (${p.name})` : ''}`
    if (!p || typeof p !== 'object') {
      errors.push(`${where}: must be an object`)
      return
    }
    if (typeof p.id !== 'string' || !ID_RE.test(p.id)) errors.push(`${where}: invalid id "${p.id}"`)
    else if (seenIds.has(p.id)) errors.push(`${where}: duplicate id "${p.id}"`)
    else seenIds.add(p.id)
    if (typeof p.name !== 'string' || !p.name.trim()) errors.push(`${where}: missing name`)
    if (!CATEGORIES.has(p.category)) errors.push(`${where}: invalid category "${p.category}"`)
    if (!Array.isArray(p.caps) || p.caps.some((c) => !CAPS.has(c))) errors.push(`${where}: invalid caps`)
    if (!STATUSES.has(p.status)) errors.push(`${where}: invalid status "${p.status}"`)
    if (p.status !== 'active' && !p.statusLabel) errors.push(`${where}: statusLabel required for status "${p.status}"`)
    if (typeof p.summary !== 'string' || !p.summary.trim()) errors.push(`${where}: missing summary`)
    if (!Array.isArray(p.highlights) || p.highlights.length === 0) {
      errors.push(`${where}: highlights must be non-empty`)
    } else {
      p.highlights.forEach((item, j) => {
        const itemAt = `${where}.highlights[${j}]`
        if (typeof item === 'string') {
          if (!item.trim()) errors.push(`${itemAt}: empty text`)
          return
        }
        if (!item || typeof item !== 'object' || Array.isArray(item)) {
          errors.push(`${itemAt}: must be a string or { text, url }`)
          return
        }
        if (typeof item.text !== 'string' || !item.text.trim()) errors.push(`${itemAt}: missing text`)
        if (item.url !== undefined) {
          try {
            const u = new URL(item.url)
            if (!['http:', 'https:'].includes(u.protocol)) errors.push(`${itemAt}.url: must be http(s)`)
          } catch {
            errors.push(`${itemAt}.url: invalid url "${item.url}"`)
          }
        }
      })
    }
    if (typeof p.note !== 'string' || !p.note.trim()) errors.push(`${where}: missing note`)
    try {
      const url = new URL(p.url)
      if (!['http:', 'https:'].includes(url.protocol)) errors.push(`${where}: url must be http(s)`)
    } catch {
      errors.push(`${where}: invalid url "${p.url}"`)
    }
    if (p.productUrl !== undefined) {
      try {
        const u = new URL(p.productUrl)
        if (!['http:', 'https:'].includes(u.protocol)) errors.push(`${where}: productUrl must be http(s)`)
      } catch {
        errors.push(`${where}: invalid productUrl "${p.productUrl}"`)
      }
    }
  })
  return errors
}

function validateReferrals(referrals, platforms) {
  const errors = []
  if (!referrals || typeof referrals !== 'object' || Array.isArray(referrals)) {
    return ['referrals.json: root must be an object']
  }
  const ids = new Set(platforms.map((p) => p.id))
  for (const [id, entry] of Object.entries(referrals)) {
    const at = `referrals["${id}"]`
    if (!ids.has(id)) errors.push(`${at}: unknown platform id`)
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      errors.push(`${at}: not an object`)
      continue
    }
    for (const field of ['url', 'code', 'codeParam', 'label', 'note']) {
      if (entry[field] !== undefined && typeof entry[field] !== 'string') {
        errors.push(`${at}.${field}: must be a string`)
      }
    }
    if (
      typeof entry.codeParam === 'string' &&
      entry.codeParam.trim() &&
      !/^[A-Za-z0-9_.-]+$/.test(entry.codeParam.trim())
    ) {
      errors.push(`${at}.codeParam: must be a query parameter name (letters, digits, _ . -)`)
    }
    const value = entry.url
    if (typeof value === 'string' && value.trim()) {
      try {
        const url = new URL(value)
        if (!['http:', 'https:'].includes(url.protocol)) errors.push(`${at}.url: must be http(s)`)
      } catch {
        errors.push(`${at}.url: invalid url "${value}"`)
      }
    }
  }
  return errors
}

async function main() {
  const platformsData = readJson(platformsFile)
  if (!platformsData || !Array.isArray(platformsData.platforms)) {
    throw new Error(`Cannot read platforms from ${platformsFile}`)
  }
  const errors = validatePlatforms(platformsData)
  const referrals = readJson(referralsFile)
  if (referrals) errors.push(...validateReferrals(referrals, platformsData.platforms))
  if (errors.length) {
    for (const error of errors) console.error('[validate] error:', error)
    console.error(`[validate] failed with ${errors.length} error(s)`)
    process.exit(1)
  }
  if (validateOnly) {
    console.log(`[validate] ok: ${platformsData.platforms.length} platforms`)
    return
  }
  const startedAt = Date.now()
  if (!skipLinks) await refreshLinks(platformsData.platforms)
  else log('links skipped (--skip-links)')
  if (!skipPrices) await refreshPrices()
  else log('prices skipped (--skip-prices)')
  log(`done in ${((Date.now() - startedAt) / 1000).toFixed(1)}s`)
}

main().catch((err) => {
  console.error('[refresh] fatal:', err)
  process.exit(1)
})
