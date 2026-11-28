import test from 'node:test'
import assert from 'node:assert/strict'
import { addMonths, contactSchema, loginSchema, planSchema, registrationSchema } from '../src/utils/validation.js'
import { createPaymentSignature, safeEqualHex } from '../src/utils/security.js'

test('registration accepts a valid member and normalizes email', () => {
  const parsed = registrationSchema.safeParse({ name: 'Alex Member', email: ' ALEX@example.com ', password: 'strong-password-1' })
  assert.equal(parsed.success, true)
  assert.equal(parsed.data.email, 'alex@example.com')
  assert.equal(parsed.data.phone, '')
})

test('registration rejects weak passwords and user-supplied roles', () => {
  assert.equal(registrationSchema.safeParse({ name: 'Alex Member', email: 'alex@example.com', password: 'short' }).success, false)
  assert.equal(registrationSchema.safeParse({ name: 'Alex Member', email: 'alex@example.com', password: 'strong-password-1', role: 'admin' }).success, false)
})

test('contact inquiry requires category and a meaningful message', () => {
  assert.equal(contactSchema.safeParse({ name: 'Alex Member', email: 'alex@example.com', phone: '9876543210', category: 'membership', message: 'Please send plan details.' }).success, true)
  assert.equal(contactSchema.safeParse({ name: 'A', email: 'bad', category: 'unknown', message: 'no' }).success, false)
})

test('contact inquiry requires a valid phone and accepts optional rating and plan', () => {
  const base = { name: 'Alex Member', email: 'alex@example.com', phone: '+91-9953805627' }
  const ok = contactSchema.safeParse({ ...base, rating: '4', membershipPlan: 'Pro' })
  assert.equal(ok.success, true)
  assert.equal(ok.data.rating, 4)
  assert.equal(ok.data.category, 'general')
  assert.equal(contactSchema.safeParse({ ...base, phone: '' }).success, false)
  assert.equal(contactSchema.safeParse({ ...base, phone: 'abc' }).success, false)
  assert.equal(contactSchema.safeParse({ ...base, rating: 6 }).success, false)
  assert.equal(contactSchema.safeParse({ ...base, membershipPlan: 'Gold' }).success, false)
  assert.equal(contactSchema.safeParse({ ...base, message: 'short' }).success, false)
})

test('default catalog matches the published FitZone prices', async () => {
  const { DEFAULT_PLANS } = await import('../src/services/plans.js')
  assert.deepEqual(DEFAULT_PLANS.map((plan) => [plan.name, plan.pricePaise]), [['Basic', 99900], ['Pro', 199900], ['Elite', 349900]])
  for (const plan of DEFAULT_PLANS) assert.equal(planSchema.safeParse(plan).success, true)
})

test('plans accept only supported durations and integer paise amounts', () => {
  const plan = { name: 'Half-Yearly', durationInMonths: 6, pricePaise: 123450, description: 'Six-month access', benefits: ['Full floor access'] }
  assert.equal(planSchema.safeParse(plan).success, true)
  assert.equal(planSchema.safeParse({ ...plan, durationInMonths: 5 }).success, false)
  assert.equal(planSchema.safeParse({ ...plan, pricePaise: 12.5 }).success, false)
})

test('membership dates clamp to the last valid day of shorter months', () => {
  const result = addMonths(new Date('2026-01-31T10:00:00.000Z'), 1)
  assert.equal(result.toISOString(), '2026-02-28T10:00:00.000Z')
})

test('payment signatures compare safely and reject tampering', () => {
  const signature = createPaymentSignature('order_123', 'pay_123', 'test-secret')
  assert.equal(safeEqualHex(signature, signature), true)
  assert.equal(safeEqualHex(signature, `${signature.slice(0, -1)}${signature.endsWith('0') ? '1' : '0'}`), false)
  assert.equal(safeEqualHex(signature, 'bad'), false)
})

test('login rejects malformed email addresses', () => {
  assert.equal(loginSchema.safeParse({ email: 'not-an-email', password: 'secret' }).success, false)
})
