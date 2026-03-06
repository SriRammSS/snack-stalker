import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pool from './db.js'

import authRoutes from './routes/auth.js'
import buildingsRoutes from './routes/buildings.js'
import machinesRoutes from './routes/machines.js'
import vendRoutes from './routes/vend.js'
import inventoryRoutes from './routes/inventory.js'
import transactionsRoutes from './routes/transactions.js'
import universitiesRoutes from './routes/universities.js'
import sustainabilityRoutes from './routes/sustainability.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/universities', universitiesRoutes)
app.use('/api/v1/buildings', buildingsRoutes)
app.use('/api/v1/machines', machinesRoutes)
app.use('/api/v1/vend', vendRoutes)
app.use('/api/v1/inventory', inventoryRoutes)
app.use('/api/v1/transactions', transactionsRoutes)
app.use('/api/v1/sustainability', sustainabilityRoutes)

// Health check
app.get('/api/v1/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 'ok', db: 'connected' })
  } catch {
    res.status(500).json({ status: 'error', db: 'disconnected' })
  }
})

app.listen(PORT, () => {
  console.log(`[server] running on http://localhost:${PORT}`)
})
