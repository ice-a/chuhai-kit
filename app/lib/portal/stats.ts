import priceStatsData from '~~/data/portal/price-stats.json'
import valueStatsData from '~~/data/portal/value-stats.json'
import type { SiteKey } from './parse'

export interface PriceStat {
  latest: number
  latestText: string
  min7: number
  min7Text: string
  min7Date: string
  prev: number | null
  prevText: string | null
  change: number | null
  days: number
  lastDate: string
}

export interface PriceChange {
  site: 'esim' | 'sms' | 'vps'
  id: string
  name: string
  from: number
  to: number
  fromText: string
  toText: string
  change: number
}

export interface PriceStatsFile {
  generatedAt: string
  days: number
  firstDate: string | null
  lastDate: string | null
  sites: {
    esim: Record<string, PriceStat>
    sms: Record<string, PriceStat>
    vps: Record<string, PriceStat>
  }
  drops: PriceChange[]
  rises: PriceChange[]
}

export interface ValueStat {
  label: string
  title: string
  tone?: 'good' | 'warn' | 'neutral'
}

export interface ValueStatsFile {
  generatedAt: string
  esim: Record<string, ValueStat>
  sms: Record<string, ValueStat>
  vps: Record<string, ValueStat>
  cards: Record<string, ValueStat>
}

const priceStats = priceStatsData as unknown as PriceStatsFile
const valueStats = valueStatsData as unknown as ValueStatsFile

export function getPriceStats(): PriceStatsFile {
  return priceStats
}

export function getValueStats(): ValueStatsFile {
  return valueStats
}

export function getPriceStat(site: 'esim' | 'sms' | 'vps', id: string): PriceStat | null {
  return priceStats.sites[site]?.[id] ?? null
}

export function getValueStat(site: SiteKey, id: string): ValueStat | null {
  return valueStats[site]?.[id] ?? null
}
