import { Router } from 'express'
import pool from '../db.js'

const router = Router()

// GET /api/v1/transactions
// Query params: ?userId=...  (optional, to filter by student)
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query

    let query = `
      SELECT t.id, t.slot_code, t.snack_name, t.price, t.vended_at,
             t.building_id, t.machine_id, t.snack_id,
             b.name AS building_name, b.short_name AS building_short_name,
             vm.machine_number,
             s.emoji AS snack_emoji, s.category,
             COALESCE(s.carbon_kg_per_unit, 0.25) AS carbon_kg,
             u.first_name || ' ' || u.last_name AS student_name,
             u.directory_id AS student_id
      FROM transactions t
      JOIN buildings b ON b.id = t.building_id
      JOIN vending_machines vm ON vm.id = t.machine_id
      JOIN snacks s ON s.id = t.snack_id
      JOIN users u ON u.id = t.user_id
    `
    const params: any[] = []

    if (userId) {
      query += ' WHERE t.user_id = $1'
      params.push(userId)
    }

    query += ' ORDER BY t.vended_at DESC LIMIT 500'

    const result = await pool.query(query, params)

    res.json(result.rows.map((r) => ({
      id: r.id,
      slotCode: r.slot_code,
      snackName: r.snack_name,
      snackEmoji: r.snack_emoji,
      price: parseFloat(r.price),
      category: r.category,
      carbonKg: parseFloat(r.carbon_kg),
      buildingId: r.building_id,
      buildingName: r.building_name,
      machineNumber: r.machine_number,
      studentName: r.student_name,
      studentId: r.student_id,
      timestamp: r.vended_at,
    })))
  } catch (err) {
    console.error('Transactions error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
