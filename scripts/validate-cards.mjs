#!/usr/bin/env node
/**
 * Validate data/cards/cards.json.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const file = path.join(root, 'data', 'cards', 'cards.json')

const CATEGORIES = new Set(['hk', 'virtual', 'sg', 'cn', 'u'])
const ID_RE = /^[a-z0-9][a-z0-9-]*$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function isHttpUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function validate(data) {
  const errors = []
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return ['cards.json: root must be an object']
  }
  const meta = data.meta
  if (!meta || typeof meta !== 'object') {
    errors.push('cards.json: missing meta')
  } else {
    if (typeof meta.title !== 'string' || !meta.title.trim()) errors.push('meta.title missing')
    if (typeof meta.subtitle !== 'string' || !meta.subtitle.trim()) errors.push('meta.subtitle missing')
    if (!DATE_RE.test(meta.lastUpdated || '')) errors.push('meta.lastUpdated must be YYYY-MM-DD')
    if (typeof meta.note !== 'string' || !meta.note.trim()) errors.push('meta.note missing')
  }

  const categories = data.categories
  if (!categories || typeof categories !== 'object' || Array.isArray(categories)) {
    errors.push('cards.json: missing categories')
  } else {
    for (const key of CATEGORIES) {
      const entry = categories[key]
      if (!entry || typeof entry !== 'object') {
        errors.push(`categories.${key}: missing`)
        continue
      }
      if (typeof entry.label !== 'string' || !entry.label.trim()) errors.push(`categories.${key}.label missing`)
      if (typeof entry.short !== 'string' || !entry.short.trim()) errors.push(`categories.${key}.short missing`)
    }
  }

  const cards = data.cards
  if (!Array.isArray(cards) || cards.length === 0) {
    errors.push('cards.json: cards must be a non-empty array')
    return errors
  }

  const seenIds = new Set()
  cards.forEach((card, index) => {
    const where = `cards[${index}]${card?.name ? ` (${card.name})` : ''}`
    if (!card || typeof card !== 'object' || Array.isArray(card)) {
      errors.push(`${where}: must be an object`)
      return
    }
    if (typeof card.id !== 'string' || !ID_RE.test(card.id)) errors.push(`${where}: invalid id "${card.id}"`)
    else if (seenIds.has(card.id)) errors.push(`${where}: duplicate id "${card.id}"`)
    else seenIds.add(card.id)
    if (typeof card.name !== 'string' || !card.name.trim()) errors.push(`${where}: missing name`)
    if (!CATEGORIES.has(card.category)) errors.push(`${where}: invalid category "${card.category}"`)
    if (typeof card.tagline !== 'string' || !card.tagline.trim()) errors.push(`${where}: missing tagline`)
    if (card.inviteCode !== undefined && card.inviteCode !== null && typeof card.inviteCode !== 'string') {
      errors.push(`${where}: inviteCode must be a string or null`)
    }
    if (!Array.isArray(card.highlights) || card.highlights.length === 0) {
      errors.push(`${where}: highlights must be non-empty`)
    } else {
      card.highlights.forEach((item, j) => {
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
        if (item.url !== undefined && !isHttpUrl(item.url)) errors.push(`${itemAt}.url: invalid url "${item.url}"`)
      })
    }
    if (typeof card.note !== 'string' || !card.note.trim()) errors.push(`${where}: missing note`)
    if (!isHttpUrl(card.url)) errors.push(`${where}: invalid url "${card.url}"`)
    if (card.productUrl !== undefined && !isHttpUrl(card.productUrl)) {
      errors.push(`${where}: invalid productUrl "${card.productUrl}"`)
    }
  })

  return errors
}

let data
try {
  data = JSON.parse(fs.readFileSync(file, 'utf8'))
} catch (error) {
  console.error(`[validate-cards] cannot read ${file}: ${error.message}`)
  process.exit(1)
}

const errors = validate(data)
if (errors.length) {
  for (const error of errors) console.error('[validate-cards] error:', error)
  console.error(`[validate-cards] failed with ${errors.length} error(s)`)
  process.exit(1)
}

console.log(`✓ data/cards/cards.json ok: ${data.cards.length} cards`)
