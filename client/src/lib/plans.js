import { useCallback, useState } from 'react'
import useSWR from 'swr'
import { fetcher } from './api.js'

export const PLAN_NAMES = ['Basic', 'Pro', 'Elite']
const STORAGE_KEY = 'fitzone:selectedPlan'

// Display-only safety net, used ONLY when the plans API cannot be reached or has no plans yet.
// The live catalog (server/src/services/plans.js -> MongoDB) is the source of truth for prices and Razorpay checkout.
export const FALLBACK_PLANS = [
  { name: 'Basic', durationInMonths: 1, pricePaise: 99900, badge: '', description: 'Perfect for beginners starting their fitness journey in Ghaziabad.', benefits: ['Access to Gym Floor', 'Basic Equipment Usage', 'Locker Facility', '1 Fitness Assessment', 'Open Gym Hours'], excludedBenefits: ['Personal Trainer', 'Group Classes', 'Nutrition Plan'] },
  { name: 'Pro', durationInMonths: 1, pricePaise: 199900, badge: 'MOST POPULAR', description: 'Most popular — best value for serious gym members in Ghaziabad.', benefits: ['Full Gym Access', 'All Equipment & Zones', 'Group Classes Included', '2 Personal Training Sessions', 'Monthly Fitness Assessment', 'Nutrition Guidance', 'Locker + Towel Service'], excludedBenefits: [] },
  { name: 'Elite', durationInMonths: 1, pricePaise: 349900, badge: '', description: 'Premium membership for those who demand the absolute best.', benefits: ['24/7 Premium Access', 'Unlimited Personal Training', 'All Group Classes', 'Custom Nutrition Plan', 'Weekly Body Composition', 'Priority Booking', 'Sauna & Recovery Zone', 'Gym Merchandise Included'], excludedBenefits: [] },
]

export function usePlans() {
  const { data, error, isLoading } = useSWR('/memberships/plans', fetcher)
  const live = (data?.plans || []).filter((plan) => PLAN_NAMES.includes(plan.name)).sort((a, b) => PLAN_NAMES.indexOf(a.name) - PLAN_NAMES.indexOf(b.name))
  const usingFallback = !isLoading && live.length === 0
  return { plans: live.length ? live : usingFallback ? FALLBACK_PLANS : [], isLoading, error, usingFallback, checkoutAvailable: Boolean(data?.checkoutAvailable) }
}

export function formatPlanPrice(plan) {
  const amount = `₹${(plan.pricePaise / 100).toLocaleString('en-IN')}`
  return plan.durationInMonths === 1 ? `${amount}/month` : `${amount} / ${plan.durationInMonths} months`
}

// The chosen plan survives navigation and page reloads for the current browser tab.
export function useSelectedPlan() {
  const [name, setName] = useState(() => {
    try { const stored = window.sessionStorage.getItem(STORAGE_KEY); return PLAN_NAMES.includes(stored) ? stored : '' } catch { return '' }
  })
  const select = useCallback((next) => {
    const value = PLAN_NAMES.includes(next) ? next : ''
    setName(value)
    try { value ? window.sessionStorage.setItem(STORAGE_KEY, value) : window.sessionStorage.removeItem(STORAGE_KEY) } catch { /* storage unavailable */ }
  }, [])
  return [name, select]
}

export function scrollToSection(id) {
  const target = document.getElementById(id)
  if (!target) return
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`)
}
