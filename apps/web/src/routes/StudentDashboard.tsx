import { Link } from 'react-router-dom'
import { useAppSelector } from '@/store'
import { useGetTransactionsQuery } from '@/store/api/apiSlice'

export default function StudentDashboard() {
  const user = useAppSelector((s) => s.auth.user)

  // Fetch this student's transactions from the DB
  const { data: myEvents = [], isLoading } = useGetTransactionsQuery(
    user ? { userId: user.id } : undefined,
    { skip: !user }
  )

  const totalSpent = myEvents.reduce((sum, e) => sum + e.price, 0)
  const totalCarbonKg = myEvents.reduce((sum, e) => sum + (e.carbonKg ?? 0.25), 0)

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="rounded-xl bg-gradient-to-r from-uni-primary to-uni-primary-dark p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Welcome back, {user?.firstName ?? user?.name}! 👋</h1>
        <p className="mt-1 text-white/80">
          Browse available snacks across campus and grab what you need.
        </p>
        {user?.directoryId && (
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-white/60">
            <span>ID: {user.directoryId}</span>
            {user.major && <span>• {user.major}</span>}
            {user.year && <span>• {user.year}</span>}
          </div>
        )}
      </div>

      {/* Quick stats from their vend history */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Snacks Vended"
          value={String(myEvents.length)}
          description="Total items purchased"
          icon="🍿"
        />
        <StatCard
          title="Total Spent"
          value={`$${totalSpent.toFixed(2)}`}
          description="Since you joined"
          icon="💰"
        />
        <StatCard
          title="Carbon Footprint"
          value={`${totalCarbonKg.toFixed(2)} kg`}
          description="CO₂e from snacks — see Sustainability"
          icon="🌍"
        />
        <StatCard
          title="Favorite Snack"
          value={getFavorite(myEvents)}
          description="Most purchased item"
          icon="⭐"
        />
      </div>

      {/* Sustainability CTA */}
      <Link
        to="/sustainability"
        className="block rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-5 shadow-sm hover:border-emerald-300 dark:hover:border-emerald-700 transition-all no-underline group"
      >
        <div className="flex items-center gap-3">
          <span className="text-3xl">🌱</span>
          <div className="flex-1">
            <h2 className="text-base font-semibold text-emerald-900 dark:text-emerald-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-200 transition-colors">
              Carbon-Aware Snack Stalker
            </h2>
            <p className="mt-0.5 text-sm text-emerald-700 dark:text-emerald-300">
              Track your impact and get personalized tips to reduce your carbon footprint.
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white">
            View Impact →
          </span>
        </div>
      </Link>

      {/* Campus map CTA */}
      <Link
        to="/map"
        className="block rounded-xl border border-umd-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-6 text-center shadow-sm hover:border-uni-primary/30 hover:shadow-md transition-all no-underline group"
      >
        <div className="text-3xl mb-2">🗺️</div>
        <h2 className="text-base font-semibold text-umd-gray-700 dark:text-slate-200 group-hover:text-uni-primary transition-colors">
          Explore Campus Map
        </h2>
        <p className="mt-1 text-xs text-umd-gray-500 dark:text-slate-400">
          Find buildings with vending machines across campus.
        </p>
        <span className="mt-2 inline-block rounded-full bg-uni-primary/10 dark:bg-uni-secondary/20 px-4 py-1.5 text-sm font-semibold text-uni-primary dark:text-amber-400">
          Open Map →
        </span>
      </Link>

      {/* Vend history */}
      <div className="rounded-xl border border-umd-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-umd-gray-200 dark:border-slate-600 bg-umd-gray-50 dark:bg-slate-700/50 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-umd-gray-700 dark:text-slate-200">Your Vend History</h2>
          {myEvents.length > 0 && (
            <span className="text-xs text-umd-gray-500 dark:text-slate-400">{myEvents.length} transaction{myEvents.length !== 1 ? 's' : ''}</span>
          )}
        </div>

        {isLoading ? (
          <div className="p-10 text-center">
            <p className="text-sm text-umd-gray-400">Loading your history...</p>
          </div>
        ) : myEvents.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-3xl mb-2">🥤</p>
            <p className="text-sm font-medium text-umd-gray-500 dark:text-slate-400">
              No snacks vended yet. Head to the campus map to find a vending machine!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-umd-gray-100 dark:divide-slate-600">
            {myEvents.map((e) => {
              const dt = new Date(e.timestamp)
              return (
                <div key={e.id} className="flex items-center gap-4 px-5 py-3 hover:bg-umd-gray-50/50 dark:hover:bg-slate-700/50 transition-colors">
                  {/* Snack emoji */}
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-umd-gray-100 dark:bg-slate-600 text-lg">
                    {e.snackEmoji}
                  </div>

                  {/* Snack + location */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold text-umd-gray-900 dark:text-slate-200 truncate">{e.snackName}</p>
                      <span className="shrink-0 rounded bg-umd-gray-100 dark:bg-slate-600 px-1 py-0.5 text-[10px] font-mono font-bold text-umd-gray-500 dark:text-slate-400">
                        {e.slotCode}
                      </span>
                    </div>
                    <p className="text-xs text-umd-gray-500 dark:text-slate-400 mt-0.5 truncate">
                      {e.buildingName} &bull; Machine #{e.machineNumber}
                    </p>
                  </div>

                  {/* Price + Carbon */}
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-umd-gray-900 dark:text-slate-200 font-mono">
                      ${e.price.toFixed(2)}
                    </p>
                    {e.carbonKg != null && (
                      <p className="text-[10px] text-emerald-600 dark:text-emerald-400">
                        {e.carbonKg.toFixed(2)} kg CO₂
                      </p>
                    )}
                  </div>

                  {/* Timestamp */}
                  <div className="shrink-0 text-right w-20">
                    <p className="text-[11px] text-umd-gray-600 dark:text-slate-400">
                      {dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p className="text-[10px] text-umd-gray-400 dark:text-slate-500">
                      {dt.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ title, value, description, icon }: { title: string; value: string; description: string; icon: string }) {
  return (
    <div className="rounded-xl border border-umd-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-umd-gray-500 dark:text-slate-400">{title}</p>
        <span className="text-xl">{icon}</span>
      </div>
      <p className="mt-2 text-2xl font-bold text-umd-gray-900 dark:text-slate-100">{value}</p>
      <p className="mt-0.5 text-xs text-umd-gray-500 dark:text-slate-400">{description}</p>
    </div>
  )
}

/** Find the snack vended the most */
function getFavorite(events: { snackName: string }[]): string {
  if (events.length === 0) return '—'
  const counts: Record<string, number> = {}
  for (const e of events) {
    counts[e.snackName] = (counts[e.snackName] ?? 0) + 1
  }
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
  return top ? top[0] : '—'
}
