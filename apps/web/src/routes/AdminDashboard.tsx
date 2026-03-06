import { useState } from 'react'
import { useAppSelector } from '@/store'
import { useGetTransactionsQuery } from '@/store/api/apiSlice'
import InventoryManager from '@/components/admin/InventoryManager'
import TransactionsTab from '@/components/admin/TransactionsTab'
import AnalyticsTab from '@/components/admin/AnalyticsTab'

type Tab = 'inventory' | 'transactions' | 'analytics'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'inventory', label: 'Inventory', icon: '📦' },
  { id: 'transactions', label: 'Transactions', icon: '🧾' },
  { id: 'analytics', label: 'Analytics', icon: '📊' },
]

export default function AdminDashboard() {
  const user = useAppSelector((s) => s.auth.user)
  const { data: events = [] } = useGetTransactionsQuery()
  const [activeTab, setActiveTab] = useState<Tab>('inventory')

  const totalRevenue = events.reduce((sum, e) => sum + e.price, 0)

  return (
    <div className="space-y-5">
      {/* Admin banner — light mode: dark gradient; dark mode: elevated slate card for visibility */}
      <div className="rounded-xl bg-gradient-to-r from-uni-black to-umd-gray-700 dark:from-slate-700 dark:to-slate-600 dark:border dark:border-slate-500 p-5 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-block rounded-full bg-uni-secondary px-2 py-0.5 text-xs font-bold text-uni-black dark:bg-amber-400 dark:text-slate-900">
                ADMIN
              </span>
            </div>
            <h1 className="text-xl font-bold">Admin Dashboard</h1>
            <p className="mt-0.5 text-sm text-white/70">
              Manage inventory, view transactions, and monitor analytics. Logged in as {user?.name}.
            </p>
          </div>

          {/* Quick numbers */}
          <div className="hidden sm:flex items-center gap-4">
            <div className="text-right">
              <p className="text-xl font-bold text-uni-secondary dark:text-amber-400">{events.length}</p>
              <p className="text-[10px] text-white/50 uppercase">Vends</p>
            </div>
            <div className="h-8 w-px bg-white/20" />
            <div className="text-right">
              <p className="text-xl font-bold text-green-400 dark:text-emerald-400">${totalRevenue.toFixed(2)}</p>
              <p className="text-[10px] text-white/50 uppercase">Revenue</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex border-b border-umd-gray-200 dark:border-slate-600">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              flex items-center gap-1.5 px-5 py-3 text-sm font-medium border-b-2 transition-colors cursor-pointer bg-transparent
              ${activeTab === tab.id
                ? 'border-uni-primary text-uni-primary'
                : 'border-transparent text-umd-gray-500 dark:text-slate-400 hover:text-umd-gray-700 dark:hover:text-slate-300 hover:border-umd-gray-300 dark:hover:border-slate-500'
              }
            `}
          >
            <span>{tab.icon}</span>
            {tab.label}
            {tab.id === 'transactions' && events.length > 0 && (
              <span className="ml-1 rounded-full bg-uni-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-uni-primary">
                {events.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div>
        {activeTab === 'inventory' && <InventoryManager />}
        {activeTab === 'transactions' && <TransactionsTab />}
        {activeTab === 'analytics' && <AnalyticsTab />}
      </div>
    </div>
  )
}
