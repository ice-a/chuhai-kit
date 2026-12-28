import type { HighlightItem, Referral } from '~/lib/types/sms'

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function hasActiveReferral(referral: Referral | undefined | null): boolean {
  if (!referral) return false
  const rawUrl = typeof referral.url === 'string' ? referral.url.trim() : ''
  const code = typeof referral.code === 'string' ? referral.code.trim() : ''
  if (rawUrl) {
    if (rawUrl.includes('{code}')) {
      return Boolean(code) && isHttpUrl(rawUrl.replaceAll('{code}', encodeURIComponent(code)))
    }
    return isHttpUrl(rawUrl)
  }
  return Boolean(code)
}

export function normalizeHighlight(item: HighlightItem): { text: string; url?: string } {
  if (typeof item === 'string') return { text: item }
  return { text: item.text, url: item.url }
}

export function resolveItemUrl(
  referral: Referral | undefined | null,
  itemUrl: string | undefined,
  fallbackUrl: string,
): string {
  if (itemUrl && isHttpUrl(itemUrl)) {
    const code = typeof referral?.code === 'string' ? referral.code.trim() : ''
    const param = typeof referral?.codeParam === 'string' ? referral.codeParam.trim() : ''
    if (code && param) {
      try {
        const url = new URL(itemUrl)
        url.searchParams.set(param, code)
        return url.toString()
      } catch {
        return itemUrl
      }
    }
    return itemUrl
  }
  return resolveReferralUrl(referral, fallbackUrl)
}

export function resolveReferralUrl(
  referral: Referral | undefined | null,
  fallbackUrl: string,
): string {
  if (!referral) return fallbackUrl
  const rawUrl = typeof referral.url === 'string' ? referral.url.trim() : ''
  const code = typeof referral.code === 'string' ? referral.code.trim() : ''
  if (rawUrl) {
    if (rawUrl.includes('{code}')) {
      if (!code) return fallbackUrl
      const filled = rawUrl.replaceAll('{code}', encodeURIComponent(code))
      return isHttpUrl(filled) ? filled : fallbackUrl
    }
    return isHttpUrl(rawUrl) ? rawUrl : fallbackUrl
  }
  const param = typeof referral.codeParam === 'string' ? referral.codeParam.trim() : ''
  if (code && param) {
    try {
      const url = new URL(fallbackUrl)
      url.searchParams.set(param, code)
      return url.toString()
    } catch {
      return fallbackUrl
    }
  }
  return fallbackUrl
}
