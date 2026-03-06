import { Router } from 'express'
import pool from '../db.js'

const router = Router()

// PATCH /api/v1/inventory/stock
// Body: { adminId, changes: [{ slotId, newStock }] }
// Batch update — only called when admin clicks Submit
router.patch('/stock', async (req, res) => {
  const client = await pool.connect()
  try {
    const { adminId, changes } = req.body

    if (!adminId || !Array.isArray(changes) || changes.length === 0) {
      res.status(400).json({ error: 'Missing adminId or changes array' })
      return
    }

    await client.query('BEGIN')

    const results = []

    for (const change of changes) {
      const { slotId, newStock } = change
      if (typeof slotId !== 'number' || typeof newStock !== 'number') continue

      // Get current stock
      const current = await client.query(
        'SELECT stock FROM vending_slots WHERE id = $1 FOR UPDATE',
        [slotId]
      )

      if (current.rows.length === 0) continue

      const previousStock = current.rows[0].stock
      if (previousStock === newStock) continue // no change

      // Update stock
      await client.query(
        'UPDATE vending_slots SET stock = $1 WHERE id = $2',
        [Math.max(0, newStock), slotId]
      )

      // Record restock event
      await client.query(
        `INSERT INTO restock_events (admin_id, slot_id, previous_stock, new_stock, qty_change)
         VALUES ($1, $2, $3, $4, $5)`,
        [adminId, slotId, previousStock, newStock, newStock - previousStock]
      )

      results.push({ slotId, previousStock, newStock })
    }

    await client.query('COMMIT')

    res.json({ updated: results.length, changes: results })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Inventory update error:', err)
    res.status(500).json({ error: 'Internal server error' })
  } finally {
    client.release()
  }
})

export default router
