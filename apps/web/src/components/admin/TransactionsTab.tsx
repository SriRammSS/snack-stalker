import { useState } from 'react'
import { useGetTransactionsQuery } from '@/store/api/apiSlice'

export default function TransactionsTab() {
  const { data: events = [], isLoading } = useGetTransactionsQuery()
  const [filter, setFilter] = useState('')

  const filtered = filter
    ? events.filter(
        (e) =>
          e.snackName.toLowerCase().includes(filter.toLowerCase()) ||
          e.buildingName.toLowerCase().includes(filter.toLowerCase()) ||
          e.studentName.toLowerCase().includes(filter.toLowerCase()) ||
          (e.studentId ?? '').toLowerCase().includes(filter.toLowerCase())
      )
    : events

  const totalRevenue = events.reduce((sum, e) => sum + e.price, 0)

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="flex flex-wrap gap-3">
        <div className="rounded-lg bg-umd-gray-50 dark:bg-slate-800 border border-umd-gray-200 dark:border-slate-600 px-4 py-3 flex-1 min-w-[140px]">
          <p className="text-lg font-bold text-umd-gray-900 dark:text-slate-100">{events.length}</p>
          <p className="text-[11px] text-umd-gray-500 dark:text-slate-400">Total transactions</p>
        </div>
        <div className="rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 px-4 py-3 flex-1 min-w-[140px]">
          <p className="text-lg font-bold text-green-700 dark:text-green-400">${totalRevenue.toFixed(2)}</p>
          <p className="text-[11px] text-green-600 dark:text-green-400/80">Total revenue</p>
        </div>
        <div className="rounded-lg bg-umd-gray-50 dark:bg-slate-800 border border-umd-gray-200 dark:border-slate-600 px-4 py-3 flex-1 min-w-[140px]">
          <p className="text-lg font-bold text-umd-gray-900 dark:text-slate-100">
            {new Set(events.map((e) => e.studentId)).size}
          </p>
          <p className="text-[11px] text-umd-gray-500 dark:text-slate-400">Unique students</p>
        </div>
      </div>

      {/* Search */}
      <div>
        <input
          type="text"
          placeholder="Search by snack, building, or student..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full rounded-lg border border-umd-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-4 py-2.5 text-sm text-umd-gray-900 dark:text-slate-100 placeholder:text-umd-gray-400 dark:placeholder:text-slate-500 focus:border-uni-primary dark:focus:border-amber-400 focus:ring-1 focus:ring-uni-primary outline-none"
        />
      </div>

      {/* Transaction list */}
      {isLoading ? (
        <div className="rounded-xl border border-umd-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-12 text-center">
          <p className="text-sm text-umd-gray-400 dark:text-slate-500">Loading transactions...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-umd-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-12 text-center">
          <p className="text-3xl mb-2">🧾</p>
          <p className="text-sm font-medium text-umd-gray-500 dark:text-slate-400">
            {events.length === 0
              ? 'No transactions yet. Vend events will appear here.'
              : 'No transactions match your search.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((e) => {
            const dt = new Date(e.timestamp)
            return (
              <div
                key={e.id}
                className="rounded-xl border border-umd-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 p-4 flex items-center gap-4 hover:border-umd-gray-300 dark:hover:border-slate-500 transition-colors"
              >
                {/* Snack icon */}
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xl bg-umd-gray-100 dark:bg-slate-600"
                >
                  {e.snackEmoji}
                </div>

                {/* Main info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-umd-gray-900 dark:text-slate-100 truncate">
                      {e.snackName}
                    </p>
                    <span className="shrink-0 rounded bg-umd-gray-100 dark:bg-slate-600 px-1.5 py-0.5 text-[10px] font-mono font-bold text-umd-gray-500 dark:text-slate-400">
                      {e.slotCode}
                    </span>
                  </div>
                  <p className="text-xs text-umd-gray-500 dark:text-slate-400 mt-0.5 truncate">
                    {e.buildingName} &bull; Machine #{e.machineNumber}
                  </p>
                </div>

                {/* Student */}
                <div className="text-right shrink-0">
                  <p className="text-xs font-medium text-umd-gray-700 dark:text-slate-300">{e.studentName}</p>
                  <p className="text-[10px] text-umd-gray-400 dark:text-slate-500 font-mono">{e.studentId}</p>
                </div>

                {/* Price */}
                <div className="shrink-0 text-right">
                  <p className="text-sm font-bold text-green-600 dark:text-green-400 font-mono">${e.price.toFixed(2)}</p>
                </div>

                {/* Timestamp */}
                <div className="shrink-0 text-right w-20">
                  <p className="text-[11px] text-umd-gray-500 dark:text-slate-400">
                    {dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <p className="text-[10px] text-umd-gray-400 dark:text-slate-500">
                    {dt.toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
