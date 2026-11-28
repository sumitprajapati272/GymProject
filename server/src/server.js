import 'dotenv/config'
import app from './app.js'
import { connectDatabase } from './config/database.js'
import { ensureDefaultPlans } from './services/plans.js'

const port = Number(process.env.PORT) || 4000
const connected = await connectDatabase()
if (connected) {
  try {
    const created = await ensureDefaultPlans()
    if (created.length) console.info(`[FitZone API] Created membership plans: ${created.join(', ')}.`)
  } catch (error) { console.error('[FitZone API] Could not verify membership plans:', error?.message || 'unknown error') }
}
app.listen(port, '0.0.0.0', () => console.info(`[FitZone API] Listening on port ${port}.`))
