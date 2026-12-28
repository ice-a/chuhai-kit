export type CardCategory = 'hk' | 'virtual' | 'sg' | 'cn' | 'u'

export interface CardHighlight {
  text: string
  url?: string
}

export interface CardItem {
  id: string
  name: string
  category: CardCategory
  tagline: string
  inviteCode?: string | null
  highlights: Array<string | CardHighlight>
  note: string
  url: string
  productUrl?: string
}

export interface CardsData {
  meta: {
    title: string
    subtitle: string
    lastUpdated: string
    note: string
  }
  categories: Record<CardCategory, { label: string; short: string }>
  cards: CardItem[]
}
