#!/usr/bin/env node
/**
 * Daily refresh for eSIM 全网汇总.
 *
 * 1. Validates data/esim/esims.json
 * 2. Checks every provider's source URL (status, redirect, page title)
 * 3. Writes data/esim/refresh-report.json and bumps meta.lastChecked
 *
 * Usage:
 *   node scripts/refresh.mjs
 *   node scripts/refresh.mjs --dry-run
 *   node scripts/refresh.mjs --only=airalo,saily --timeout=20000
 */
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DATA_FILE = resolve(ROOT, 'data/esim/esims.json')
const REPORT_FILE = resolve(ROOT, 'data/esim/refresh-report.json')
const REFERRALS_FILE = resolve(ROOT, 'data/esim/referrals.json')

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
const ONLY = option('only', '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

const VALID_CATEGORIES = new Set(['data', 'real', 'virtual'])
const VALID_CAPABILITIES = new Set(['data', 'sms', 'voice'])

const BROWSER_HEADERS = {
  'user-agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,application/pdf,*/*;q=0.8',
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
  if (!Array.isArray(data.providers) || data.providers.length === 0) {
    errors.push('providers must be a non-empty array')
    return errors
  }
  const seen = new Set()
  data.providers.forEach((p, i) => {
    const at = `providers[${i}]${p?.name ? ` (${p.name})` : ''}`
    if (!p || typeof p !== 'object') return errors.push(`${at}: not an object`)
    if (!p.id || typeof p.id !== 'string') errors.push(`${at}: missing id`)
    else if (seen.has(p.id)) errors.push(`${at}: duplicate id "${p.id}"`)
    else seen.add(p.id)
    if (!p.name) errors.push(`${at}: missing name`)
    if (!VALID_CATEGORIES.has(p.category)) errors.push(`${at}: invalid category "${p.category}"`)
    if (!Array.isArray(p.capabilities) || p.capabilities.some((c) => !VALID_CAPABILITIES.has(c))) {
      errors.push(`${at}: invalid capabilities`)
    }
    if (!Array.isArray(p.plans) || p.plans.length === 0) {
      errors.push(`${at}: p.plans must be non-empty`)
    } else {
      p.plans.forEach((item, j) => {
        const itemAt = `${at}.p.plans[${j}]`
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
    if (!p.tagline) errors.push(`${at}: missing tagline`)
    if (!p.note) errors.push(`${at}: missing note`)
    try {
      const u = new URL(p.url)
      if (!/^https?:$/.test(u.protocol)) errors.push(`${at}: url must be http(s)`)
    } catch {
      errors.push(`${at}: invalid url "${p.url}"`)
    }
    if (p.productUrl !== undefined) {
      try {
        const u = new URL(p.productUrl)
        if (!/^https?:$/.test(u.protocol)) errors.push(`${at}: productUrl must be http(s)`)
      } catch {
        errors.push(`${at}: invalid productUrl "${p.productUrl}"`)
      }
    }
  })
  return errors
}

function validateReferrals(referrals, data) {
  const errors = []
  if (!referrals || typeof referrals !== 'object' || Array.isArray(referrals)) {
    return ['data/esim/referrals.json: root must be an object']
  }
  const providerIds = new Set(data.providers.map((p) => p.id))
  for (const [id, entry] of Object.entries(referrals)) {
    const at = `referrals["${id}"]`
    if (!providerIds.has(id)) errors.push(`${at}: unknown provider id`)
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      errors.push(`${at}: not an object`)
      continue
    }
    for (const field of ['program', 'programUrl', 'url', 'code', 'codeParam', 'label', 'note']) {
      if (entry[field] !== undefined && typeof entry[field] !== 'string') {
        errors.push(`${at}.${field}: must be a string`)
      }
    }
    if (typeof entry.codeParam === 'string' && entry.codeParam.trim() && !/^[A-Za-z0-9_.-]+$/.test(entry.codeParam.trim())) {
      errors.push(`${at}.codeParam: must be a query parameter name (letters, digits, _ . -)`)
    }
    for (const field of ['programUrl', 'url']) {
      const value = entry[field]
      if (typeof value === 'string' && value.trim()) {
        try {
          const u = new URL(value)
          if (!/^https?:$/.test(u.protocol)) errors.push(`${at}.${field}: must be http(s)`)
        } catch {
          errors.push(`${at}.${field}: invalid url "${value}"`)
        }
      }
    }
  }
  return errors
}

function decodeEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
}

function extractTitle(html) {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  if (!match) return ''
  return decodeEntities(match[1]).replace(/\s+/g, ' ').trim().slice(0, 180)
}

async function readLimited(res, maxBytes = 262144) {
  if (!res.body) return ''
  const reader = res.body.getReader()
  const chunks = []
  let total = 0
  try {
    while (total < maxBytes) {
      const { done, value } = await reader.read()
      if (done) break
      chunks.push(value)
      total += value.byteLength
    }
  } finally {
    await reader.cancel().catch(() => {})
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(Buffer.concat(chunks))
}

async function checkOnce(url) {
  const started = Date.now()
  const res = await fetch(url, {
    method: 'GET',
    redirect: 'follow',
    headers: BROWSER_HEADERS,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  const contentType = res.headers.get('content-type') || ''
  let title = ''
  if (/text\/html|application\/xhtml/i.test(contentType)) {
    const html = await readLimited(res)
    title = extractTitle(html)
  } else {
    await res.body?.cancel().catch(() => {})
  }
  return {
    httpStatus: res.status,
    finalUrl: res.url || url,
    contentType: contentType.split(';')[0] || '',
    title,
    durationMs: Date.now() - started,
  }
}

function classify(httpStatus) {
  if (httpStatus >= 200 && httpStatus < 300) return 'ok'
  if (httpStatus === 401 || httpStatus === 403 || httpStatus === 429) return 'blocked'
  return 'error'
}

async function checkProvider(provider, previous) {
  const checkedAt = new Date().toISOString()
  let lastError = null
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await checkOnce(provider.url)
      const status = classify(r.httpStatus)
      const titleHash = r.title ? createHash('sha1').update(r.title).digest('hex').slice(0, 12) : ''
      const prevHash = previous?.titleHash || ''
      return {
        status,
        httpStatus: r.httpStatus,
        checkedAt,
        finalUrl: r.finalUrl,
        redirected: r.finalUrl !== provider.url,
        title: r.title,
        titleHash,
        titleChanged: Boolean(status === 'ok' && prevHash && titleHash && prevHash !== titleHash),
        durationMs: r.durationMs,
      }
    } catch (error) {
      lastError = error
      if (attempt === 0) await new Promise((r) => setTimeout(r, 800))
    }
  }
  const isTimeout = lastError?.name === 'TimeoutError' || lastError?.name === 'AbortError'
  return {
    status: 'error',
    httpStatus: null,
    checkedAt,
    finalUrl: provider.url,
    redirected: false,
    title: '',
    titleHash: '',
    titleChanged: false,
    durationMs: null,
    error: isTimeout ? `timeout after ${TIMEOUT_MS}ms` : String(lastError?.cause?.code || lastError?.message || lastError),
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
    console.error('✗ data/esim/esims.json validation failed:')
    for (const e of errors) console.error(`  - ${e}`)
    process.exit(1)
  }

  let referrals = null
  try {
    referrals = JSON.parse(await readFile(REFERRALS_FILE, 'utf8'))
  } catch (error) {
    if (error?.code !== 'ENOENT') {
      console.error('✗ data/esim/referrals.json parse failed:', error?.message || error)
      process.exit(1)
    }
  }
  if (referrals) {
    const referralErrors = validateReferrals(referrals, data)
    if (referralErrors.length) {
      console.error('✗ data/esim/referrals.json validation failed:')
      for (const e of referralErrors) console.error(`  - ${e}`)
      process.exit(1)
    }
  }

  if (VALIDATE_ONLY) {
    console.log(`✓ data/esim/esims.json ok: ${data.providers.length} providers`)
    return
  }

  let previousReport = null
  try {
    previousReport = JSON.parse(await readFile(REPORT_FILE, 'utf8'))
  } catch {
    previousReport = null
  }

  const targets = ONLY.length ? data.providers.filter((p) => ONLY.includes(p.id)) : data.providers
  if (ONLY.length && targets.length === 0) {
    console.error(`✗ --only matched no provider: ${ONLY.join(', ')}`)
    process.exit(1)
  }

  console.log(`Checking ${targets.length} provider links (concurrency ${CONCURRENCY}, timeout ${TIMEOUT_MS}ms)...`)
  const results = await runPool(targets, CONCURRENCY, async (provider) => {
    const result = await checkProvider(provider, previousReport?.results?.[provider.id])
    const mark = result.status === 'ok' ? '✓' : result.status === 'blocked' ? '!' : '✗'
    const extra = result.titleChanged ? ' [title changed]' : ''
    console.log(
      `  ${mark} ${provider.name.padEnd(28)} ${String(result.httpStatus ?? '---').padEnd(4)} ${result.durationMs ?? '-'}ms${extra}`,
    )
    return [provider.id, result]
  })

  const mergedResults = { ...(previousReport?.results || {}) }
  for (const [id, result] of results) mergedResults[id] = result

  const orderedResults = {}
  for (const p of data.providers) {
    if (mergedResults[p.id]) orderedResults[p.id] = mergedResults[p.id]
  }

  const summary = { ok: 0, blocked: 0, error: 0, unknown: 0, titleChanged: 0 }
  for (const p of data.providers) {
    const r = orderedResults[p.id]
    if (!r) summary.unknown++
    else {
      summary[r.status] = (summary[r.status] || 0) + 1
      if (r.titleChanged) summary.titleChanged++
    }
  }

  const now = new Date()
  const report = {
    generatedAt: now.toISOString(),
    date: shanghaiDate(now),
    timezone: 'Asia/Shanghai',
    total: data.providers.length,
    checked: Object.keys(orderedResults).length,
    summary,
    results: orderedResults,
  }

  console.log(
    `\nSummary: ${summary.ok} ok, ${summary.blocked} blocked, ${summary.error} error, ${summary.unknown} unknown` +
      (summary.titleChanged ? `, ${summary.titleChanged} title changed` : ''),
  )

  if (DRY_RUN) {
    console.log('Dry run: no files written.')
    return
  }

  data.meta = {
    ...data.meta,
    lastChecked: report.date,
    lastRefreshAt: report.generatedAt,
  }

  await writeFile(DATA_FILE, `${JSON.stringify(data, null, 2)}\n`, 'utf8')
  await writeFile(REPORT_FILE, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
  console.log(`Updated data/esim/esims.json (lastChecked=${report.date}) and data/esim/refresh-report.json`)
}

main().catch((error) => {
  console.error('✗ refresh failed:', error)
  process.exit(1)
})
