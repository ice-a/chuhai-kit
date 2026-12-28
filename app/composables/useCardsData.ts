import rawData from '~~/data/cards/cards.json'
import type { CardsData } from '~/lib/types/cards'

export function useCardsData(): CardsData {
  return rawData as unknown as CardsData
}
