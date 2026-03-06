import { Router } from 'express'
import pool from '../db.js'

const router = Router()

// ── Slot layout: 25 slots (A1–E5), one per snack ──
const SLOT_LAYOUT = [
  { slotCode: 'A1', snackId: 1 }, { slotCode: 'A2', snackId: 2 },
  { slotCode: 'A3', snackId: 3 }, { slotCode: 'A4', snackId: 4 },
  { slotCode: 'A5', snackId: 5 }, { slotCode: 'B1', snackId: 6 },
  { slotCode: 'B2', snackId: 7 }, { slotCode: 'B3', snackId: 8 },
  { slotCode: 'B4', snackId: 9 }, { slotCode: 'B5', snackId: 10 },
  { slotCode: 'C1', snackId: 11 }, { slotCode: 'C2', snackId: 12 },
  { slotCode: 'C3', snackId: 13 }, { slotCode: 'C4', snackId: 14 },
  { slotCode: 'C5', snackId: 15 }, { slotCode: 'D1', snackId: 16 },
  { slotCode: 'D2', snackId: 17 }, { slotCode: 'D3', snackId: 18 },
  { slotCode: 'D4', snackId: 19 }, { slotCode: 'D5', snackId: 20 },
  { slotCode: 'E1', snackId: 21 }, { slotCode: 'E2', snackId: 22 },
  { slotCode: 'E3', snackId: 23 }, { slotCode: 'E4', snackId: 24 },
  { slotCode: 'E5', snackId: 25 },
]

// POST /api/v1/machines
// Body: { buildingId, machines: [{ floorLocation? }] }
// Creates one or more machines in a building, each auto-populated with 25 default snack slots.
// All inserts happen in a single transaction — all succeed or all roll back.
router.post('/', async (req, res) => {
  const client = await pool.connect()
  try {
    const { buildingId, machines } = req.body

    if (!buildingId || typeof buildingId !== 'string') {
      res.status(400).json({ error: 'buildingId is required' })
      return
    }

    if (!Array.isArray(machines) || machines.length === 0 || machines.length > 20) {
      res.status(400).json({ error: 'machines must be an array of 1–20 entries' })
      return
    }

    await client.query('BEGIN')

    // Verify the building exists
    const buildingCheck = await client.query(
      'SELECT id, name, short_name FROM buildings WHERE id = $1',
      [buildingId]
    )
    if (buildingCheck.rows.length === 0) {
      await client.query('ROLLBACK')
      res.status(404).json({ error: 'Building not found' })
      return
    }
    const buildingName = buildingCheck.rows[0].name

    // Determine the next machine_number for this building
    const maxNumResult = await client.query(
      'SELECT COALESCE(MAX(machine_number), 0) AS max_num FROM vending_machines WHERE building_id = $1',
      [buildingId]
    )
    let nextNum = maxNumResult.rows[0].max_num + 1

    // Fetch all active snacks to get their default prices (once, shared across all machines)
    const snacksResult = await client.query(
      'SELECT id, default_price FROM snacks WHERE is_active = true ORDER BY id'
    )
    const snackPriceMap = new Map<number, number>(
      snacksResult.rows.map((s: { id: number; default_price: string }) => [s.id, parseFloat(s.default_price)])
    )

    const created = []

    for (const entry of machines) {
      const floorLocation = (typeof entry.floorLocation === 'string' && entry.floorLocation.trim())
        ? entry.floorLocation.trim()
        : null

      // Insert the vending machine
      const machineResult = await client.query(
        `INSERT INTO vending_machines (building_id, machine_number, floor_location)
         VALUES ($1, $2, $3)
         RETURNING id, machine_number, floor_location, is_active`,
        [buildingId, nextNum, floorLocation]
      )
      const machine = machineResult.rows[0]

      // Insert 25 default slots, fully stocked
      for (const slot of SLOT_LAYOUT) {
        const price = snackPriceMap.get(slot.snackId)
        if (price === undefined) continue

        await client.query(
          `INSERT INTO vending_slots (machine_id, slot_code, snack_id, price, stock, max_stock)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [machine.id, slot.slotCode, slot.snackId, price, 25, 25]
        )
      }

      created.push({
        id: machine.id,
        machineNumber: machine.machine_number,
        floorLocation: machine.floor_location,
        isActive: machine.is_active,
        slotsCreated: SLOT_LAYOUT.length,
      })

      nextNum++
    }

    await client.query('COMMIT')

    res.status(201).json({
      buildingId,
      buildingName,
      machinesCreated: created.length,
      machines: created,
    })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Create machines error:', err)
    res.status(500).json({ error: 'Internal server error' })
  } finally {
    client.release()
  }
})

// GET /api/v1/machines/:machineId/slots
router.get('/:machineId/slots', async (req, res) => {
  try {
    const machineId = parseInt(req.params.machineId, 10)
    if (isNaN(machineId)) {
      res.status(400).json({ error: 'Invalid machine ID' })
      return
    }

    const result = await pool.query(
      `SELECT vs.id AS slot_id, vs.slot_code, vs.price, vs.stock, vs.max_stock,
              s.id AS snack_id, s.name, s.category, s.emoji, s.color, s.image_url,
              COALESCE(s.carbon_kg_per_unit, 0.25) AS carbon_kg
       FROM vending_slots vs
       JOIN snacks s ON s.id = vs.snack_id
       WHERE vs.machine_id = $1
       ORDER BY vs.slot_code`,
      [machineId]
    )

    res.json(result.rows.map((r) => ({
      slotId: r.slot_id,
      slotCode: r.slot_code,
      price: parseFloat(r.price),
      stock: r.stock,
      maxStock: r.max_stock,
      snackId: r.snack_id,
      name: r.name,
      category: r.category,
      emoji: r.emoji,
      color: r.color,
      imageUrl: r.image_url,
      carbonKg: parseFloat(r.carbon_kg),
    })))
  } catch (err) {
    console.error('Slots error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
