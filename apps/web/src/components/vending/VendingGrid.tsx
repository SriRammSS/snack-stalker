import type { SnackItem } from '@/data/snackCatalog'
import { SLOT_ROWS, SLOT_COLS } from '@/data/snackCatalog'
import VendingSlot from './VendingSlot'

interface VendingGridProps {
  inventory: SnackItem[]
  selectedSlot: string | null
  onSelectSlot: (snack: SnackItem) => void
}

export default function VendingGrid({ inventory, selectedSlot, onSelectSlot }: VendingGridProps) {
  return (
    <div className="p-3">
      {SLOT_ROWS.map((row) => (
        <div key={row} className="flex gap-1.5 mb-1.5">
          {/* Row label */}
          <div className="flex w-6 shrink-0 items-center justify-center">
            <span className="text-sm font-mono font-bold text-amber-400/60">{row}</span>
          </div>

          {/* Slot columns */}
          {SLOT_COLS.map((col) => {
            const code = `${row}${col}`
            const snack = inventory.find((s) => s.slotCode === code)
            if (!snack) return null

            return (
              <div key={code} className="flex-1 h-[120px]">
                <VendingSlot
                  snack={snack}
                  isSelected={selectedSlot === code}
                  onSelect={onSelectSlot}
                />
              </div>
            )
          })}
        </div>
      ))}

      {/* Column labels */}
      <div className="flex gap-1.5 mt-1">
        <div className="w-6 shrink-0" />
        {SLOT_COLS.map((col) => (
          <div key={col} className="flex-1 text-center">
            <span className="text-xs font-mono font-bold text-amber-400/60">{col}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
