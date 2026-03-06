import type { SnackItem } from '@/data/snackCatalog'

interface VendConfirmDialogProps {
  snack: SnackItem
  onConfirm: () => void
  onCancel: () => void
}

export default function VendConfirmDialog({ snack, onConfirm, onCancel }: VendConfirmDialogProps) {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 rounded-xl">
      <div className="mx-4 w-full max-w-xs rounded-xl bg-gray-900 border border-amber-400/30 shadow-2xl overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="bg-amber-400 px-5 py-3 text-center">
          <p className="text-sm font-bold text-gray-900 uppercase tracking-wide">
            Confirm Selection
          </p>
        </div>

        {/* Product info */}
        <div className="px-5 py-4 text-center">
          <div
            className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-xl text-4xl"
            style={{ backgroundColor: `${snack.color}33` }}
          >
            {snack.emoji}
          </div>
          <p className="text-lg font-bold text-white">{snack.name}</p>
          <p className="mt-1 text-sm text-gray-400">
            Slot {snack.slotCode} &bull; {snack.stock} remaining
          </p>
          <p className="mt-2 text-2xl font-bold text-green-400 font-mono">
            ${snack.price.toFixed(2)}
          </p>
          {snack.carbonKg != null && (
            <div className="mt-2 rounded-lg bg-slate-800/80 px-3 py-2 border border-emerald-500/30">
              <p className="text-xs font-medium text-emerald-400">
                🌍 Carbon footprint: {snack.carbonKg.toFixed(2)} kg CO₂e
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {snack.carbonKg <= 0.15 ? 'Low-impact choice — great for the planet!' : 'Choose water or healthy snacks for lower impact.'}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 px-5 pb-4">
          <button
            onClick={onCancel}
            className="flex-1 rounded-lg border border-gray-600 bg-gray-800 py-2.5 text-sm font-semibold text-gray-300 hover:bg-gray-700 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 rounded-lg bg-green-600 py-2.5 text-sm font-bold text-white hover:bg-green-500 transition-colors cursor-pointer border-none"
          >
            Vend Item
          </button>
        </div>
      </div>
    </div>
  )
}
