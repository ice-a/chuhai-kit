export type SiteKey = 'esim' | 'sms' | 'vps' | 'cards'

export interface ParsedPrice {
  amount: number
  currency: string
  usd: number
  text: string
  index: number
  end: number
}

export interface EsimPlanStats {
  minUsd: number | null
  minText: string | null
  minUsdPerGb: number | null
  minUsdPerDay: number | null
  maxDays: number | null
  days: number[]
  hasUnlimited: boolean
  regions: string[]
}

export interface VpsPlanStats {
  minUsd: number | null
  minText: string | null
  minMonthlyUsd: number | null
  maxRamGb: number | null
  maxDiskGb: number | null
  maxTrafficTb: number | null
  unlimitedTraffic: boolean
  minUsdPerGbRamMonth: number | null
  minUsdPerTbTrafficMonth: number | null
}

export interface SmsPriceStats {
  minUsd: number | null
  minText: string | null
}

export interface CardFeeStats {
  zeroAnnualFee: boolean
  noManagementFee: boolean
  managementFeeHkd: number | null
  hasManagementFee: boolean
  physicalCard: boolean
  needHongKong: boolean
  virtualBank: boolean
  uCard: boolean
  passportRequired: boolean
  feeLabel: string | null
  feeTone: 'good' | 'warn' | 'neutral'
  feeTitle: string
}

type PlanLike = string | { text: string }
type HighlightLike = string | { text: string }

const CURRENCY_RATES: Record<string, number> = {
  $: 1,
  'US$': 1,
  'HK$': 0.128,
  'NT$': 0.031,
  CHF: 1.13,
  '€': 1.08,
  '£': 1.27,
  '¥': 0.139,
}

const PRICE_RE = /(HK\$|US\$|NT\$|CHF|€|£|¥|\$)\s?(\d+(?:\.\d+)?)/g

export function parsePrices(text: string): ParsedPrice[] {
  const prices: ParsedPrice[] = []
  for (const match of text.matchAll(PRICE_RE)) {
    const currency = match[1] ?? '$'
    const amount = Number(match[2])
    if (!Number.isFinite(amount)) continue
    const rate = CURRENCY_RATES[currency] ?? 1
    const index = match.index ?? 0
    const raw = match[0] ?? ''
    prices.push({
      amount,
      currency,
      usd: amount * rate,
      text: raw,
      index,
      end: index + raw.length,
    })
  }
  return prices
}

function planText(item: PlanLike): string {
  return typeof item === 'string' ? item : item.text
}

