import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

// ── Shared types ──

export interface SlotData {
  slotId: number
  slotCode: string
  price: number
  stock: number
  maxStock: number
  snackId: number
  name: string
  category: string
  emoji: string
  color: string
  imageUrl: string | null
  carbonKg?: number
}

export interface VendResponse {
  transactionId: number
  slotCode: string
  snackName: string
  snackEmoji: string
  category: string
  price: number
  carbonKg?: number
  buildingId: string
  buildingName: string
  machineNumber: number
  newStock: number
  vendedAt: string
}

export interface TransactionData {
  id: number
  slotCode: string
  snackName: string
  snackEmoji: string
  price: number
  category: string
  carbonKg?: number
  buildingId: string
  buildingName: string
  machineNumber: number
  studentName: string
  studentId: string
  timestamp: string
}

export interface BuildingData {
  id: string
  name: string
  shortName: string
  vendingMachines: number
  geoPolygon: object | null
  latitude: number | null
  longitude: number | null
  universityId?: string
}

export interface MachineData {
  id: number
  machineNumber: number
  floorLocation: string | null
  isActive: boolean
}

export interface CreatedMachineInfo {
  id: number
  machineNumber: number
  floorLocation: string | null
  isActive: boolean
  slotsCreated: number
}

export interface CreateMachinesResponse {
  buildingId: string
  buildingName: string
  machinesCreated: number
  machines: CreatedMachineInfo[]
}

export interface CreateMachinesRequest {
  buildingId: string
  machines: { floorLocation?: string }[]
}

export interface StockChange {
  slotId: number
  newStock: number
}

export interface UniversityData {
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

export interface AuthResponse {
  id: string
  role: 'student' | 'admin' | 'super_admin'
  email: string
  name: string
  firstName: string
  lastName: string
  directoryId: string | null
  dob: string | null
  major: string | null
  year: string | null
  phone: string | null
  university: UniversityData | null
}

// ── API slice ──

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: '/api/v1' }),
  tagTypes: ['Slots', 'Transactions', 'Buildings', 'Machines', 'Sustainability'],
  endpoints: (builder) => ({

    // ── Auth ──
    login: builder.mutation<AuthResponse, { username: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),

    register: builder.mutation<AuthResponse, {
      email: string; password: string; firstName: string; lastName: string;
      directoryId?: string; dob?: string; major?: string; year?: string; phone?: string;
      universityId: string;
    }>({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),

    // ── Universities ──
    getUniversities: builder.query<UniversityData[], void>({
      query: () => '/universities',
    }),

    // ── Buildings (filtered by university) ──
    getBuildings: builder.query<BuildingData[], string | void>({
      query: (universityId) =>
        universityId ? `/buildings?universityId=${universityId}` : '/buildings',
      providesTags: ['Buildings'],
    }),

    getBuildingMachines: builder.query<MachineData[], string>({
      query: (buildingId) => `/buildings/${buildingId}/machines`,
      providesTags: (_result, _err, buildingId) => [{ type: 'Machines', id: buildingId }],
    }),

    // ── Machine slots ──
    getMachineSlots: builder.query<SlotData[], number>({
      query: (machineId) => `/machines/${machineId}/slots`,
      providesTags: (_result, _err, machineId) => [{ type: 'Slots', id: machineId }],
    }),

    // ── Vend ──
    vend: builder.mutation<VendResponse, { userId: string; slotId: number }>({
      query: (body) => ({ url: '/vend', method: 'POST', body }),
      invalidatesTags: (_result, _err, { slotId }) => [
        { type: 'Slots' },
        { type: 'Transactions' },
        { type: 'Sustainability' },
      ],
    }),

    // ── Inventory (admin) ──
    batchUpdateStock: builder.mutation<{ updated: number; changes: object[] }, { adminId: string; changes: StockChange[] }>({
      query: (body) => ({ url: '/inventory/stock', method: 'PATCH', body }),
      invalidatesTags: ['Slots'],
    }),

    // ── Machines (admin) ──
    createMachines: builder.mutation<CreateMachinesResponse, CreateMachinesRequest>({
      query: (body) => ({ url: '/machines', method: 'POST', body }),
      invalidatesTags: (_result, _err, { buildingId }) => [
        { type: 'Machines', id: buildingId },
        { type: 'Buildings' },
      ],
    }),

    // ── Sustainability ──
    getSustainabilityLeaderboard: builder.query<
      { rank: number; studentId: string; studentName: string; totalCarbonKg: number; totalVends: number; treesEquivalent: string }[],
      { universityId?: string; limit?: number } | void
    >({
      query: (params) => {
        const search = new URLSearchParams()
        if (params && 'universityId' in params && params.universityId) search.set('universityId', params.universityId)
        if (params && 'limit' in params && params.limit) search.set('limit', String(params.limit))
        return `/sustainability/leaderboard?${search.toString()}`
      },
      providesTags: ['Sustainability'],
    }),

    getCampusSustainabilityStats: builder.query<
      { uniqueStudents: number; totalVends: number; totalCarbonKg: number; avgCarbonPerVend: number; treesEquivalent: string; milesDrivenEquivalent: string },
      string
    >({
      query: (universityId) => `/sustainability/campus-stats?universityId=${universityId}`,
      providesTags: ['Sustainability'],
    }),

    getAllUniversitiesSustainabilityStats: builder.query<
      {
        universities: { universityId: string; universityName: string; shortName: string; totalCarbonKg: number; uniqueStudents: number; totalVends: number; treesEquivalent: string }[]
        aggregate: { totalCarbonKg: number; totalVends: number; uniqueStudents: number; treesEquivalent: string }
      },
      void
    >({
      query: () => '/sustainability/all-universities',
      providesTags: ['Sustainability'],
    }),

    // ── Transactions ──
    getTransactions: builder.query<TransactionData[], { userId?: string } | void>({
      query: (params) => {
        const userId = params && 'userId' in params ? params.userId : undefined
        return userId ? `/transactions?userId=${userId}` : '/transactions'
      },
      providesTags: ['Transactions'],
    }),
  }),
})

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetUniversitiesQuery,
  useGetBuildingsQuery,
  useGetBuildingMachinesQuery,
  useGetMachineSlotsQuery,
  useVendMutation,
  useBatchUpdateStockMutation,
  useCreateMachinesMutation,
  useGetTransactionsQuery,
  useGetSustainabilityLeaderboardQuery,
  useGetCampusSustainabilityStatsQuery,
  useGetAllUniversitiesSustainabilityStatsQuery,
} = apiSlice
