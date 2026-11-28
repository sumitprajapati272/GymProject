import mongoose from 'mongoose'

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    console.warn('[FitZone API] MONGODB_URI is not configured; database routes will return 503.')
    return false
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 })
    console.info('[FitZone API] MongoDB connected.')
    return true
  } catch {
    console.error('[FitZone API] MongoDB connection failed; check Atlas availability and network access.')
    return false
  }
}