function round(value: number, digits = 2): number {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

export const ESIM_REGIONS: Array<{ key: string; label: string; re: RegExp }> = [
  { key: 'global', label: '全球', re: /Global|全球|165\+国|83国|101地|多国/i },
  { key: 'china', label: '含中国', re: /中国|China|中日韩|中国大陆/i },
  {
    key: 'asia',
    label: '亚洲',
    re: /Asia|亚洲|中日韩|日本|Japan|韩国|Korea|新加坡|Singapore|泰国|Thailand|香港|Hong Kong|台湾|Taiwan|马来西亚|Malaysia|越南|Vietnam/i,
  },
  { key: 'japan', label: '日本', re: /日本|Japan/i },
  { key: 'usa', label: '美国', re: /美国|USA|United States|\bUS\b/i },
  {
    key: 'europe',
    label: '欧洲',
    re: /欧洲|Europe|欧盟|英国|UK|法国|France|德国|Germany|意大利|Italy|西班牙|Spain/i,
  },
]

export function parseEsimPlans(plans: PlanLike[]): EsimPlanStats {
  const texts = plans.map(planText)
  const allText = texts.join(' ')
  const prices = parsePrices(allText)

  let min: ParsedPrice | null = null
  for (const price of prices) {
    if (!min || price.usd < min.usd) min = price
  }

  let minPerGb: number | null = null
  let minPerDay: number | null = null

  for (const text of texts) {
    const segments = text.split(/[，,；;]|\s+\/\s+/)
    for (const segment of segments) {
      const segPrices = parsePrices(segment)
      const price = segPrices[0]
      if (!price) continue
      const gbMatch = segment.match(/(\d+(?:\.\d+)?)\s*GB/i)
      const dayMatch = segment.match(/(\d+)\s*天/)
      const throttle = /GB\s*\/\s*天/i.test(segment)
      if (gbMatch && !throttle) {
        const gb = Number(gbMatch[1])
        if (gb > 0) {
          const perGb = price.usd / gb
          if (minPerGb === null || perGb < minPerGb) minPerGb = perGb
        }
      }
      if (dayMatch) {
        const days = Number(dayMatch[1])
        if (days > 0) {
          const perDay = price.usd / days
          if (minPerDay === null || perDay < minPerDay) minPerDay = perDay
        }
      }
    }
  }

  let maxDays: number | null = null
  const daySet = new Set<number>()
  for (const match of allText.matchAll(/(\d+)\s*天/g)) {
    const days = Number(match[1])
    if (days > 0) {
      daySet.add(days)
      if (maxDays === null || days > maxDays) maxDays = days
    }
  }

  const regions = ESIM_REGIONS.filter((region) => region.re.test(allText)).map((region) => region.key)

  return {
    minUsd: min ? round(min.usd) : null,
    minText: min ? min.text : null,
    minUsdPerGb: minPerGb !== null ? round(minPerGb) : null,
    minUsdPerDay: minPerDay !== null ? round(minPerDay) : null,
    maxDays,
    days: [...daySet].sort((a, b) => a - b),
    hasUnlimited: /不限量|Unlimited/i.test(allText),
    regions,
  }
}

interface PlanToken {
  value: number
  unit: 'TB' | 'GB' | 'MB'
  index: number
  end: number
}

function pricePeriod(text: string, price: ParsedPrice): 'month' | 'year' | null {
  const after = text.slice(price.end, price.end + 10)
  if (/^\s*(?:起)?\s*\/?\s*月/.test(after)) return 'month'
  if (/^\s*(?:起)?\s*\/?\s*年/.test(after)) return 'year'
  return null
}

export function parseVpsPlans(plans: PlanLike[]): VpsPlanStats {
  const texts = plans.map(planText)

  let min: ParsedPrice | null = null
  let minMonthly: number | null = null
  let maxRamGb: number | null = null
  let maxDiskGb: number | null = null
  let maxTrafficTb: number | null = null
  let unlimitedTraffic = false
  let minPerGbRamMonth: number | null = null
  let minPerTbTrafficMonth: number | null = null

  for (const raw of texts) {
    const text = raw.replace(/^\s*\d+(?:\.\d+)?\s*(?:GB|MB)\s*[：:]\s*/i, '')
    const prices = parsePrices(text)
    const priced = prices
      .map((price) => ({ price, period: pricePeriod(text, price) }))
      .filter((entry): entry is { price: ParsedPrice; period: 'month' | 'year' } => entry.period !== null)

    const tokens: PlanToken[] = []
    for (const match of text.matchAll(/(\d+(?:\.\d+)?)\s*(TB|GB|MB)\b/gi)) {
      tokens.push({
        value: Number(match[1]),
        unit: (match[2] ?? 'GB').toUpperCase() as PlanToken['unit'],
        index: match.index ?? 0,
        end: (match.index ?? 0) + (match[0] ?? '').length,
      })
    }

    let ramGb: number | null = null
    let ramIndex = -1
    const first = tokens[0]
    if (first) {
      const gb = first.unit === 'MB' ? first.value / 1024 : first.unit === 'GB' ? first.value : null
      if (gb !== null && gb > 0 && gb <= 128) {
        ramGb = gb
        ramIndex = 0
      }
    }

    const skipPrice = /曾|历史|原价|未核到/.test(text)
    const isVpsPlan = ramGb !== null || /不限流量/.test(text) || /核|线程/.test(text)
    if (!skipPrice && isVpsPlan) {
      for (const entry of priced) {
        if (!min || entry.price.usd < min.usd) {
          min = {
            ...entry.price,
            text: `${entry.price.text}/${entry.period === 'year' ? '年' : '月'}`,
          }
        }
        const monthly = entry.price.usd / (entry.period === 'year' ? 12 : 1)
        if (minMonthly === null || monthly < minMonthly) minMonthly = monthly
      }
    }

    let diskGb: number | null = null
    let diskIndex = -1
    const second = tokens[1]
    if (ramIndex === 0 && second) {
      const gb = second.unit === 'MB' ? second.value / 1024 : second.unit === 'GB' ? second.value : second.value * 1024
      if (gb > 0 && gb <= 4096) {
        diskGb = gb
        diskIndex = 1
      }
    }

    let trafficTb: number | null = null
    const third = tokens[2]
    const diskToken = tokens[Math.max(diskIndex, 0)]
    if (ramIndex === 0 && third && diskToken && third.index > diskToken.end) {
      trafficTb = third.unit === 'GB' ? third.value / 1024 : third.unit === 'TB' ? third.value : third.value / (1024 * 1024)
    }
    if (/不限流量/.test(text)) unlimitedTraffic = true

    if (ramGb !== null) maxRamGb = Math.max(maxRamGb ?? 0, ramGb)
    if (diskGb !== null) maxDiskGb = Math.max(maxDiskGb ?? 0, diskGb)
    if (trafficTb !== null) maxTrafficTb = Math.max(maxTrafficTb ?? 0, trafficTb)

    const firstPriced = priced[0]
    if (firstPriced) {
      const monthlyUsd = firstPriced.price.usd / (firstPriced.period === 'year' ? 12 : 1)
      if (ramGb !== null && ramGb > 0) {
        const perGb = monthlyUsd / ramGb
        if (minPerGbRamMonth === null || perGb < minPerGbRamMonth) minPerGbRamMonth = perGb
      }
      if (trafficTb !== null && trafficTb > 0) {
        const perTb = monthlyUsd / trafficTb
        if (minPerTbTrafficMonth === null || perTb < minPerTbTrafficMonth) minPerTbTrafficMonth = perTb
      }
    }
  }

  return {
    minUsd: min ? round(min.usd) : null,
    minText: min ? min.text : null,
    minMonthlyUsd: minMonthly !== null ? round(minMonthly) : null,
    maxRamGb: maxRamGb !== null ? round(maxRamGb, 2) : null,
    maxDiskGb: maxDiskGb !== null ? round(maxDiskGb, 2) : null,
    maxTrafficTb: maxTrafficTb !== null ? round(maxTrafficTb, 2) : null,
    unlimitedTraffic,
    minUsdPerGbRamMonth: minPerGbRamMonth !== null ? round(minPerGbRamMonth) : null,
    minUsdPerTbTrafficMonth: minPerTbTrafficMonth !== null ? round(minPerTbTrafficMonth) : null,
  }
}

export function parseSmsHighlights(highlights: HighlightLike[]): SmsPriceStats {
  const texts = highlights.map(planText)
  const prices = parsePrices(texts.join(' '))
  let min: ParsedPrice | null = null
  for (const price of prices) {
    if (!min || price.usd < min.usd) min = price
  }
  return {
    minUsd: min ? round(min.usd) : null,
    minText: min ? min.text : null,
  }
}

export function parseCardFees(card: { highlights: HighlightLike[]; note: string }): CardFeeStats {
  const texts = card.highlights.map(planText)
  const all = [...texts, card.note].join(' ')

  const zeroAnnualFee = /0\s*年费|免年费|无年费/.test(all)
  const hasManagementFee = /管理费/.test(all)
  const feeMatch = all.match(/(\d+(?:\.\d+)?)\s*港币\s*\/\s*月/)
  const managementFeeHkd = feeMatch ? Number(feeMatch[1]) : null
  const noManagementFee = /免管理费/.test(all) && !/否则|有管理费/.test(all)
  const physicalCard = /有实体卡|实体卡/.test(all)
  const needHongKong = /需要在香港|需赴港|需在香港|到香港/.test(all)
  const virtualBank = /虚拟银行/.test(all)
  const uCard = /U\s*卡/i.test(all)
  const passportRequired = /护照/.test(all)

  let feeLabel: string | null = null
  let feeTone: 'good' | 'warn' | 'neutral' = 'neutral'
  if (zeroAnnualFee) {
    feeLabel = '0 年费'
    feeTone = 'good'
  } else if (noManagementFee) {
    feeLabel = '免管理费'
    feeTone = 'good'
  } else if (managementFeeHkd !== null) {
    feeLabel = `管理费 ${managementFeeHkd} 港币/月`
    feeTone = 'warn'
  } else if (hasManagementFee) {
    feeLabel = '有管理费'
    feeTone = 'warn'
  }

  let feeTitle = '按卡片亮点与说明文本整理，以官方最新条款为准'
  if (zeroAnnualFee) {
    feeTitle = '0 年费（按卡片亮点与说明文本整理，以官方最新条款为准）'
  } else if (managementFeeHkd !== null) {
    feeTitle = `管理费 ${managementFeeHkd} 港币/月；月均 1 万等值港币可免（以官方最新条款为准）`
  } else if (hasManagementFee) {
    feeTitle = '有管理费；月均 1 万等值港币可免（以官方最新条款为准）'
  } else if (noManagementFee) {
    feeTitle = '免管理费（按卡片亮点与说明文本整理，以官方最新条款为准）'
  }

  return {
    zeroAnnualFee,
    noManagementFee,
    managementFeeHkd,
    hasManagementFee,
    physicalCard,
    needHongKong,
    virtualBank,
    uCard,
    passportRequired,
    feeLabel,
    feeTone,
    feeTitle,
  }
}
