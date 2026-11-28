
import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import helmet from 'helmet'
import mongoose from 'mongoose'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

import authRoutes from './routes/auth.js'
import contactRoutes from './routes/contact.js'
import membershipRoutes from './routes/memberships.js'
import adminRoutes from './routes/admin.js'
import paymentRoutes, { handleRazorpayWebhook } from './routes/payments.js'
import { requireAuth } from './middleware/auth.js'

const app = express()

// Frontend production build path
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const clientDistPath = path.resolve(__dirname, '../../client/dist')

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

const isFitZoneV0Preview = (origin) => {
  try {
    const url = new URL(origin)
    return url.protocol === 'https:' &&
      /^fitzone-project-execution-fitzone-mern-[a-f0-9]{16}\.v0\.build$/.test(url.hostname)
  } catch {
    return false
  }
}

app.disable('x-powered-by')
app.set('trust proxy', 1)

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  strictTransportSecurity: {
    maxAge: 63072000,
    includeSubDomains: false
  }
}))

app.use((_req, res, next) => {
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  next()
})

app.use(cors({
  origin(origin, callback) {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      isFitZoneV0Preview(origin)
    ) {
      return callback(null, true)
    }

    return callback(new Error('Origin is not allowed by CORS.'))
  },
  credentials: true
}))

// Razorpay webhook must use raw body
app.post(
  '/api/payments/webhook',
  express.raw({ type: 'application/json', limit: '256kb' }),
  handleRazorpayWebhook
)

app.use(express.json({ limit: '32kb' }))
app.use(cookieParser())

// Health check
app.get('/api/health', (_req, res) => {
  const connected = mongoose.connection.readyState === 1

  res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'database-unavailable',
    database: connected ? 'connected' : 'disconnected'
  })
})

// Existing API routes
app.use('/api/auth', authRoutes)
app.use('/api/contact', contactRoutes)
app.use('/api/membership-plans', membershipRoutes)
app.use('/api/memberships', membershipRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/admin', adminRoutes)

app.get('/api/session-check', requireAuth, (req, res) => {
  res.json({
    ok: true,
    userId: String(req.user._id)
  })
})

// API 404 handler
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' })
})

// Existing error handler
app.use((error, _req, res, _next) => {
  if (error?.message === 'Origin is not allowed by CORS.') {
    return res.status(403).json({ error: 'This origin is not allowed.' })
  }

  if (error?.name === 'ValidationError') {
    return res.status(400).json({ error: 'Submitted data did not pass validation.' })
  }

  if (error?.name === 'CastError') {
    return res.status(400).json({ error: 'The requested record is invalid.' })
  }

  console.error('[FitZone API] Request failed:', error?.message || 'unknown error')

  res.status(500).json({
    error: 'The request could not be completed.'
  })
})

// Serve React frontend in production
if (process.env.NODE_ENV === 'production') {
  if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath))

    app.get(/.*/, (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return next()
      }

      res.sendFile(path.join(clientDistPath, 'index.html'))
    })

    console.info('[FitZone] React frontend build detected and enabled.')
  } else {
    console.error('[FitZone] Frontend build not found:', clientDistPath)
  }
}

export default app
