import { useCallback, useState } from 'react'
import { useAppDispatch, useAppSelector } from '@/store'
import type { BuildingProperties } from '@/components/CampusMap'
import type { SnackItem } from '@/data/snackCatalog'
import { useUniversity } from '@/context/UniversityContext'
import { recordVend } from '@/store/slices/vendHistorySlice'
import type { VendEvent } from '@/store/slices/vendHistorySlice'
import { useGetMachineSlotsQuery, useVendMutation, type SlotData } from '@/store/api/apiSlice'
import VendingGrid from './VendingGrid'
import VendConfirmDialog from './VendConfirmDialog'
import PaymentQRDialog from './PaymentQRDialog'
import VendAnimation from './VendAnimation'

interface VendingMachineModalProps {
  building: BuildingProperties
  machineId: number        // DB vending_machines.id
  machineNumber: number    // display label
  onClose: () => void
  onBack: () => void
}

type VendingPhase = 'browsing' | 'confirming' | 'paying' | 'vending'

/** Convert API SlotData → SnackItem that VendingGrid expects */
function toSnackItem(s: SlotData): SnackItem {
  return {
    slotCode: s.slotCode,
    name: s.name,
    emoji: s.emoji,
    price: s.price,
    category: s.category as SnackItem['category'],
    color: s.color,
    stock: s.stock,
    imageUrl: s.imageUrl ?? undefined,
    carbonKg: s.carbonKg,
  }
}

