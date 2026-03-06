import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

export type UserRole = 'student' | 'admin' | 'super_admin'

export interface AuthUniversity {
  id: string
  name: string
  shortName: string
  mascot: string | null
  mascotEmoji: string | null
  primaryColor: string
  secondaryColor: string
  primaryDark: string | null
  secondaryDark: string | null
  campusLat: number
  campusLng: number
  campusZoom: number
}

export interface AuthUser {
  id: string
  role: UserRole
  // Common fields
  email: string
  name: string
  // University
  university?: AuthUniversity
  // Student-specific fields
  directoryId?: string
  firstName?: string
  lastName?: string
  dob?: string          // ISO date string e.g. "2003-05-15"
  major?: string
  year?: string         // e.g. "Freshman", "Sophomore", etc.
  phone?: string
}

interface AuthState {
  user: AuthUser | null
  isAuthenticated: boolean
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload
      state.isAuthenticated = true
    },
    logout(state) {
      state.user = null
      state.isAuthenticated = false
    },
  },
})

export const { login, logout } = authSlice.actions
export default authSlice.reducer
