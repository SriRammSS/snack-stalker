import { Router } from 'express'
import pool from '../db.js'

const router = Router()

// GET /api/v1/universities  — list all universities (used by registration picker)
router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, name, short_name, mascot, mascot_emoji,
             primary_color, secondary_color, primary_dark, secondary_dark,
             campus_lat, campus_lng, campus_zoom
      FROM universities
      ORDER BY name
    `)

    res.json(result.rows.map((r) => ({
      id: r.id,
      name: r.name,
      shortName: r.short_name,
      mascot: r.mascot,
      mascotEmoji: r.mascot_emoji,
      primaryColor: r.primary_color,
      secondaryColor: r.secondary_color,
      primaryDark: r.primary_dark,
      secondaryDark: r.secondary_dark,
      campusLat: r.campus_lat,
      campusLng: r.campus_lng,
      campusZoom: r.campus_zoom,
    })))
  } catch (err) {
    console.error('Universities list error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/v1/universities/:id  — single university with full theme info
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, name, short_name, mascot, mascot_emoji,
             primary_color, secondary_color, primary_dark, secondary_dark,
             campus_lat, campus_lng, campus_zoom
      FROM universities
      WHERE id = $1
    `, [req.params.id])

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'University not found' })
      return
    }

    const r = result.rows[0]
    res.json({
      id: r.id,
      name: r.name,
      shortName: r.short_name,
      mascot: r.mascot,
      mascotEmoji: r.mascot_emoji,
      primaryColor: r.primary_color,
      secondaryColor: r.secondary_color,
      primaryDark: r.primary_dark,
      secondaryDark: r.secondary_dark,
      campusLat: r.campus_lat,
      campusLng: r.campus_lng,
      campusZoom: r.campus_zoom,
    })
  } catch (err) {
    console.error('University detail error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
