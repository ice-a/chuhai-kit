import rawData from '~~/data/vps/deals.json'
import rawLinkStatus from '~~/data/vps/link-status.json'
import rawReferrals from '~~/data/vps/referrals.json'
import type { DealsData, LinkStatusFile, ReferralMap } from '~/lib/types/vps'

export function useVpsDeals(): DealsData {
  return rawData as unknown as DealsData
}

export function useVpsLinkStatus(): LinkStatusFile {
  return rawLinkStatus as unknown as LinkStatusFile
}

export function useVpsReferrals(): ReferralMap {
  return rawReferrals as unknown as ReferralMap
}
