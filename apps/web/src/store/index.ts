import { configureStore } from '@reduxjs/toolkit'
import type { useDispatch as _useDispatch, useSelector as _useSelector } from 'react-redux'
import { useDispatch, useSelector } from 'react-redux'
import authReducer from './slices/authSlice'
import inventoryReducer from './slices/inventorySlice'
import vendHistoryReducer from './slices/vendHistorySlice'
import { apiSlice } from './api/apiSlice'

const AUTH_STORAGE_KEY = 'snack_stalker_auth'

function loadAuthFromStorage() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return undefined
    const parsed = JSON.parse(raw)
    if (parsed?.user && parsed?.isAuthenticated) return parsed
  } catch {
    // ignore
  }
  return undefined
}

export const store = configureStore({
  reducer: {
    auth: authReducer,
    inventory: inventoryReducer,
    vendHistory: vendHistoryReducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
  preloadedState: {
    auth: loadAuthFromStorage() ?? { user: null, isAuthenticated: false },
  },
})

store.subscribe(() => {
  const state = store.getState()
  if (state.auth.isAuthenticated && state.auth.user) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state.auth))
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY)
  }
})

// Typed hooks — use these throughout the app instead of plain useDispatch/useSelector
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
