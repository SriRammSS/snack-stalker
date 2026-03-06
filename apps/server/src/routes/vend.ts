import { Router } from 'express'
import pool from '../db.js'

const router = Router()

// POST /api/v1/vend
// Body: { userId, slotId, buildingId, machineId }
// Atomically: decrement stock, insert transaction
router.post('/', async (req, res) => {
  const client = await pool.connect()
  try {
    const { userId, slotId } = req.body

    if (!userId || !slotId) {
      res.status(400).json({ error: 'Missing userId or slotId' })
      return
    }

    await client.query('BEGIN')

    // Lock the slot row and check stock
    const slotResult = await client.query(
      `SELECT vs.id, vs.slot_code, vs.stock, vs.price, vs.machine_id, vs.snack_id,
              s.name AS snack_name, s.emoji, s.category,
              COALESCE(s.carbon_kg_per_unit, 0.25) AS carbon_kg,
              vm.building_id, vm.machine_number,
              b.name AS building_name
       FROM vending_slots vs
       JOIN snacks s ON s.id = vs.snack_id
       JOIN vending_machines vm ON vm.id = vs.machine_id
       JOIN buildings b ON b.id = vm.building_id
       WHERE vs.id = $1
       FOR UPDATE OF vs`,
      [slotId]
    )

    if (slotResult.rows.length === 0) {
      await client.query('ROLLBACK')
      res.status(404).json({ error: 'Slot not found' })
      return
    }

    const slot = slotResult.rows[0]

    if (slot.stock <= 0) {
      await client.query('ROLLBACK')
      res.status(409).json({ error: 'Out of stock' })
      return
    }

    // Decrement stock in the slot
    await client.query(
      'UPDATE vending_slots SET stock = stock - 1 WHERE id = $1',
      [slotId]
    )

    // Increment total_dispensed counter on the snack
    await client.query(
      'UPDATE snacks SET total_dispensed = total_dispensed + 1 WHERE id = $1',
      [slot.snack_id]
    )

    // Insert transaction
    const txnResult = await client.query(
      `INSERT INTO transactions (user_id, slot_id, building_id, machine_id, snack_id, slot_code, snack_name, price)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, vended_at`,
      [userId, slotId, slot.building_id, slot.machine_id, slot.snack_id, slot.slot_code, slot.snack_name, slot.price]
    )

    await client.query('COMMIT')

    const txn = txnResult.rows[0]
    res.status(201).json({
      transactionId: txn.id,
      slotCode: slot.slot_code,
      snackName: slot.snack_name,
      snackEmoji: slot.emoji,
      category: slot.category,
      price: parseFloat(slot.price),
      carbonKg: parseFloat(slot.carbon_kg),
      buildingId: slot.building_id,
      buildingName: slot.building_name,
      machineNumber: slot.machine_number,
      newStock: slot.stock - 1,
      vendedAt: txn.vended_at,
    })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Vend error:', err)
    res.status(500).json({ error: 'Internal server error' })
  } finally {
    client.release()
  }
})

export default router
