import referralsJson from '~~/data/sms/referrals.json'
import type { ReferralMap } from '~/lib/types/sms'

const referrals = referralsJson as unknown as ReferralMap

export function useSmsReferrals(): ReferralMap {
  return referrals
}
