import crypto from 'node:crypto'
import { Router } from 'express'
import { Membership, MembershipPlan } from '../models/index.js'
import { requireAuth } from '../middleware/auth.js'
import { addMonths } from '../utils/validation.js'

const router = Router()

router.get('/plans', async (_req, res, next) => {
  try {
    const plans = await MembershipPlan.find({ isActive: true }).sort({ durationInMonths: 1, pricePaise: 1 }).lean()
    res.json({ plans: plans.map((plan) => ({ ...plan, id: String(plan._id) })), checkoutAvailable: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) })
  } catch (error) { next(error) }
})

router.get('/current', requireAuth, async (req, res, next) => {
  try {
    const now = new Date()
    await Membership.updateMany({ userId: req.user._id, status: 'active', endDate: { $lte: now } }, { $set: { status: 'expired' } })
    const membership = await Membership.findOne({ userId: req.user._id, status: 'active', endDate: { $gt: now } }).populate('planId', 'name durationInMonths pricePaise benefits').sort({ endDate: -1 }).lean()
    res.json({ membership: membership ? { ...membership, daysRemaining: Math.max(0, Math.ceil((membership.endDate - now) / 86400000)) } : null })
  } catch (error) { next(error) }
})

router.get('/history', requireAuth, async (req, res, next) => {
  try {
    const memberships = await Membership.find({ userId: req.user._id }).populate('planId', 'name durationInMonths pricePaise').sort({ createdAt: -1 }).limit(100).lean()
    res.json({ memberships })
  } catch (error) { next(error) }
})

router.get('/pass', requireAuth, async (req, res, next) => {
  try {
    const membership = await Membership.findOne({ userId: req.user._id, status: 'active', endDate: { $gt: new Date() } }).select('+qrToken').populate('planId', 'name durationInMonths').sort({ endDate: -1 })
    if (!membership) return res.status(404).json({ error: 'An active membership is required for a member pass.' })
    if (!membership.qrToken) { membership.qrToken = crypto.randomBytes(32).toString('hex'); await membership.save() }
    res.json({ pass: { token: membership.qrToken, memberName: req.user.name, plan: membership.planId.name, expiresAt: membership.endDate, membershipId: String(membership._id) } })
  } catch (error) { next(error) }
})

router.post('/pass/rotate', requireAuth, async (req, res, next) => {
  try {
    const membership = await Membership.findOne({ userId: req.user._id, status: 'active', endDate: { $gt: new Date() } }).select('+qrToken')
    if (!membership) return res.status(404).json({ error: 'An active membership is required for a member pass.' })
    membership.qrToken = crypto.randomBytes(32).toString('hex')
    await membership.save()
    res.json({ message: 'Member pass refreshed.' })
  } catch (error) { next(error) }
})

export default router
