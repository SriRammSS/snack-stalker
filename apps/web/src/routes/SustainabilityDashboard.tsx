import { useState } from 'react'
import { useAppSelector } from '@/store'
import { useUniversity } from '@/context/UniversityContext'
import {
  useGetTransactionsQuery,
  useGetSustainabilityLeaderboardQuery,
  useGetCampusSustainabilityStatsQuery,
  useGetAllUniversitiesSustainabilityStatsQuery,
  useGetUniversitiesQuery,
} from '@/store/api/apiSlice'
import type { TransactionData } from '@/store/api/apiSlice'

/** ~21 kg CO2 absorbed per tree per year */
const KG_CO2_PER_TREE = 21

const SODA_NAMES = ['Coca-Cola', 'Sprite', 'Dr Pepper', 'Gatorade Blue']

/** Analyze vending pattern and return 1–3 personalized suggestion strings */
function getPersonalizedSuggestions(events: TransactionData[]): string[] {
  if (events.length === 0) {
    return ['When you grab a snack, choose water, trail mix, or fruit snacks for the lowest impact.']
  }

  const categoryCounts: Record<string, number> = { chips: 0, candy: 0, drinks: 0, healthy: 0, sweet: 0 }
  let totalCarbon = 0
  let sodaCount = 0

  for (const e of events) {
    const cat = e.category as keyof typeof categoryCounts
    if (cat in categoryCounts) categoryCounts[cat]++
    totalCarbon += e.carbonKg ?? 0.25
    if (SODA_NAMES.includes(e.snackName)) sodaCount++
  }

  const avgCarbonPerVend = totalCarbon / events.length
  const topCategory = (Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '') as string
  const suggestions: string[] = []

  if (sodaCount > 0) {
    suggestions.push('Soda and sports drinks add up. Try Dasani Water — saves ~0.24 kg CO₂ per drink.')
  }
  if (topCategory === 'chips') {
    suggestions.push('You buy a lot of chips (high carbon). Try Trail Mix or Dasani Water for similar satisfaction with ~70% less impact.')
  }
  if (topCategory === 'candy') {
    suggestions.push('Candy has high packaging. Swap for Fruit Snacks or Nature Valley — same sweetness, lower footprint.')
  }
  if (avgCarbonPerVend > 0.25 && !suggestions.some((s) => s.includes('above typical'))) {
    suggestions.push('Your average is above typical. Focus on water and healthy snacks (0.08–0.15 kg each) to cut your footprint.')
  }
  if (topCategory === 'healthy' && avgCarbonPerVend <= 0.15) {
    suggestions.push("Great choices! You're already in the low-carbon zone. Keep it up.")
  }
  if (suggestions.length === 0) {
    suggestions.push('Look for the 🌱 Low Carbon badge on water and healthy snacks to reduce your footprint.')
  }

  return suggestions.slice(0, 3)
}

