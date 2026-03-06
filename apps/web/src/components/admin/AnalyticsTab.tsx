import { useMemo } from 'react'
import { useGetTransactionsQuery, useGetBuildingsQuery, type TransactionData } from '@/store/api/apiSlice'
import { useUniversity } from '@/context/UniversityContext'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'

const COLORS = ['#E21833', '#FFD200', '#4299E1', '#38A169', '#ED8936', '#7C3AED', '#EC4899', '#0EA5E9']

export default function AnalyticsTab() {
  const uni = useUniversity()
  const { data: events = [], isLoading } = useGetTransactionsQuery()
  const { data: buildingsData = [] } = useGetBuildingsQuery(uni.id)

  // ── Top snacks by vend count ──
  const topSnacks = useMemo(() => {
    const counts: Record<string, { name: string; emoji: string; count: number; revenue: number }> = {}
    for (const e of events) {
      if (!counts[e.snackName]) {
        counts[e.snackName] = { name: e.snackName, emoji: e.snackEmoji, count: 0, revenue: 0 }
      }
      counts[e.snackName].count += 1
      counts[e.snackName].revenue += e.price
    }
    return Object.values(counts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
  }, [events])

  // ── Building demand ──
  const buildingDemand = useMemo(() => {
    const counts: Record<string, { name: string; count: number; revenue: number }> = {}
    for (const b of buildingsData) {
      counts[b.id] = { name: b.shortName, count: 0, revenue: 0 }
    }
    for (const e of events) {
      if (!counts[e.buildingId]) {
        counts[e.buildingId] = { name: e.buildingName, count: 0, revenue: 0 }
      }
      counts[e.buildingId].count += 1
      counts[e.buildingId].revenue += e.price
    }
    return Object.values(counts).sort((a, b) => b.count - a.count)
  }, [events, buildingsData])

  // ── Category breakdown (for pie chart) ──
  const categoryBreakdown = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const e of events) {
      counts[e.category] = (counts[e.category] ?? 0) + 1
    }
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [events])

  // ── Transactions over time (grouped by date) ──
  const txnOverTime = useMemo(() => {
    if (events.length === 0) return []
    const dayMap: Record<string, number> = {}
    for (const e of events) {
      const d = new Date(e.timestamp)
      const label = d.toLocaleDateString([], { month: 'short', day: 'numeric' })
      dayMap[label] = (dayMap[label] ?? 0) + 1
    }
    return Object.entries(dayMap)
      .map(([time, count]) => ({ time, count }))
      .slice(-12)
  }, [events])

  const totalRevenue = events.reduce((sum, e) => sum + e.price, 0)

  if (isLoading) {
    return (
      <div className="rounded-xl border border-umd-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-16 text-center">
        <p className="text-sm text-umd-gray-400 dark:text-slate-500">Loading analytics...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Overview cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MiniCard label="Total Vends" value={String(events.length)} color="text-umd-gray-900 dark:text-slate-100" />
        <MiniCard label="Revenue" value={`$${totalRevenue.toFixed(2)}`} color="text-green-700 dark:text-green-400" />
        <MiniCard label="Unique Students" value={String(new Set(events.map((e) => e.studentId)).size)} color="text-uni-primary dark:text-amber-400" />
        <MiniCard label="Buildings Active" value={String(new Set(events.map((e) => e.buildingId)).size)} color="text-amber-600 dark:text-amber-400" />
      </div>

      {events.length === 0 ? (
        <div className="rounded-xl border border-umd-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-16 text-center">
          <p className="text-4xl mb-3">📊</p>
          <p className="text-base font-semibold text-umd-gray-700 dark:text-slate-200">No analytics data yet</p>
          <p className="text-sm text-umd-gray-500 dark:text-slate-400 mt-1">
            Charts will populate as students use the vending machines.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Top Snacks bar chart */}
          <ChartCard title="Top Snacks" subtitle="By vend count">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={topSnacks} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={100}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value: number) => [`${value} vends`, 'Count']}
                  contentStyle={{ borderRadius: '0.5rem', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#E21833" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Category Pie chart */}
          <ChartCard title="Category Breakdown" subtitle="Vends by snack type">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={categoryBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                  fontSize={11}
                >
                  {categoryBreakdown.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Legend iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
                <Tooltip
                  formatter={(value: number) => [`${value} vends`, 'Count']}
                  contentStyle={{ borderRadius: '0.5rem', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Building Demand bar chart */}
          <ChartCard title="Building Demand" subtitle="Vends per building">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={buildingDemand} margin={{ left: 0, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    name === 'count' ? `${value} vends` : `$${value.toFixed(2)}`,
                    name === 'count' ? 'Vends' : 'Revenue',
                  ]}
                  contentStyle={{ borderRadius: '0.5rem', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#FFD200" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Transactions over time */}
          <ChartCard title="Vends Over Time" subtitle="Recent activity">
            {txnOverTime.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={txnOverTime} margin={{ left: 0, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip
                    formatter={(value: number) => [`${value} vends`, 'Count']}
                    contentStyle={{ borderRadius: '0.5rem', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" fill="#4299E1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-umd-gray-400 text-center py-12">No time data yet</p>
            )}
          </ChartCard>
        </div>
      )}
    </div>
  )
}

function MiniCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-lg border border-umd-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-3">
      <p className={`text-xl font-bold ${color}`}>{value}</p>
      <p className="text-[11px] text-umd-gray-500 dark:text-slate-400">{label}</p>
    </div>
  )
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-umd-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-4">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-umd-gray-700 dark:text-slate-200">{title}</h3>
        <p className="text-[11px] text-umd-gray-400 dark:text-slate-500">{subtitle}</p>
      </div>
      {children}
    </div>
  )
}
