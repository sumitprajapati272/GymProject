import 'dotenv/config'
import mongoose from 'mongoose'
import { ensureDefaultPlans } from '../src/services/plans.js'

const force = process.argv.includes('--force')
if (!process.env.MONGODB_URI) { console.error('MONGODB_URI is not configured.'); process.exit(1) }
await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
const changed = await ensureDefaultPlans({ force })
console.info(changed.length ? `Plans ${force ? 'reset' : 'created'}: ${changed.join(', ')}` : 'Basic, Pro and Elite already exist. Use --force to reset them to the default prices.')
await mongoose.disconnect()
