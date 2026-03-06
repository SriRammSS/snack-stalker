import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { createSnackInventory } from '@/data/snackCatalog'
import type { SnackItem } from '@/data/snackCatalog'

/**
 * Global inventory state keyed by machine identifier.
 * Key format: "{buildingId}-m{machineNumber}" e.g. "stamp-m2"
 */
interface InventoryState {
  machines: Record<string, SnackItem[]>
}

const initialState: InventoryState = {
  machines: {},
}

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    /** Ensure a machine exists in state; no-op if already present */
    initMachine(state, action: PayloadAction<string>) {
      const key = action.payload
      if (!state.machines[key]) {
        state.machines[key] = createSnackInventory()
      }
    },

    /** Decrement stock for a slot after a successful vend */
    decrementStock(
      state,
      action: PayloadAction<{ machineKey: string; slotCode: string }>
    ) {
      const { machineKey, slotCode } = action.payload
      const machine = state.machines[machineKey]
      if (!machine) return
      const item = machine.find((s) => s.slotCode === slotCode)
      if (item && item.stock > 0) {
        item.stock -= 1
      }
    },

    /** Admin sets stock count for a specific slot */
    setStock(
      state,
      action: PayloadAction<{ machineKey: string; slotCode: string; stock: number }>
    ) {
      const { machineKey, slotCode, stock } = action.payload
      const machine = state.machines[machineKey]
      if (!machine) return
      const item = machine.find((s) => s.slotCode === slotCode)
      if (item) {
        item.stock = Math.max(0, stock)
      }
    },
  },
})

export const { initMachine, decrementStock, setStock } = inventorySlice.actions
export default inventorySlice.reducer

/** Helper to build a machine key */
export function machineKey(buildingId: string, machineNumber: number): string {
  return `${buildingId}-m${machineNumber}`
}
