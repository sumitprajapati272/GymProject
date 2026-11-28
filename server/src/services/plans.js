import { MembershipPlan } from '../models/index.js'

// Single source of truth for the public FitZone membership catalog.
// Prices are stored in paise (INR x 100) and are the same values used by Razorpay checkout.
export const DEFAULT_PLANS = [
  {
    name: 'Basic', durationInMonths: 1, pricePaise: 99900, badge: '',
    description: 'Perfect for beginners starting their fitness journey in Ghaziabad.',
    benefits: ['Access to Gym Floor', 'Basic Equipment Usage', 'Locker Facility', '1 Fitness Assessment', 'Open Gym Hours'],
    excludedBenefits: ['Personal Trainer', 'Group Classes', 'Nutrition Plan'],
  },
  {
    name: 'Pro', durationInMonths: 1, pricePaise: 199900, badge: 'MOST POPULAR',
    description: 'Most popular — best value for serious gym members in Ghaziabad.',
    benefits: ['Full Gym Access', 'All Equipment & Zones', 'Group Classes Included', '2 Personal Training Sessions', 'Monthly Fitness Assessment', 'Nutrition Guidance', 'Locker + Towel Service'],
    excludedBenefits: [],
  },
  {
    name: 'Elite', durationInMonths: 1, pricePaise: 349900, badge: '',
    description: 'Premium membership for those who demand the absolute best.',
    benefits: ['24/7 Premium Access', 'Unlimited Personal Training', 'All Group Classes', 'Custom Nutrition Plan', 'Weekly Body Composition', 'Priority Booking', 'Sauna & Recovery Zone', 'Gym Merchandise Included'],
    excludedBenefits: [],
  },
]

const LEGACY_NAMES = ['Monthly', 'Half-Yearly', 'Yearly']

/**
 * Makes sure Basic / Pro / Elite exist.
 * - Default mode only inserts MISSING plans, so prices edited in the admin panel are never overwritten.
 * - force: true resets the three plans to the defaults above (used by `npm run plans:seed -- --force`).
 * Legacy Monthly / Half-Yearly / Yearly plans are deactivated (never deleted) so old membership and payment records stay intact.
 */
export async function ensureDefaultPlans({ force = false } = {}) {
  const created = []
  for (const plan of DEFAULT_PLANS) {
    if (force) {
      await MembershipPlan.findOneAndUpdate({ name: plan.name }, { $set: { ...plan, isActive: true } }, { upsert: true, runValidators: true })
      created.push(plan.name)
    } else {
      const result = await MembershipPlan.updateOne({ name: plan.name }, { $setOnInsert: { ...plan, isActive: true } }, { upsert: true })
      if (result.upsertedCount) created.push(plan.name)
    }
  }
  if (created.length) await MembershipPlan.updateMany({ name: { $in: LEGACY_NAMES }, isActive: true }, { $set: { isActive: false } })
  return created
}
