import type { SnackItem } from '@/data/snackCatalog'

interface VendingSlotProps {
  snack: SnackItem
  isSelected: boolean
  onSelect: (snack: SnackItem) => void
}

export default function VendingSlot({ snack, isSelected, onSelect }: VendingSlotProps) {
  const outOfStock = snack.stock === 0
  const lowStock = snack.stock > 0 && snack.stock <= 3

  return (
    <button
      onClick={() => !outOfStock && onSelect(snack)}
      disabled={outOfStock}
      className={`
        relative flex flex-col items-center justify-between
        rounded-lg p-1.5 h-full w-full
        transition-all duration-150 border-2
        ${outOfStock
          ? 'bg-gray-800/60 border-gray-700 cursor-not-allowed opacity-50'
          : isSelected
            ? 'bg-gray-700/80 border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.4)] scale-[1.03]'
            : 'bg-gray-800/40 border-gray-700/50 hover:border-gray-500 hover:bg-gray-700/60 cursor-pointer'
        }
      `}
      aria-label={`${snack.slotCode}: ${snack.name}, $${snack.price.toFixed(2)}${outOfStock ? ', out of stock' : ''}`}
    >
      {/* Slot code label */}
      <span className="absolute top-0.5 left-1 text-[10px] font-mono font-bold text-amber-400/80">
        {snack.slotCode}
      </span>

      {/* Product emoji / image area */}
      <div
        className="mt-3 flex h-10 w-10 items-center justify-center rounded-md text-2xl"
        style={{ backgroundColor: `${snack.color}22` }}
      >
        {snack.emoji}
      </div>

      {/* Product name */}
      <p className="mt-1 text-[10px] font-medium text-gray-200 text-center leading-tight line-clamp-2 w-full px-0.5">
        {snack.name}
      </p>

      {/* Price */}
      <span className="mt-0.5 text-xs font-bold text-green-400 font-mono">
        ${snack.price.toFixed(2)}
      </span>

      {/* Sustainable badge — low carbon */}
      {snack.carbonKg != null && snack.carbonKg <= 0.15 && !outOfStock && (
        <span className="mt-0.5 inline-flex items-center gap-0.5 rounded bg-emerald-600/80 px-1 py-0.5 text-[8px] font-bold text-white">
          🌱 Low Carbon
        </span>
      )}

      {/* Stock indicator */}
      {!outOfStock && (
        <div className={`mt-0.5 text-[9px] font-semibold ${lowStock ? 'text-amber-400' : 'text-gray-400'}`}>
          {lowStock ? `${snack.stock} left!` : `${snack.stock} avail`}
        </div>
      )}

      {/* Out of Stock overlay */}
      {outOfStock && (
        <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/50">
          <span className="rounded-full bg-red-600 px-2 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider">
            Sold Out
          </span>
        </div>
      )}

      {/* Selection glow ring */}
      {isSelected && (
        <div className="absolute inset-0 rounded-lg border-2 border-amber-400 animate-pulse pointer-events-none" />
      )}
    </button>
  )
}
