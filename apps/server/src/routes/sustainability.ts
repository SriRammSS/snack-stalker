import { Router } from 'express'
import pool from '../db.js'

const router = Router()

/** ~21 kg CO2 absorbed per tree per year (mature tree) — for impact framing */
const KG_CO2_PER_TREE_YEAR = 21

// GET /api/v1/sustainability/leaderboard
// Returns students ranked by lowest carbon footprint (most sustainable choices)
router.get('/leaderboard', async (req, res) => {
  try {
    const { universityId, limit = '20' } = req.query
    const limitNum = Math.min(parseInt(String(limit), 10) || 20, 50)

    let whereClause = ''
    const params: any[] = [limitNum]

    if (universityId && typeof universityId === 'string') {
      whereClause = ' AND u.university_id = $2'
      params.push(universityId)
    }

    const result = await pool.query(
      `SELECT u.id, u.first_name, u.last_name, u.directory_id,
              COALESCE(SUM(s.carbon_kg_per_unit), 0) AS total_carbon_kg,
              COUNT(t.id) AS total_vends
       FROM users u
       LEFT JOIN transactions t ON t.user_id = u.id
       LEFT JOIN snacks s ON s.id = t.snack_id
       WHERE u.role = 'student' ${whereClause}
       GROUP BY u.id, u.first_name, u.last_name, u.directory_id
       HAVING COUNT(t.id) > 0
       ORDER BY total_carbon_kg ASC
       LIMIT $1`,
      params
    )

    res.json(result.rows.map((r, i) => ({
      rank: i + 1,
      studentId: r.directory_id ?? r.id,
      studentName: `${r.first_name} ${r.last_name}`,
      totalCarbonKg: parseFloat(r.total_carbon_kg),
      totalVends: parseInt(r.total_vends, 10),
      treesEquivalent: (parseFloat(r.total_carbon_kg) / KG_CO2_PER_TREE_YEAR).toFixed(2),
    })))
  } catch (err) {
    console.error('Sustainability leaderboard error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/v1/sustainability/all-universities
// Returns per-university stats + aggregate (for super_admin)
router.get('/all-universities', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.university_id,
              uni.name AS university_name,
              uni.short_name,
              COUNT(DISTINCT t.user_id) AS unique_students,
              COUNT(t.id) AS total_vends,
              COALESCE(SUM(s.carbon_kg_per_unit), 0) AS total_carbon_kg
       FROM transactions t
       JOIN users u ON u.id = t.user_id AND u.university_id IS NOT NULL
       JOIN snacks s ON s.id = t.snack_id
       LEFT JOIN universities uni ON uni.id = u.university_id
       GROUP BY u.university_id, uni.name, uni.short_name
       ORDER BY total_carbon_kg DESC`
    )

    const universities = result.rows.map((r) => {
      const totalCarbon = parseFloat(r.total_carbon_kg ?? 0)
      return {
        universityId: r.university_id,
        universityName: r.university_name ?? r.university_id,
        shortName: r.short_name ?? r.university_id,
        totalCarbonKg: totalCarbon,
        uniqueStudents: parseInt(r.unique_students ?? 0, 10),
        totalVends: parseInt(r.total_vends ?? 0, 10),
        treesEquivalent: (totalCarbon / KG_CO2_PER_TREE_YEAR).toFixed(2),
      }
    })

    const aggregate = universities.reduce(
      (acc, u) => ({
        totalCarbonKg: acc.totalCarbonKg + u.totalCarbonKg,
        totalVends: acc.totalVends + u.totalVends,
        uniqueStudents: acc.uniqueStudents + u.uniqueStudents,
      }),
      { totalCarbonKg: 0, totalVends: 0, uniqueStudents: 0 }
    )

    res.json({
      universities,
      aggregate: {
        totalCarbonKg: aggregate.totalCarbonKg,
        totalVends: aggregate.totalVends,
        uniqueStudents: aggregate.uniqueStudents,
        treesEquivalent: (aggregate.totalCarbonKg / KG_CO2_PER_TREE_YEAR).toFixed(2),
      },
    })
  } catch (err) {
    console.error('All universities stats error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/v1/sustainability/campus-stats
// Aggregate carbon stats for a university
router.get('/campus-stats', async (req, res) => {
  try {
    const { universityId } = req.query

    if (!universityId || typeof universityId !== 'string') {
      res.status(400).json({ error: 'universityId required' })
      return
    }

    const result = await pool.query(
      `SELECT
         COUNT(DISTINCT t.user_id) AS unique_students,
         COUNT(t.id) AS total_vends,
         COALESCE(SUM(s.carbon_kg_per_unit), 0) AS total_carbon_kg,
         COALESCE(AVG(s.carbon_kg_per_unit), 0) AS avg_carbon_per_vend
       FROM transactions t
       JOIN users u ON u.id = t.user_id AND u.university_id = $1
       JOIN snacks s ON s.id = t.snack_id`,
      [universityId]
    )

    const row = result.rows[0]
    const totalCarbon = parseFloat(row?.total_carbon_kg ?? 0)

    res.json({
      uniqueStudents: parseInt(row?.unique_students ?? 0, 10),
      totalVends: parseInt(row?.total_vends ?? 0, 10),
      totalCarbonKg: totalCarbon,
      avgCarbonPerVend: parseFloat(row?.avg_carbon_per_vend ?? 0),
      treesEquivalent: (totalCarbon / KG_CO2_PER_TREE_YEAR).toFixed(2),
      milesDrivenEquivalent: (totalCarbon * 2.5).toFixed(1), // ~2.5 miles per kg CO2 for avg car
    })
  } catch (err) {
    console.error('Campus stats error:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
