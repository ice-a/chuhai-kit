#!/usr/bin/env node
/**
 * Daily refresh for 便宜 VPS 全网汇总.
 *
 * 1. Validates data/vps/deals.json
 * 2. Checks every deal's source URL (status, redirect)
 * 3. Writes data/vps/link-status.json
 *
 * Usage:
 *   node scripts/refresh.mjs
 *   node scripts/refresh.mjs --validate-only
 *   node scripts/refresh.mjs --dry-run
 *   node scripts/refresh.mjs --timeout=20000 --concurrency=6
 */
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DATA_FILE = resolve(ROOT, 'data/vps/deals.json')
const STATUS_FILE = resolve(ROOT, 'data/vps/link-status.json')
const REFERRALS_FILE = resolve(ROOT, 'data/vps/referrals.json')

const args = process.argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const option = (name, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : fallback
}

const DRY_RUN = flag('dry-run')
const VALIDATE_ONLY = flag('validate-only')
const TIMEOUT_MS = Number(option('timeout', 15000))
const CONCURRENCY = Math.max(1, Number(option('concurrency', 8)))

const VALID_CATEGORIES = new Set(['cheap', 'asia', 'cloud'])
const VALID_CAPS = new Set(['a', 'f', 'h'])
const VALID_STATUSES = new Set(['warn', 'dead'])
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

const BROWSER_HEADERS = {
  'user-agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8',
}

function shanghaiDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function validate(data) {
  const errors = []
  if (!data || typeof data !== 'object') errors.push('root must be an object')
  if (!DATE_RE.test(data?.updatedAt || '')) errors.push('updatedAt must be YYYY-MM-DD')
  if (!Array.isArray(data?.deals) || data.deals.length === 0) {
    errors.push('deals must be a non-empty array')
    return errors
  }
  const seen = new Set()
  data.deals.forEach((deal, i) => {
    const at = `deals[${i}]${deal?.name ? ` (${deal.name})` : ''}`
    if (!deal || typeof deal !== 'object') return errors.push(`${at}: not an object`)
    if (!deal.name || typeof deal.name !== 'string') errors.push(`${at}: missing name`)
    else if (seen.has(deal.name)) errors.push(`${at}: duplicate name "${deal.name}"`)
    else seen.add(deal.name)
    if (!VALID_CATEGORIES.has(deal.category)) errors.push(`${at}: invalid category "${deal.category}"`)
    if (!Array.isArray(deal.caps) || deal.caps.some((c) => !VALID_CAPS.has(c))) {
      errors.push(`${at}: invalid caps`)
    }
    if (!deal.tagline) errors.push(`${at}: missing tagline`)
    if (!Array.isArray(deal.plans) || deal.plans.length === 0) {
      errors.push(`${at}: deal.plans must be non-empty`)
    } else {
      deal.plans.forEach((item, j) => {
        const itemAt = `${at}.deal.plans[${j}]`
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
            if (!/^https?:$/.test(u.protocol)) errors.push(`${itemAt}.url: must be http(s)`)
          } catch {
            errors.push(`${itemAt}.url: invalid url "${item.url}"`)
          }
        }
      })
    }
    if (!deal.notes) errors.push(`${at}: missing notes`)
    if (deal.status !== null && deal.status !== undefined && !VALID_STATUSES.has(deal.status)) {
      errors.push(`${at}: invalid status "${deal.status}"`)
    }
    if (deal.status && !deal.statusLabel) errors.push(`${at}: statusLabel required for status "${deal.status}"`)
    try {
      const u = new URL(deal.url)
      if (!/^https?:$/.test(u.protocol)) errors.push(`${at}: url must be http(s)`)
    } catch {
      errors.push(`${at}: invalid url "${deal.url}"`)
    }
    if (deal.productUrl !== undefined) {
      try {
        const u = new URL(deal.productUrl)
        if (!/^https?:$/.test(u.protocol)) errors.push(`${at}: productUrl must be http(s)`)
      } catch {
        errors.push(`${at}: invalid productUrl "${deal.productUrl}"`)
      }
    }
  })
  return errors
}

function validateReferrals(referrals, data) {
  const errors = []
  if (!referrals || typeof referrals !== 'object' || Array.isArray(referrals)) {
    return ['data/vps/referrals.json: root must be an object']
  }
  const dealNames = new Set(data.deals.map((deal) => deal.name))
  for (const [name, entry] of Object.entries(referrals)) {
    const at = `referrals["${name}"]`
    if (!dealNames.has(name)) errors.push(`${at}: unknown deal name`)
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
        const u = new URL(value)
        if (!/^https?:$/.test(u.protocol)) errors.push(`${at}.url: must be http(s)`)
      } catch {
        errors.push(`${at}.url: invalid url "${value}"`)
      }
    }
  }
  return errors
}

