import mongoose from 'mongoose'

const { Schema } = mongoose

const userSchema = new Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254, unique: true },
  passwordHash: { type: String, required: true, select: false },
  passwordChangedAt: Date,
  phone: { type: String, trim: true, maxlength: 24, default: '' },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true })

const planSchema = new Schema({
  name: { type: String, enum: ['Basic', 'Pro', 'Elite', 'Monthly', 'Half-Yearly', 'Yearly'], required: true, unique: true },
  durationInMonths: { type: Number, enum: [1, 6, 12], required: true },
  pricePaise: { type: Number, required: true, min: 1 },
  description: { type: String, required: true, trim: true, maxlength: 240 },
  benefits: { type: [String], default: [] },
  excludedBenefits: { type: [String], default: [] },
  badge: { type: String, trim: true, maxlength: 30, default: '' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true })

const membershipSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  planId: { type: Schema.Types.ObjectId, ref: 'MembershipPlan', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true, index: true },
  status: { type: String, enum: ['pending', 'active', 'expired', 'cancelled'], default: 'pending', index: true },
  paymentId: { type: Schema.Types.ObjectId, ref: 'Payment', unique: true, sparse: true },
  qrToken: { type: String, unique: true, sparse: true, select: false },
}, { timestamps: true })

const paymentSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  membershipId: { type: Schema.Types.ObjectId, ref: 'Membership' },
  planId: { type: Schema.Types.ObjectId, ref: 'MembershipPlan', required: true },
  razorpayOrderId: { type: String, required: true, unique: true },
  razorpayPaymentId: { type: String, unique: true, sparse: true },
  amountPaise: { type: Number, required: true, min: 1 },
  currency: { type: String, enum: ['INR'], default: 'INR' },
  status: { type: String, enum: ['created', 'pending', 'successful', 'failed', 'cancelled', 'refunded'], default: 'created', index: true },
  paymentMethod: { type: String, default: '' },
  verifiedAt: Date,
}, { timestamps: true })

const inquirySchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  phone: { type: String, trim: true, maxlength: 24, default: '' },
  category: { type: String, enum: ['membership', 'training', 'general', 'support'], required: true },
  message: { type: String, trim: true, maxlength: 2000, default: '' },
  rating: { type: Number, min: 1, max: 5 },
  membershipPlan: { type: String, trim: true, maxlength: 40, default: '' },
  status: { type: String, enum: ['new', 'in-progress', 'resolved'], default: 'new', index: true },
}, { timestamps: true })

const resetTokenSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  hashedToken: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
  usedAt: Date,
}, { timestamps: true })

const webhookEventSchema = new Schema({
  eventId: { type: String, required: true, unique: true },
  receivedAt: { type: Date, default: Date.now },
}, { timestamps: false })

export const User = mongoose.models.User || mongoose.model('User', userSchema)
export const MembershipPlan = mongoose.models.MembershipPlan || mongoose.model('MembershipPlan', planSchema)
export const Membership = mongoose.models.Membership || mongoose.model('Membership', membershipSchema)
export const Payment = mongoose.models.Payment || mongoose.model('Payment', paymentSchema)
export const ContactInquiry = mongoose.models.ContactInquiry || mongoose.model('ContactInquiry', inquirySchema)
export const PasswordResetToken = mongoose.models.PasswordResetToken || mongoose.model('PasswordResetToken', resetTokenSchema)
export const WebhookEvent = mongoose.models.WebhookEvent || mongoose.model('WebhookEvent', webhookEventSchema)
