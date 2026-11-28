import { z } from 'zod'

const email = z.string().trim().email().max(254).transform((value) => value.toLowerCase())
const password = z.string().min(10).max(72)

export const registrationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  password,
  phone: z.string().trim().max(24).optional().default(''),
}).strict()

export const loginSchema = z.object({ email, password: z.string().min(1).max(72) })
const phone = z.string().trim().regex(/^\+?[0-9][0-9\s-]{8,18}$/, 'Enter a valid phone number.').refine((value) => {
  const digits = value.replace(/\D/g, '').length
  return digits >= 10 && digits <= 13
}, 'Enter a valid phone number.')
export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  phone,
  category: z.enum(['membership', 'training', 'general', 'support']).optional().default('general'),
  message: z.string().trim().max(2000).optional().default('').refine((value) => value === '' || value.length >= 10, 'Message must be at least 10 characters.'),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  membershipPlan: z.enum(['', 'Basic', 'Pro', 'Elite']).optional().default(''),
  website: z.string().max(0).optional().default(''),
})
export const planSchema = z.object({
  name: z.enum(['Basic', 'Pro', 'Elite', 'Monthly', 'Half-Yearly', 'Yearly']),
  durationInMonths: z.union([z.literal(1), z.literal(6), z.literal(12)]),
  pricePaise: z.number().int().positive().max(100_000_000),
  description: z.string().trim().min(5).max(240),
  benefits: z.array(z.string().trim().min(1).max(120)).max(12).default([]),
  excludedBenefits: z.array(z.string().trim().min(1).max(120)).max(12).optional().default([]),
  badge: z.string().trim().max(30).optional().default(''),
  isActive: z.boolean().optional().default(true),
}).strict()
export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(24).optional().default(''),
}).strict()

export function addMonths(date, months) {
  const source = new Date(date)
  const day = source.getUTCDate()
  const target = new Date(Date.UTC(source.getUTCFullYear(), source.getUTCMonth() + months, 1))
  const finalDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate()
  target.setUTCDate(Math.min(day, finalDay))
  target.setUTCHours(source.getUTCHours(), source.getUTCMinutes(), source.getUTCSeconds(), source.getUTCMilliseconds())
  return target
}