function classify(status) {
  if (status >= 200 && status < 400) return 'ok'
  if (status === 401 || status === 403 || status === 429 || status === 503) return 'restricted'
  if (status === 404 || status === 410) return 'dead'
  return 'error'
}

async function checkOnce(url) {
  const started = Date.now()
  const res = await fetch(url, {
    method: 'GET',
    redirect: 'follow',
    headers: BROWSER_HEADERS,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  await res.body?.cancel().catch(() => {})
  return { status: res.status, finalUrl: res.url || url, durationMs: Date.now() - started }
}

async function checkDeal(deal) {
  const checkedAt = new Date().toISOString()
  let lastError = null
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await checkOnce(deal.url)
      const result = {
        state: classify(r.status),
        status: r.status,
        checkedAt,
        durationMs: r.durationMs,
      }
      if (r.finalUrl && r.finalUrl !== deal.url) result.finalUrl = r.finalUrl
      return result
    } catch (error) {
      lastError = error
      if (attempt === 0) await new Promise((r) => setTimeout(r, 800))
    }
  }
  const isTimeout = lastError?.name === 'TimeoutError' || lastError?.name === 'AbortError'
  return {
    state: 'error',
    status: 0,
    error: isTimeout ? `timeout after ${TIMEOUT_MS}ms` : String(lastError?.cause?.code || lastError?.message || lastError),
    checkedAt,
  }
}

async function runPool(items, limit, worker) {
  const results = new Array(items.length)
  let cursor = 0
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++
      results[index] = await worker(items[index], index)
    }
  })
  await Promise.all(runners)
  return results
}

async function main() {
  const data = JSON.parse(await readFile(DATA_FILE, 'utf8'))
  const errors = validate(data)
  if (errors.length) {
    console.error('✗ data/vps/deals.json validation failed:')
    for (const e of errors) console.error(`  - ${e}`)
    process.exit(1)
  }
  let referrals = null
  try {
    referrals = JSON.parse(await readFile(REFERRALS_FILE, 'utf8'))
  } catch (error) {
    if (error?.code !== 'ENOENT') {
      console.error('✗ data/vps/referrals.json parse failed:', error?.message || error)
      process.exit(1)
    }
  }
  if (referrals) {
    const referralErrors = validateReferrals(referrals, data)
    if (referralErrors.length) {
      console.error('✗ data/vps/referrals.json validation failed:')
      for (const e of referralErrors) console.error(`  - ${e}`)
      process.exit(1)
    }
  }

  if (VALIDATE_ONLY) {
    console.log(`✓ data/vps/deals.json ok: ${data.deals.length} deals`)
    return
  }

  console.log(`Checking ${data.deals.length} deal links (concurrency ${CONCURRENCY}, timeout ${TIMEOUT_MS}ms)...`)
  const results = await runPool(data.deals, CONCURRENCY, async (deal) => {
    const result = await checkDeal(deal)
    const mark = result.state === 'ok' ? '✓' : result.state === 'restricted' ? '!' : '✗'
    console.log(
      `  ${mark} ${deal.name.padEnd(24)} ${String(result.status || '---').padEnd(4)} ${result.durationMs ?? '-'}ms`,
    )
    return [deal.name, result]
  })

  const ordered = Object.fromEntries(results)
  const summary = { total: data.deals.length, ok: 0, restricted: 0, dead: 0, error: 0 }
  for (const result of Object.values(ordered)) summary[result.state] = (summary[result.state] || 0) + 1

  const now = new Date()
  const payload = {
    generatedAt: now.toISOString(),
    date: shanghaiDate(now),
    timezone: 'Asia/Shanghai',
    summary,
    results: ordered,
  }

  console.log(
    `\nSummary: ${summary.ok} ok, ${summary.restricted} restricted, ${summary.dead} dead, ${summary.error} error`,
  )

  if (DRY_RUN) {
    console.log('Dry run: no files written.')
    return
  }

  await writeFile(STATUS_FILE, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
  console.log('Updated data/vps/link-status.json')
}

main().catch((error) => {
  console.error('✗ refresh failed:', error)
  process.exit(1)
})
