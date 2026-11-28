import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { PasswordResetToken, User } from '../models/index.js'
import { authLimiter } from '../middleware/rateLimit.js'
import { requireAuth } from '../middleware/auth.js'
import { loginSchema, profileSchema, registrationSchema } from '../utils/validation.js'
import { hashToken, SESSION_COOKIE, signSession } from '../utils/security.js'
import { sendPasswordResetEmail } from '../services/email.js'

const router = Router()
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
}

function publicUser(user) {
  return { id: String(user._id), name: user.name, email: user.email, phone: user.phone, role: user.role }
}

router.post('/register', authLimiter, async (req, res, next) => {
  const parsed = registrationSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Enter a valid name, email, and password of at least 10 characters.' })
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) return res.status(503).json({ error: 'Account registration is not configured: JWT_SECRET must be at least 32 characters.' })
    const passwordHash = await bcrypt.hash(parsed.data.password, 12)
    const user = await User.create({ name: parsed.data.name, email: parsed.data.email, phone: parsed.data.phone, passwordHash })
    res.cookie(SESSION_COOKIE, signSession(user), cookieOptions)
    return res.status(201).json({ user: publicUser(user) })
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ error: 'An account with this email already exists.' })
    next(error)
  }
})

router.post('/login', authLimiter, async (req, res, next) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Enter a valid email and password.' })
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) return res.status(503).json({ error: 'Sign in is not configured.' })
    const user = await User.findOne({ email: parsed.data.email }).select('+passwordHash')
    if (!user || !user.isActive || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return res.status(401).json({ error: 'Email or password is incorrect.' })
    res.cookie(SESSION_COOKIE, signSession(user), cookieOptions)
    return res.json({ user: publicUser(user) })
  } catch (error) { next(error) }
})

router.post('/logout', (_req, res) => {
  res.clearCookie(SESSION_COOKIE, { ...cookieOptions, maxAge: undefined })
  res.json({ ok: true })
})

router.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }))

router.post('/forgot-password', authLimiter, async (req, res, next) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' })
  try {
    const user = await User.findOne({ email })
    if (user && process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD && process.env.SMTP_FROM) {
      const token = crypto.randomBytes(32).toString('hex')
      await PasswordResetToken.create({ userId: user._id, hashedToken: hashToken(token), expiresAt: new Date(Date.now() + 30 * 60 * 1000) })
      try { await sendPasswordResetEmail({ to: user.email, token }) }
      catch (error) { await PasswordResetToken.deleteOne({ hashedToken: hashToken(token) }); throw error }
    }
    return res.json({ message: 'If the account exists and email is configured, a password reset link will arrive shortly.' })
  } catch (error) { next(error) }
})

router.post('/reset-password', authLimiter, async (req, res, next) => {
  const token = typeof req.body?.token === 'string' ? req.body.token : ''
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (!/^[a-f0-9]{64}$/.test(token) || password.length < 10 || password.length > 72) return res.status(400).json({ error: 'The reset link is invalid or the password does not meet requirements.' })
  try {
    const record = await PasswordResetToken.findOne({ hashedToken: hashToken(token), expiresAt: { $gt: new Date() }, usedAt: null })
    if (!record) return res.status(400).json({ error: 'The reset link is invalid or expired.' })
    const passwordHash = await bcrypt.hash(password, 12)
    await User.updateOne({ _id: record.userId }, { $set: { passwordHash, passwordChangedAt: new Date() } })
    await PasswordResetToken.updateOne({ _id: record._id, usedAt: null }, { $set: { usedAt: new Date() } })
    return res.json({ message: 'Password updated. Sign in with your new password.' })
  } catch (error) { next(error) }
})

router.get('/profile', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }))
router.put('/profile', requireAuth, async (req, res, next) => {
  const parsed = profileSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Check your name and phone number.' })
  try {
    const user = await User.findByIdAndUpdate(req.user._id, { $set: parsed.data }, { new: true, runValidators: true }).select('name email phone role')
    res.json({ user: publicUser(user) })
  } catch (error) { next(error) }
})

export default router
