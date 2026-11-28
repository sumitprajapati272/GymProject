import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDatabase } from '../src/config/database.js'
import { User } from '../src/models/index.js'
import bcrypt from 'bcryptjs'

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
const password = process.env.ADMIN_PASSWORD

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || password.length < 12 || password.length > 72) {
  console.error('Set ADMIN_EMAIL and a private ADMIN_PASSWORD (12–72 characters) in the server environment, then rerun this script.')
  process.exit(1)
}
if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is required to provision an administrator.')
  process.exit(1)
}

try {
  const connected = await connectDatabase()
  if (!connected) process.exit(1)
  const passwordHash = await bcrypt.hash(password, 12)
  const user = await User.findOneAndUpdate(
    { email },
    { $set: { role: 'admin', passwordHash, isActive: true }, $setOnInsert: { name: email.split('@')[0], email } },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
  )
  console.info(`Administrator account provisioned for ${user.email}. Password was not logged.`)
} catch (error) {
  console.error('Administrator provisioning failed:', error?.message || 'unknown error')
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
