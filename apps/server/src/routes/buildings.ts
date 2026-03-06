import { Router } from 'express'
import pool from '../db.js'

const router = Router()

// GET /api/v1/buildings?universityId=xxx
router.get('/', async (req, res) => {
  try {
    const { universityId } = req.query

    let query = `
      SELECT b.id, b.name, b.short_name, b.geo_polygon, b.latitude, b.longitude,
             b.university_id,
             count(vm.id)::int AS vending_machines
      FROM buildings b
      LEFT JOIN vending_machines vm ON vm.building_id = b.id AND vm.is_active = true
    `
    const params: string[] = []

    if (universityId && typeof universityId === 'string') {
      query += ` WHERE b.university_id = $1`
      params.push(universityId)
    }

    query += ` GROUP BY b.id ORDER BY b.short_name`

    const result = await pool.query(query, params)

    res.json(result.rows.map((r) => ({
      id: r.id,
      name: r.name,
      shortName: r.short_name,
      vendingMachines: r.vending_machines,
      geoPolygon: r.geo_polygon,
      latitude: r.latitude,
      longitude: r.longitude,
      universityId: r.university_id,
    })))
  } catch (err) {
    console.error('Buildings error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/v1/buildings/:id/machines
router.get('/:id/machines', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, machine_number, floor_location, is_active
       FROM vending_machines
       WHERE building_id = $1 AND is_active = true
       ORDER BY machine_number`,
      [req.params.id]
    )

    res.json(result.rows.map((r) => ({
      id: r.id,
      machineNumber: r.machine_number,
      floorLocation: r.floor_location,
      isActive: r.is_active,
    })))
  } catch (err) {
    console.error('Machines error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
