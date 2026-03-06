import { Router } from 'express'
import bcrypt from 'bcryptjs'
import pool from '../db.js'

const router = Router()

// POST /api/v1/auth/register  — student sign-up
router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, directoryId, dob, major, year, phone, universityId } = req.body

    if (!email || !password || !firstName || !lastName || !universityId) {
      res.status(400).json({ error: 'Missing required fields (including universityId)' })
      return
    }

    const hash = await bcrypt.hash(password, 12)

    const result = await pool.query(
      `INSERT INTO users (role, email, password_hash, first_name, last_name, directory_id, dob, major, year, phone, university_id)
       VALUES ('student', $1, $2, $3, $4, $5, $6, $7, $8::academic_year, $9, $10)
       RETURNING id, role, email, first_name, last_name, directory_id, dob, major, year, phone, university_id`,
      [email, hash, firstName, lastName, directoryId || null, dob || null, major || null, year || null, phone || null, universityId]
    )

    const u = result.rows[0]

    // Fetch the university details
    const uniResult = await pool.query(
      `SELECT id, name, short_name, mascot, mascot_emoji,
              primary_color, secondary_color, primary_dark, secondary_dark,
              campus_lat, campus_lng, campus_zoom
       FROM universities WHERE id = $1`,
      [u.university_id]
    )
    const uni = uniResult.rows[0]

    res.status(201).json({
      id: u.id,
      role: u.role,
      email: u.email,
      name: `${u.first_name} ${u.last_name}`,
      firstName: u.first_name,
      lastName: u.last_name,
      directoryId: u.directory_id,
      dob: u.dob,
      major: u.major,
      year: u.year,
      phone: u.phone,
      university: uni ? {
        id: uni.id,
        name: uni.name,
        shortName: uni.short_name,
        mascot: uni.mascot,
        mascotEmoji: uni.mascot_emoji,
        primaryColor: uni.primary_color,
        secondaryColor: uni.secondary_color,
        primaryDark: uni.primary_dark,
        secondaryDark: uni.secondary_dark,
        campusLat: uni.campus_lat,
        campusLng: uni.campus_lng,
        campusZoom: uni.campus_zoom,
      } : null,
    })
  } catch (err: any) {
    if (err.code === '23505') {
      res.status(409).json({ error: 'Email or Directory ID already exists' })
      return
    }
    console.error('Register error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// POST /api/v1/auth/login  — admin login (or student login in future)
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      res.status(400).json({ error: 'Missing credentials' })
      return
    }

    // Look up by email or directory_id, JOIN university
    const result = await pool.query(
      `SELECT u.id, u.role, u.email, u.password_hash, u.first_name, u.last_name,
              u.directory_id, u.dob, u.major, u.year, u.phone, u.university_id,
              uni.name AS uni_name, uni.short_name AS uni_short_name,
              uni.mascot, uni.mascot_emoji,
              uni.primary_color, uni.secondary_color,
              uni.primary_dark, uni.secondary_dark,
              uni.campus_lat, uni.campus_lng, uni.campus_zoom
       FROM users u
       LEFT JOIN universities uni ON uni.id = u.university_id
       WHERE u.email = $1 OR u.directory_id = $1`,
      [username]
    )

    if (result.rows.length === 0) {
      res.status(401).json({ error: 'Invalid credentials' })
      return
    }

    const u = result.rows[0]
    const valid = await bcrypt.compare(password, u.password_hash)
    if (!valid) {
      res.status(401).json({ error: 'Invalid credentials' })
      return
    }

    res.json({
      id: u.id,
      role: u.role,
      email: u.email,
      name: `${u.first_name} ${u.last_name}`,
      firstName: u.first_name,
      lastName: u.last_name,
      directoryId: u.directory_id,
      dob: u.dob,
      major: u.major,
      year: u.year,
      phone: u.phone,
      university: u.university_id ? {
        id: u.university_id,
        name: u.uni_name,
        shortName: u.uni_short_name,
        mascot: u.mascot,
        mascotEmoji: u.mascot_emoji,
        primaryColor: u.primary_color,
        secondaryColor: u.secondary_color,
        primaryDark: u.primary_dark,
        secondaryDark: u.secondary_dark,
        campusLat: u.campus_lat,
        campusLng: u.campus_lng,
        campusZoom: u.campus_zoom,
      } : null,
    })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
