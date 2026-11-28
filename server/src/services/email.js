import nodemailer from 'nodemailer'

export function emailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && process.env.SMTP_PASSWORD && process.env.SMTP_FROM)
}

export async function sendPasswordResetEmail({ to, token }) {
  if (!emailConfigured()) return false
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
  })
  const appUrl = process.env.APP_URL || 'http://localhost:5173'
  const resetUrl = new URL('/reset-password', appUrl)
  resetUrl.searchParams.set('token', token)
  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject: 'Reset your FitZone password',
    text: `Use this one-time link to reset your FitZone password: ${resetUrl.toString()}\nIf you did not request this, you can ignore this email.`,
  })
  return true
}
