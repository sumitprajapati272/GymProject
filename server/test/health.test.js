import test from 'node:test'
import assert from 'node:assert/strict'
import app from '../src/app.js'
import mongoose from 'mongoose'

test('health endpoint reports unavailable when MongoDB is disconnected', async () => {
  const server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/health`)
    const body = await response.json()
    assert.equal(mongoose.connection.readyState === 1, false)
    assert.equal(response.status, 503)
    assert.deepEqual(body, { status: 'database-unavailable', database: 'disconnected' })
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  }
})