export default function SustainabilityDashboard() {
  const user = useAppSelector((s) => s.auth.user)
  const uni = useUniversity()
  const isStudent = user?.role === 'student'
  const isAdmin = user?.role === 'admin'
  const isSuperAdmin = user?.role === 'super_admin'

  // For super_admin: selected university (empty = "All")
  const [selectedUniId, setSelectedUniId] = useState<string>('')

  // Student: personal transactions
  const { data: myEvents = [], isLoading } = useGetTransactionsQuery(
    user ? { userId: user.id } : undefined,
    { skip: !user || !isStudent }
  )

  // Determine which university to use for leaderboard/campus-stats
  const leaderboardUniId = isStudent
    ? uni.id
    : isAdmin
      ? user?.university?.id ?? ''
      : isSuperAdmin
        ? selectedUniId || undefined
        : undefined

  const { data: leaderboard = [], isLoading: leaderboardLoading } =
    useGetSustainabilityLeaderboardQuery(
      leaderboardUniId ? { universityId: leaderboardUniId, limit: 10 } : undefined,
      { skip: !leaderboardUniId || isStudent }
    )

  const { data: campusStats, isLoading: statsLoading } =
    useGetCampusSustainabilityStatsQuery(leaderboardUniId ?? '', {
      skip: !leaderboardUniId || (isSuperAdmin && !selectedUniId),
    })

  const { data: allUniversitiesStats, isLoading: allStatsLoading } =
    useGetAllUniversitiesSustainabilityStatsQuery(undefined, { skip: !isSuperAdmin })

  const { data: universities = [] } = useGetUniversitiesQuery(undefined, { skip: !isSuperAdmin })

  const myCarbonKg = myEvents.reduce((sum, e) => sum + (e.carbonKg ?? 0.25), 0)
  const myTreesEquivalent = (myCarbonKg / KG_CO2_PER_TREE).toFixed(2)
  const myMilesEquivalent = (myCarbonKg * 2.5).toFixed(1)
  const myAvgCarbonPerVend = myEvents.length > 0 ? myCarbonKg / myEvents.length : 0

  const displayUniName = isSuperAdmin
    ? selectedUniId
      ? universities.find((u) => u.id === selectedUniId)?.shortName ?? selectedUniId
      : 'All Campuses'
    : uni.shortName

  return (
    <div className="space-y-6">
      {/* Hero banner */}
      <div className="rounded-xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700 p-6 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <span className="text-4xl">🌍</span>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">
              {isSuperAdmin ? 'Sustainability Analytics — All Campuses' : 'Carbon-Aware Snack Stalker'}
            </h1>
            <p className="mt-1 text-white/90 text-sm">
              {isSuperAdmin
                ? 'View carbon footprint across all universities.'
                : `Every choice counts. Track your snack carbon footprint and help ${displayUniName} go greener.`}
            </p>
          </div>
        </div>
        {isSuperAdmin && (
          <div className="mt-4">
            <label htmlFor="uni-picker" className="block text-xs font-medium text-white/80 mb-1">
              University
            </label>
            <select
              id="uni-picker"
              value={selectedUniId}
              onChange={(e) => setSelectedUniId(e.target.value)}
              className="w-full rounded-lg border-0 bg-white/20 text-white px-3 py-2 text-sm focus:ring-2 focus:ring-white/50"
            >
              <option value="">All Universities</option>
              {universities.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.shortName} — {u.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Super admin: All Universities aggregate */}
      {isSuperAdmin && allUniversitiesStats && !allStatsLoading && (
        <div className="rounded-xl border border-umd-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-umd-gray-900 dark:text-slate-100 mb-4">
            All Universities — Aggregate
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-lg bg-umd-gray-50 dark:bg-slate-700/50 p-3">
              <p className="text-xs text-umd-gray-500 dark:text-slate-400">Total Carbon</p>
              <p className="text-lg font-bold text-umd-gray-900 dark:text-slate-100">
                {allUniversitiesStats.aggregate.totalCarbonKg.toFixed(1)} kg CO₂e
              </p>
            </div>
            <div className="rounded-lg bg-umd-gray-50 dark:bg-slate-700/50 p-3">
              <p className="text-xs text-umd-gray-500 dark:text-slate-400">Trees Equivalent</p>
              <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                {allUniversitiesStats.aggregate.treesEquivalent} trees
              </p>
            </div>
            <div className="rounded-lg bg-umd-gray-50 dark:bg-slate-700/50 p-3">
              <p className="text-xs text-umd-gray-500 dark:text-slate-400">Total Vends</p>
              <p className="text-lg font-bold text-umd-gray-900 dark:text-slate-100">
                {allUniversitiesStats.aggregate.totalVends}
              </p>
            </div>
            <div className="rounded-lg bg-umd-gray-50 dark:bg-slate-700/50 p-3">
              <p className="text-xs text-umd-gray-500 dark:text-slate-400">Students Active</p>
              <p className="text-lg font-bold text-umd-gray-900 dark:text-slate-100">
                {allUniversitiesStats.aggregate.uniqueStudents}
              </p>
            </div>
          </div>
          {allUniversitiesStats.universities.length > 0 && (
            <div className="mt-4">
              <h3 className="text-xs font-medium text-umd-gray-500 dark:text-slate-400 mb-2">Per University</h3>
              <div className="space-y-2">
                {allUniversitiesStats.universities.map((u) => (
                  <div
                    key={u.universityId}
                    className="flex items-center justify-between rounded-lg bg-umd-gray-50 dark:bg-slate-700/50 px-3 py-2"
                  >
                    <span className="text-sm font-medium text-umd-gray-900 dark:text-slate-100">
                      {u.shortName}
                    </span>
                    <span className="text-sm text-umd-gray-600 dark:text-slate-300">
                      {u.totalCarbonKg.toFixed(1)} kg CO₂e &bull; {u.uniqueStudents} students
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Student only: Your impact */}
      {isStudent && (
        <div className="rounded-xl border border-umd-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-umd-gray-200 dark:border-slate-600 bg-emerald-500/10 dark:bg-emerald-500/5">
            <h2 className="text-sm font-semibold text-umd-gray-900 dark:text-slate-100">
              Your Sustainability Impact
            </h2>
          </div>
          <div className="p-5">
            {isLoading ? (
              <p className="text-sm text-umd-gray-500">Loading...</p>
            ) : myEvents.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-4xl mb-2">🌱</p>
                <p className="text-sm font-medium text-umd-gray-600 dark:text-slate-400">
                  No snacks vended yet. Make your first purchase to start tracking your impact!
                </p>
                <p className="text-xs text-umd-gray-500 dark:text-slate-500 mt-1">
                  Choose water, trail mix, or fruit snacks for the lowest carbon footprint.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <ImpactCard
                  label="Your Carbon Footprint"
                  value={`${myCarbonKg.toFixed(2)} kg`}
                  sub="CO₂e from snacks"
                  icon="🌍"
                />
                <ImpactCard
                  label="Trees Equivalent"
                  value={myTreesEquivalent}
                  sub="trees needed to absorb (1 year)"
                  icon="🌳"
                />
                <ImpactCard
                  label="Miles Driven"
                  value={myMilesEquivalent}
                  sub="car miles equivalent"
                  icon="🚗"
                />
                <ImpactCard
                  label="Avg per Vend"
                  value={myEvents.length > 0 ? `${myAvgCarbonPerVend.toFixed(2)} kg` : '—'}
                  sub="CO₂e per snack"
                  icon="📊"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Admin & Super admin (when university selected): Campus stats */}
      {(isAdmin || (isSuperAdmin && selectedUniId)) && campusStats && !statsLoading && (
        <div className="rounded-xl border border-umd-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-umd-gray-900 dark:text-slate-100 mb-4">
            {displayUniName} Campus Totals
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="rounded-lg bg-umd-gray-50 dark:bg-slate-700/50 p-3">
              <p className="text-xs text-umd-gray-500 dark:text-slate-400">Total Carbon</p>
              <p className="text-lg font-bold text-umd-gray-900 dark:text-slate-100">
                {campusStats.totalCarbonKg.toFixed(1)} kg CO₂e
              </p>
            </div>
            <div className="rounded-lg bg-umd-gray-50 dark:bg-slate-700/50 p-3">
              <p className="text-xs text-umd-gray-500 dark:text-slate-400">Trees Equivalent</p>
              <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                {campusStats.treesEquivalent} trees
              </p>
            </div>
            <div className="rounded-lg bg-umd-gray-50 dark:bg-slate-700/50 p-3">
              <p className="text-xs text-umd-gray-500 dark:text-slate-400">Students Active</p>
              <p className="text-lg font-bold text-umd-gray-900 dark:text-slate-100">
                {campusStats.uniqueStudents}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard — admin and super_admin only (students see only their own data) */}
      {!isStudent && (
      <div className="rounded-xl border border-umd-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-umd-gray-200 dark:border-slate-600 bg-umd-gray-50 dark:bg-slate-700/50">
          <h2 className="text-sm font-semibold text-umd-gray-900 dark:text-slate-100">
            🌱 Most Sustainable Students
          </h2>
          <p className="text-xs text-umd-gray-500 dark:text-slate-400 mt-0.5">
            {isSuperAdmin && !selectedUniId
              ? 'Select a university to view its leaderboard.'
              : `Ranked by lowest total carbon footprint${isSuperAdmin ? ` — ${displayUniName}` : ' — choose wisely to climb the ranks!'}`}
          </p>
        </div>
        <div className="divide-y divide-umd-gray-100 dark:divide-slate-600">
          {isSuperAdmin && !selectedUniId ? (
            <div className="p-8 text-center text-sm text-umd-gray-500">
              Select a university above to view its sustainability leaderboard.
            </div>
          ) : leaderboardLoading ? (
            <div className="p-8 text-center text-sm text-umd-gray-500">Loading leaderboard...</div>
          ) : leaderboard.length === 0 ? (
            <div className="p-8 text-center text-sm text-umd-gray-500">
              No data yet. Be the first to make sustainable choices!
            </div>
          ) : (
            leaderboard.map((entry) => (
              <div
                key={`${entry.studentId}-${entry.rank}`}
                className={`flex items-center gap-4 px-5 py-3 ${
                  isStudent && (entry.studentId === user?.directoryId || entry.studentName === user?.name)
                    ? 'bg-emerald-500/10 dark:bg-emerald-500/10'
                    : 'hover:bg-umd-gray-50/50 dark:hover:bg-slate-700/50'
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    entry.rank === 1
                      ? 'bg-amber-400 text-amber-900'
                      : entry.rank === 2
                        ? 'bg-slate-300 text-slate-700'
                        : entry.rank === 3
                          ? 'bg-amber-700 text-amber-100'
                          : 'bg-umd-gray-200 dark:bg-slate-600 text-umd-gray-700 dark:text-slate-300'
                  }`}
                >
                  {entry.rank}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-umd-gray-900 dark:text-slate-100 truncate">
                    {entry.studentName}
                    {isStudent && (entry.studentId === user?.directoryId || entry.studentName === user?.name) && (
                      <span className="ml-1.5 text-emerald-600 dark:text-emerald-400 text-xs">(You)</span>
                    )}
                  </p>
                  <p className="text-xs text-umd-gray-500 dark:text-slate-400">
                    {entry.totalCarbonKg.toFixed(2)} kg CO₂e &bull; {entry.totalVends} vends
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {entry.treesEquivalent} trees
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      )}

      {/* Personalized suggestions — students only */}
      {isStudent && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-5">
          <h2 className="text-sm font-semibold text-emerald-900 dark:text-emerald-100 mb-3">
            💡 Personalized Suggestions for You
          </h2>
          <ul className="space-y-2 text-sm text-emerald-800 dark:text-emerald-200">
            {getPersonalizedSuggestions(myEvents).map((s, i) => (
              <li key={i}>• {s}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function ImpactCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string
  value: string
  sub: string
  icon: string
}) {
  return (
    <div className="rounded-lg border border-umd-gray-200 dark:border-slate-600 bg-umd-gray-50 dark:bg-slate-700/50 p-4">
      <div className="flex items-center justify-between">
        <span className="text-lg">{icon}</span>
        <p className="text-xs font-medium text-umd-gray-500 dark:text-slate-400">{label}</p>
      </div>
      <p className="mt-2 text-xl font-bold text-umd-gray-900 dark:text-slate-100">{value}</p>
      <p className="mt-0.5 text-[10px] text-umd-gray-500 dark:text-slate-400">{sub}</p>
    </div>
  )
}
