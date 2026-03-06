import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

export interface VendEvent {
  id: string
  // Snack info
  snackName: string
  snackEmoji: string
  slotCode: string
  price: number
  category: string
  carbonKg?: number
  // Location info
  buildingId: string
  buildingName: string
  machineNumber: number
  // Who + when
  studentName: string
  studentId: string
  timestamp: string // ISO string
}

interface VendHistoryState {
  events: VendEvent[]
}

const initialState: VendHistoryState = {
  events: [],
}

const vendHistorySlice = createSlice({
  name: 'vendHistory',
  initialState,
  reducers: {
    recordVend(state, action: PayloadAction<VendEvent>) {
      state.events.unshift(action.payload) // newest first
    },
  },
})

export const { recordVend } = vendHistorySlice.actions
export default vendHistorySlice.reducer
