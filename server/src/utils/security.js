import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'

export const SESSION_COOKIE = 'fitzone_session'

export function signSession(user) {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters.')
  return jwt.sign({ sub: String(user._id), role: user.role }, secret, { expiresIn: '7d', issuer: 'fitzone-api', audience: 'fitzone-client' })
}

export function verifySession(token) {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET is not configured.')
  return jwt.verify(token, secret, { issuer: 'fitzone-api', audience: 'fitzone-client' })
}

export function createPaymentSignature(orderId, paymentId, secret) {
  return crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex')
}

export function safeEqualHex(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string' || left.length !== right.length || !/^[a-f0-9]+$/i.test(left) || !/^[a-f0-9]+$/i.test(right) || left.length % 2 !== 0) return false
  return crypto.timingSafeEqual(Buffer.from(left, 'hex'), Buffer.from(right, 'hex'))
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}
