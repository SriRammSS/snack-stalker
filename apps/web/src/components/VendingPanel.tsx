import type { BuildingProperties } from '@/components/CampusMap'

interface VendingPanelProps {
  building: BuildingProperties
  onClose: () => void
}

/** Mock snack data for the vending panel */
const MOCK_SNACKS = [
  { name: 'Doritos Cool Ranch', price: 1.75, stock: 8 },
  { name: 'Snickers Bar', price: 1.50, stock: 12 },
  { name: 'Lay\'s Classic Chips', price: 1.75, stock: 3 },
  { name: 'Coca-Cola 12oz', price: 2.00, stock: 15 },
  { name: 'Nature Valley Granola', price: 1.25, stock: 6 },
  { name: 'Welch\'s Fruit Snacks', price: 1.00, stock: 0 },
  { name: 'Gatorade Blue', price: 2.50, stock: 9 },
  { name: 'Pop-Tarts Strawberry', price: 1.50, stock: 4 },
]

export default function VendingPanel({ building, onClose }: VendingPanelProps) {
  // Pick a random subset of snacks to make each building feel different
  const snacks = MOCK_SNACKS.slice(0, building.vendingMachines + 2)

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/30 transition-opacity"
        onClick={onClose}
      />

      {/* Slide-in panel */}
      <div className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-slide-in">
        {/* Header */}
        <div className="bg-uni-primary px-6 py-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-uni-secondary uppercase tracking-wide">
                Vending Machines
              </p>
              <h2 className="mt-1 text-xl font-bold text-white">
                {building.name}
              </h2>
              <p className="mt-1 text-sm text-white/70">
                {building.vendingMachines} machine{building.vendingMachines !== 1 ? 's' : ''} available
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20 transition-colors cursor-pointer border-none"
              aria-label="Close panel"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>

        {/* Snack list */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <h3 className="text-sm font-semibold text-umd-gray-500 uppercase tracking-wide mb-3">
            Available Snacks
          </h3>
          <div className="space-y-3">
            {snacks.map((snack) => (
              <div
                key={snack.name}
                className={`flex items-center justify-between rounded-xl border p-4 transition-colors ${
                  snack.stock > 0
                    ? 'border-umd-gray-200 bg-white hover:border-umd-gray-300'
                    : 'border-red-100 bg-red-50/50 opacity-60'
                }`}
              >
                <div className="flex-1">
                  <p className="text-sm font-semibold text-umd-gray-900">
                    {snack.name}
                  </p>
                  <p className="text-xs text-umd-gray-500 mt-0.5">
                    ${snack.price.toFixed(2)}
                  </p>
                </div>
                <div className="text-right">
                  {snack.stock > 0 ? (
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      snack.stock > 5
                        ? 'bg-green-100 text-green-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {snack.stock} left
                    </span>
                  ) : (
                    <span className="inline-block rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                      Out of stock
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-umd-gray-200 px-6 py-4">
          <p className="text-center text-xs text-umd-gray-500">
            Stock data is for demo purposes only
          </p>
        </div>
      </div>
    </>
  )
}
