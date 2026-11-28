import { Router } from 'express'
import { ContactInquiry } from '../models/index.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { contactLimiter } from '../middleware/rateLimit.js'
import { contactSchema } from '../utils/validation.js'

const router = Router()

router.post('/', contactLimiter, async (req, res, next) => {
  const parsed = contactSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Please complete the required fields with valid contact details.' })
  if (parsed.data.website) return res.status(202).json({ message: 'Thanks. Your inquiry has been received.' })
  try {
    const { website, ...inquiry } = parsed.data
    await ContactInquiry.create(inquiry)
    res.status(201).json({ message: 'Thanks. Your inquiry has been sent to the FitZone team.' })
  } catch (error) { next(error) }
})

router.get('/admin', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const inquiries = await ContactInquiry.find().sort({ createdAt: -1 }).limit(100).lean()
    res.json({ inquiries })
  } catch (error) { next(error) }
})

router.patch('/admin/:id/status', requireAuth, requireAdmin, async (req, res, next) => {
  const status = req.body?.status
  if (!['new', 'in-progress', 'resolved'].includes(status)) return res.status(400).json({ error: 'Choose a valid inquiry status.' })
  try {
    const inquiry = await ContactInquiry.findByIdAndUpdate(req.params.id, { $set: { status } }, { new: true, runValidators: true })
    if (!inquiry) return res.status(404).json({ error: 'Inquiry not found.' })
    res.json({ inquiry })
  } catch (error) { next(error) }
})

export default router
