import crypto from 'node:crypto'
import mongoose from 'mongoose'
import Razorpay from 'razorpay'
import { Router } from 'express'
import { Membership, MembershipPlan, Payment, User, WebhookEvent } from '../models/index.js'
import { requireAuth } from '../middleware/auth.js'
import { paymentLimiter } from '../middleware/rateLimit.js'
import { addMonths } from '../utils/validation.js'
import { createPaymentSignature, safeEqualHex } from '../utils/security.js'

const router = Router()

function gateway() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return null
  return new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })
}

async function activateVerifiedPayment(payment, method = '') {
  const session = await mongoose.startSession()
  let result
  try {
    await session.withTransaction(async () => {
      const existing = await Membership.findOne({ paymentId: payment._id }).session(session)
      if (existing) { result = existing; return }
      const currentPayment = await Payment.findOne({ _id: payment._id, status: { $ne: 'successful' } }).session(session)
      if (!currentPayment) throw new Error('Payment was already processed without a membership record.')
      const plan = await MembershipPlan.findById(currentPayment.planId).session(session)
      const user = await User.findById(currentPayment.userId).session(session)
      if (!plan || !user || !user.isActive) throw new Error('The account or plan is no longer available.')
      const now = new Date()
      const current = await Membership.findOne({ userId: user._id, status: 'active', endDate: { $gt: now } }).sort({ endDate: -1 }).session(session)
      const startDate = current?.endDate && current.endDate > now ? current.endDate : now
      const [membership] = await Membership.create([{
        userId: user._id,
        planId: plan._id,
        startDate,
        endDate: addMonths(startDate, plan.durationInMonths),
        status: 'active',
        paymentId: currentPayment._id,
        qrToken: crypto.randomBytes(32).toString('hex'),
      }], { session })
      currentPayment.status = 'successful'
      currentPayment.razorpayPaymentId = currentPayment.razorpayPaymentId || payment.id
      currentPayment.paymentMethod = method || payment.method || ''
      currentPayment.verifiedAt = now
      currentPayment.membershipId = membership._id
      await currentPayment.save({ session })
      result = membership
    })
    return result
  } finally {
    await session.endSession()
  }
}

router.post('/create-order', requireAuth, paymentLimiter, async (req, res, next) => {
  const planId = typeof req.body?.planId === 'string' ? req.body.planId : ''
  if (!mongoose.isValidObjectId(planId)) return res.status(400).json({ error: 'Choose a valid membership plan.' })
  const client = gateway()
  if (!client) return res.status(503).json({ error: 'Razorpay test credentials are not configured on the server.' })
  try {
    const plan = await MembershipPlan.findOne({ _id: planId, isActive: true })
    if (!plan) return res.status(404).json({ error: 'This membership plan is unavailable.' })
    const order = await client.orders.create({ amount: plan.pricePaise, currency: 'INR', receipt: `fz_${Date.now()}_${String(req.user._id).slice(-8)}` })
    await Payment.create({ userId: req.user._id, planId: plan._id, razorpayOrderId: order.id, amountPaise: plan.pricePaise, currency: 'INR', status: 'created' })
    res.status(201).json({ orderId: order.id, amount: plan.pricePaise, currency: 'INR', keyId: process.env.RAZORPAY_KEY_ID, planName: plan.name })
  } catch (error) { next(error) }
})

router.post('/verify', requireAuth, paymentLimiter, async (req, res, next) => {
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body ?? {}
  if (![orderId, paymentId].every((value) => typeof value === 'string' && value.length <= 128) || typeof signature !== 'string' || !/^[a-f0-9]{64}$/i.test(signature)) return res.status(400).json({ error: 'Payment verification details are invalid.' })
  const secret = process.env.RAZORPAY_KEY_SECRET
  const client = gateway()
  if (!secret || !client) return res.status(503).json({ error: 'Razorpay is not configured on the server.' })
  try {
    const record = await Payment.findOne({ razorpayOrderId: orderId, userId: req.user._id })
    if (!record) return res.status(404).json({ error: 'Payment order not found.' })
    if (record.status === 'successful') return res.json({ ok: true, message: 'Payment was already verified.' })
    const expected = createPaymentSignature(orderId, paymentId, secret)
    if (!safeEqualHex(expected, signature)) return res.status(400).json({ error: 'Payment signature verification failed.' })
    const captured = await client.payments.fetch(paymentId)
    if (captured.order_id !== orderId || captured.status !== 'captured' || captured.amount !== record.amountPaise || captured.currency !== 'INR') return res.status(400).json({ error: 'Payment amount or capture status does not match the order.' })
    record.razorpayPaymentId = paymentId
    await record.save()
    await activateVerifiedPayment(record, captured.method)
    res.json({ ok: true, message: 'Payment verified and membership activated.' })
  } catch (error) { next(error) }
})

router.post('/cancel', requireAuth, async (req, res, next) => {
  const { orderId, status } = req.body ?? {}
  if (typeof orderId !== 'string' || !['failed', 'cancelled'].includes(status)) return res.status(400).json({ error: 'Payment update is invalid.' })
  try {
    const payment = await Payment.findOneAndUpdate({ razorpayOrderId: orderId, userId: req.user._id, status: { $in: ['created', 'pending'] } }, { $set: { status } }, { new: true })
    if (!payment) return res.status(404).json({ error: 'Open payment order not found.' })
    res.json({ ok: true })
  } catch (error) { next(error) }
})

router.get('/history', requireAuth, async (req, res, next) => {
  try {
    const payments = await Payment.find({ userId: req.user._id }).populate('planId', 'name durationInMonths').sort({ createdAt: -1 }).limit(100).lean()
    res.json({ payments })
  } catch (error) { next(error) }
})

export async function handleRazorpayWebhook(req, res, next) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET
  const signature = req.get('x-razorpay-signature')
  const eventId = req.get('x-razorpay-event-id')
  if (!secret) return res.status(503).json({ error: 'Razorpay webhook is not configured.' })
  if (!Buffer.isBuffer(req.body) || typeof signature !== 'string' || !/^[a-f0-9]{64}$/i.test(signature)) return res.status(400).json({ error: 'Webhook signature is invalid.' })
  const expected = crypto.createHmac('sha256', secret).update(req.body).digest('hex')
  if (!safeEqualHex(expected, signature)) return res.status(400).json({ error: 'Webhook signature verification failed.' })
  let event
  try { event = JSON.parse(req.body.toString('utf8')) }
  catch { return res.status(400).json({ error: 'Webhook payload is invalid.' }) }
  if (event.event !== 'payment.captured') return res.json({ ok: true, ignored: true })
  const entity = event.payload?.payment?.entity
  if (!entity?.order_id || !entity?.id || !Number.isInteger(entity.amount)) return res.status(400).json({ error: 'Captured payment details are incomplete.' })
  try {
    const existingEvent = eventId ? await WebhookEvent.findOne({ eventId }) : null
    if (existingEvent) return res.json({ ok: true, duplicate: true })
    const record = await Payment.findOne({ razorpayOrderId: entity.order_id })
    if (!record) return res.status(404).json({ error: 'Payment order not found.' })
    if (record.amountPaise !== entity.amount || entity.currency !== 'INR') return res.status(400).json({ error: 'Captured amount does not match the stored order.' })
    record.razorpayPaymentId = entity.id
    await record.save()
    await activateVerifiedPayment(record, entity.method)
    if (eventId) {
      try { await WebhookEvent.create({ eventId }) }
      catch (error) { if (error?.code !== 11000) throw error }
    }
    res.json({ ok: true })
  } catch (error) { next(error) }
}

export default router
