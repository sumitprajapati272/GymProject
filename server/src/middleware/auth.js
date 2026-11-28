import { User } from '../models/index.js'
import { SESSION_COOKIE, verifySession } from '../utils/security.js'

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[SESSION_COOKIE]
    if (!token) return res.status(401).json({ error: 'Sign in to continue.' })
    const claims = verifySession(token)
    const user = await User.findById(claims.sub).select('name email phone role isActive passwordChangedAt')
    if (!user || !user.isActive) return res.status(401).json({ error: 'Your session is no longer active.' })
    if (user.passwordChangedAt && claims.iat * 1000 < user.passwordChangedAt.getTime()) return res.status(401).json({ error: 'Your password changed. Sign in again.' })
    req.user = user
    next()
  } catch {
    res.clearCookie(SESSION_COOKIE, { httpOnly: true, sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', secure: process.env.NODE_ENV === 'production', path: '/' })
    return res.status(401).json({ error: 'Your session has expired. Sign in again.' })
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Administrator access is required.' })
  next()
}
