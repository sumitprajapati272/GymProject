import { Router } from 'express'
import { ContactInquiry, Membership, MembershipPlan, Payment, User } from '../models/index.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { planSchema } from '../utils/validation.js'

const router = Router()
router.use(requireAuth, requireAdmin)

router.get('/dashboard', async (_req, res, next) => {
  try {
    const now = new Date()
    const [users, activeMemberships, expiredMemberships, successfulPayments, recentUsers, recentPayments, openInquiries] = await Promise.all([
      User.countDocuments(), Membership.countDocuments({ status: 'active', endDate: { $gt: now } }),
      Membership.countDocuments({ $or: [{ status: 'expired' }, { status: 'active', endDate: { $lte: now } }] }),
      Payment.countDocuments({ status: 'successful' }),
      User.find().select('name email createdAt').sort({ createdAt: -1 }).limit(5).lean(),
      Payment.find().populate('userId', 'name email').populate('planId', 'name').sort({ createdAt: -1 }).limit(5).lean(),
      ContactInquiry.countDocuments({ status: { $ne: 'resolved' } }),
    ])
    res.json({ metrics: { users, activeMemberships, expiredMemberships, successfulPayments, openInquiries }, recentUsers, recentPayments })
  } catch (error) { next(error) }
})

router.get('/users', async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : ''
    const filter = q ? { $or: [{ name: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }, { email: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }] } : {}
    const users = await User.find(filter).select('name email phone role isActive createdAt').sort({ createdAt: -1 }).limit(100).lean()
    res.json({ users })
  } catch (error) { next(error) }
})

router.patch('/users/:id/status', async (req, res, next) => {
  const { isActive } = req.body ?? {}
  if (typeof isActive !== 'boolean') return res.status(400).json({ error: 'isActive must be true or false.' })
  if (String(req.user._id) === req.params.id && !isActive) return res.status(400).json({ error: 'You cannot suspend your own account.' })
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { $set: { isActive } }, { new: true }).select('name email isActive role')
    if (!user) return res.status(404).json({ error: 'Member not found.' })
    res.json({ user })
  } catch (error) { next(error) }
})

router.get('/memberships', async (_req, res, next) => {
  try {
    const memberships = await Membership.find().populate('userId', 'name email').populate('planId', 'name durationInMonths').sort({ createdAt: -1 }).limit(200).lean()
    res.json({ memberships })
  } catch (error) { next(error) }
})

router.get('/payments', async (_req, res, next) => {
  try {
    const payments = await Payment.find().populate('userId', 'name email').populate('planId', 'name').sort({ createdAt: -1 }).limit(200).lean()
    res.json({ payments })
  } catch (error) { next(error) }
})

router.get('/plans', async (_req, res, next) => {
  try { res.json({ plans: await MembershipPlan.find().sort({ durationInMonths: 1, pricePaise: 1 }).lean() }) }
  catch (error) { next(error) }
})

router.post('/plans', async (req, res, next) => {
  const parsed = planSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Check plan name, duration, price, description, and benefits.' })
  try { res.status(201).json({ plan: await MembershipPlan.create(parsed.data) }) }
  catch (error) { if (error?.code === 11000) return res.status(409).json({ error: 'A plan with this name already exists.' }); next(error) }
})

router.put('/plans/:id', async (req, res, next) => {
  const parsed = planSchema.partial().safeParse(req.body)
  if (!parsed.success || !Object.keys(req.body ?? {}).length) return res.status(400).json({ error: 'Provide valid plan fields to update.' })
  try {
    const plan = await MembershipPlan.findByIdAndUpdate(req.params.id, { $set: parsed.data }, { new: true, runValidators: true })
    if (!plan) return res.status(404).json({ error: 'Plan not found.' })
    res.json({ plan })
  } catch (error) { next(error) }
})

router.delete('/plans/:id', async (req, res, next) => {
  try {
    const plan = await MembershipPlan.findByIdAndUpdate(req.params.id, { $set: { isActive: false } }, { new: true })
    if (!plan) return res.status(404).json({ error: 'Plan not found.' })
    res.json({ plan, message: 'Plan deactivated. Existing membership records were preserved.' })
  } catch (error) { next(error) }
})

router.get('/inquiries', async (_req, res, next) => {
  try { res.json({ inquiries: await ContactInquiry.find().sort({ createdAt: -1 }).limit(200).lean() }) }
  catch (error) { next(error) }
})

router.patch('/inquiries/:id/status', async (req, res, next) => {
  const { status } = req.body ?? {}
  if (!['new', 'in-progress', 'resolved'].includes(status)) return res.status(400).json({ error: 'Choose a valid inquiry status.' })
  try {
    const inquiry = await ContactInquiry.findByIdAndUpdate(req.params.id, { $set: { status } }, { new: true, runValidators: true })
    if (!inquiry) return res.status(404).json({ error: 'Inquiry not found.' })
    res.json({ inquiry })
  } catch (error) { next(error) }
})

router.get('/check-in/:token', async (req, res, next) => {
  try {
    const membership = await Membership.findOne({ qrToken: req.params.token, status: 'active', endDate: { $gt: new Date() } }).populate('userId', 'name email').populate('planId', 'name').lean()
    if (!membership) return res.status(404).json({ error: 'This member pass is invalid or expired.' })
    res.json({ member: { name: membership.userId.name, email: membership.userId.email, plan: membership.planId.name, expiresAt: membership.endDate, status: membership.status } })
  } catch (error) { next(error) }
})

export default router