export default function VendingMachineModal({ building, machineId, machineNumber, onClose, onBack }: VendingMachineModalProps) {
  const dispatch = useAppDispatch()
  const user = useAppSelector((s) => s.auth.user)
  const uni = useUniversity()

  // Fetch inventory from DB
  const { data: slotsData, isLoading, refetch } = useGetMachineSlotsQuery(machineId)
  const [vendApi] = useVendMutation()

  // Convert to SnackItem format for existing grid components
  const inventory: SnackItem[] = (slotsData ?? []).map(toSnackItem)

  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [phase, setPhase] = useState<VendingPhase>('browsing')
  const [lastVended, setLastVended] = useState<SnackItem | null>(null)
  const [vendError, setVendError] = useState<string | null>(null)

  const selectedSnack = inventory.find((s) => s.slotCode === selectedSlot) ?? null
  // Get the DB slot ID for the selected snack (needed for vend API)
  const selectedSlotData = slotsData?.find((s) => s.slotCode === selectedSlot) ?? null

  /** User taps a slot — enforce single selection */
  const handleSelectSlot = useCallback((snack: SnackItem) => {
    if (phase !== 'browsing') return
    setVendError(null)
    setSelectedSlot((prev) => (prev === snack.slotCode ? null : snack.slotCode))
  }, [phase])

  /** User confirms vend — move to QR payment screen */
  const handleConfirm = useCallback(() => {
    if (!selectedSnack) return
    setPhase('paying')
  }, [selectedSnack])

  /** Payment confirmed via QR dialog — proceed to vend animation */
  const handlePaymentConfirmed = useCallback(() => {
    setPhase('vending')
  }, [])

  /** Payment expired or cancelled */
  const handlePaymentExpired = useCallback(() => {
    setVendError('Payment was not completed. Vending cancelled.')
    setPhase('browsing')
  }, [])

  /** Animation complete — call vend API + record in local state */
  const handleVendComplete = useCallback(async () => {
    if (!selectedSnack || !selectedSlotData || !user) return

    try {
      const result = await vendApi({
        userId: user.id,
        slotId: selectedSlotData.slotId,
      }).unwrap()

      // Record vend event locally for immediate UI feedback (student dashboard, etc.)
      const event: VendEvent = {
        id: `txn-${result.transactionId}`,
        snackName: result.snackName,
        snackEmoji: result.snackEmoji,
        slotCode: result.slotCode,
        price: result.price,
        category: result.category,
        carbonKg: result.carbonKg,
        buildingId: result.buildingId,
        buildingName: result.buildingName,
        machineNumber: result.machineNumber,
        studentName: user.name ?? 'Unknown',
        studentId: user.directoryId ?? user.id ?? 'unknown',
        timestamp: result.vendedAt,
      }
      dispatch(recordVend(event))

      setLastVended(selectedSnack)
      setSelectedSlot(null)
      setPhase('browsing')

      // Refetch slot data to get updated stock from DB
      refetch()
    } catch (err: any) {
      setVendError(err?.data?.error || 'Vend failed — please try again.')
      setPhase('browsing')
    }
  }, [selectedSnack, selectedSlotData, user, vendApi, dispatch, refetch])

  /** Cancel confirmation */
  const handleCancel = useCallback(() => {
    setPhase('browsing')
  }, [])

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        onClick={phase === 'browsing' ? onClose : undefined}
      />

      {/* Machine container */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="pointer-events-auto w-full max-w-2xl animate-scale-in">
          {/* VENDING MACHINE FRAME */}
          <div className="rounded-2xl bg-gradient-to-b from-gray-700 via-gray-800 to-gray-900 shadow-2xl border border-gray-600 overflow-hidden">

            {/* Top brand strip */}
            <div className="bg-uni-primary px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {/* Back button */}
                <button
                  onClick={phase === 'browsing' ? onBack : undefined}
                  className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20 transition-colors cursor-pointer border-none"
                  aria-label="Back to machine selector"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
                <div className="flex h-7 w-7 items-center justify-center rounded bg-uni-secondary text-sm">
                  {uni.mascotEmoji}
                </div>
                <div>
                  <p className="text-sm font-bold text-white leading-tight">
                    {uni.shortName} Snack Station — Machine #{machineNumber}
                  </p>
                  <p className="text-[10px] text-white/60">
                    {building.name}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20 transition-colors cursor-pointer border-none"
                aria-label="Close vending machine"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>

            {/* Glass panel (product grid) */}
            <div className="relative mx-3 mt-3 rounded-xl bg-gradient-to-b from-gray-900 to-gray-950 border border-gray-600/50 shadow-inner overflow-hidden">
              {/* Glass reflection effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] via-transparent to-transparent pointer-events-none z-10 rounded-xl" />

              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="text-center">
                    <div className="text-3xl mb-2 animate-spin-slow">🥤</div>
                    <p className="text-sm text-gray-400">Loading inventory...</p>
                  </div>
                </div>
              ) : (
                <>
                  {/* Grid */}
                  <VendingGrid
                    inventory={inventory}
                    selectedSlot={selectedSlot}
                    onSelectSlot={handleSelectSlot}
                  />

                  {/* Confirm dialog overlay */}
                  {phase === 'confirming' && selectedSnack && (
                    <VendConfirmDialog
                      snack={selectedSnack}
                      onConfirm={handleConfirm}
                      onCancel={handleCancel}
                    />
                  )}

                  {/* QR payment dialog overlay */}
                  {phase === 'paying' && selectedSnack && (
                    <PaymentQRDialog
                      snack={selectedSnack}
                      buildingName={building.name}
                      machineNumber={machineNumber}
                      onPaymentConfirmed={handlePaymentConfirmed}
                      onExpired={handlePaymentExpired}
                    />
                  )}

                  {/* Vend animation overlay */}
                  {phase === 'vending' && selectedSnack && (
                    <VendAnimation
                      snack={selectedSnack}
                      onComplete={handleVendComplete}
                    />
                  )}
                </>
              )}
            </div>

            {/* Control panel */}
            <div className="mx-3 mt-2 flex items-center gap-3 rounded-lg bg-gray-900/80 border border-gray-700 px-4 py-2.5">
              {/* LED display */}
              <div className="flex-1 rounded-md bg-black px-3 py-2 border border-gray-700 font-mono">
                {vendError ? (
                  <p className="text-red-400 text-sm text-center">{vendError}</p>
                ) : selectedSnack ? (
                  <div className="flex items-center justify-between">
                    <span className="text-green-400 text-sm">
                      {selectedSnack.slotCode}: {selectedSnack.name}
                    </span>
                    <span className="text-green-400 text-sm font-bold">
                      ${selectedSnack.price.toFixed(2)}
                    </span>
                  </div>
                ) : lastVended ? (
                  <p className="text-green-400 text-sm text-center animate-pulse">
                    Enjoy your {lastVended.name}!
                  </p>
                ) : (
                  <p className="text-green-400/50 text-sm text-center">
                    SELECT AN ITEM
                  </p>
                )}
              </div>

              {/* Vend button */}
              <button
                onClick={() => selectedSnack && setPhase('confirming')}
                disabled={!selectedSnack || phase !== 'browsing'}
                className={`
                  shrink-0 rounded-full h-12 w-12 flex items-center justify-center
                  border-2 text-sm font-bold transition-all
                  ${selectedSnack && phase === 'browsing'
                    ? 'bg-green-600 border-green-400 text-white hover:bg-green-500 cursor-pointer shadow-[0_0_12px_rgba(34,197,94,0.4)]'
                    : 'bg-gray-800 border-gray-600 text-gray-500 cursor-not-allowed'
                  }
                `}
                aria-label="Vend selected item"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </button>
            </div>

            {/* Dispensing tray */}
            <div className="mx-3 mt-2 mb-3">
              <div className="h-10 rounded-lg bg-gray-950 border-2 border-gray-600 shadow-inner flex items-center justify-center">
                <div className="flex items-center gap-1.5">
                  <div className="h-1 w-8 rounded bg-gray-700" />
                  <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-widest">
                    ▼ Pickup Tray ▼
                  </span>
                  <div className="h-1 w-8 rounded bg-gray-700" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
