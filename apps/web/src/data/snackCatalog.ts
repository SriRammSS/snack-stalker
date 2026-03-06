/**
 * Snack catalog for the vending machine.
 * 5 rows (A–E) × 5 columns (1–5) = 25 slots.
 * Typical US vending machine items.
 */

export interface SnackItem {
  slotCode: string       // e.g. "A1"
  name: string
  price: number
  stock: number
  emoji: string          // visual placeholder
  category: 'chips' | 'candy' | 'drinks' | 'healthy' | 'sweet'
  color: string          // background accent color for the slot
  carbonKg?: number     // kg CO2e per unit — for sustainability
}

const ROWS = ['A', 'B', 'C', 'D', 'E'] as const
const COLS = [1, 2, 3, 4, 5] as const

export type SlotCode = `${typeof ROWS[number]}${typeof COLS[number]}`

/** Generate a fresh copy of the default snack inventory */
export function createSnackInventory(): SnackItem[] {
  return [
    // Row A — Chips
    { slotCode: 'A1', name: 'Doritos Nacho', price: 1.75, stock: 8, emoji: '🔺', category: 'chips', color: '#E53E3E' },
    { slotCode: 'A2', name: "Lay's Classic", price: 1.50, stock: 5, emoji: '🥔', category: 'chips', color: '#ECC94B' },
    { slotCode: 'A3', name: 'Cheetos Puffs', price: 1.75, stock: 0, emoji: '🧀', category: 'chips', color: '#ED8936' },
    { slotCode: 'A4', name: 'Ruffles', price: 1.75, stock: 3, emoji: '🌊', category: 'chips', color: '#4299E1' },
    { slotCode: 'A5', name: 'Pringles', price: 2.00, stock: 6, emoji: '🥫', category: 'chips', color: '#38A169' },

    // Row B — Candy bars
    { slotCode: 'B1', name: 'Snickers', price: 1.50, stock: 10, emoji: '🍫', category: 'candy', color: '#744210' },
    { slotCode: 'B2', name: 'KitKat', price: 1.50, stock: 7, emoji: '🍫', category: 'candy', color: '#C53030' },
    { slotCode: 'B3', name: "M&M's", price: 1.25, stock: 12, emoji: '🟤', category: 'candy', color: '#2B6CB0' },
    { slotCode: 'B4', name: 'Twix', price: 1.50, stock: 0, emoji: '🍬', category: 'candy', color: '#B7791F' },
    { slotCode: 'B5', name: "Reese's PB Cup", price: 1.75, stock: 4, emoji: '🥜', category: 'candy', color: '#C05621' },

    // Row C — Drinks
    { slotCode: 'C1', name: 'Coca-Cola', price: 2.00, stock: 15, emoji: '🥤', category: 'drinks', color: '#C53030' },
    { slotCode: 'C2', name: 'Sprite', price: 2.00, stock: 9, emoji: '🍋', category: 'drinks', color: '#38A169' },
    { slotCode: 'C3', name: 'Dr Pepper', price: 2.00, stock: 6, emoji: '🫗', category: 'drinks', color: '#6B21A8' },
    { slotCode: 'C4', name: 'Gatorade Blue', price: 2.50, stock: 0, emoji: '💧', category: 'drinks', color: '#2563EB' },
    { slotCode: 'C5', name: 'Dasani Water', price: 1.50, stock: 20, emoji: '💦', category: 'drinks', color: '#0EA5E9' },

    // Row D — Healthy / trail mix
    { slotCode: 'D1', name: 'Nature Valley', price: 1.25, stock: 4, emoji: '🌾', category: 'healthy', color: '#92400E' },
    { slotCode: 'D2', name: 'Trail Mix', price: 2.25, stock: 3, emoji: '🥜', category: 'healthy', color: '#78350F' },
    { slotCode: 'D3', name: 'Fruit Snacks', price: 1.00, stock: 8, emoji: '🍇', category: 'healthy', color: '#7C3AED' },
    { slotCode: 'D4', name: 'Cashews', price: 2.50, stock: 2, emoji: '🌰', category: 'healthy', color: '#A16207' },
    { slotCode: 'D5', name: 'Dried Mango', price: 2.00, stock: 0, emoji: '🥭', category: 'healthy', color: '#EA580C' },

    // Row E — Sweet snacks
    { slotCode: 'E1', name: 'Pop-Tarts', price: 1.50, stock: 6, emoji: '🍞', category: 'sweet', color: '#DC2626' },
    { slotCode: 'E2', name: 'Oreos', price: 1.75, stock: 9, emoji: '🍪', category: 'sweet', color: '#1E293B' },
    { slotCode: 'E3', name: 'Skittles', price: 1.25, stock: 11, emoji: '🌈', category: 'sweet', color: '#DC2626' },
    { slotCode: 'E4', name: 'Starburst', price: 1.25, stock: 7, emoji: '🍬', category: 'sweet', color: '#EC4899' },
    { slotCode: 'E5', name: 'Gummy Bears', price: 1.00, stock: 0, emoji: '🐻', category: 'sweet', color: '#F59E0B' },
  ]
}

export const SLOT_ROWS = ROWS
export const SLOT_COLS = COLS
