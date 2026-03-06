import type { BuildingProperties } from '@/components/CampusMap'
import { useGetBuildingMachinesQuery, type MachineData } from '@/store/api/apiSlice'

interface VendingMachineSelectorProps {
  building: BuildingProperties
  onSelectMachine: (machine: MachineData) => void
  onClose: () => void
}

/**
 * Fallback location labels for machines (in case DB doesn't provide floor_location).
 */
const FALLBACK_LOCATIONS = [
  '1st Floor Lobby',
  '2nd Floor Hallway',
  'Basement Level',
  '3rd Floor Lounge',
  '1st Floor East Wing',
  'Ground Floor Atrium',
]

export default function VendingMachineSelector({
  building,
  onSelectMachine,
  onClose,
}: VendingMachineSelectorProps) {
  const { data: machines, isLoading, error } = useGetBuildingMachinesQuery(building.id)

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Selector panel */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="pointer-events-auto w-full max-w-md animate-scale-in">
          <div className="rounded-2xl bg-white shadow-2xl overflow-hidden">

            {/* Header */}
            <div className="bg-uni-primary px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-uni-secondary text-lg">
                  🏢
                </div>
                <div>
                  <p className="text-base font-bold text-white leading-tight">
                    {building.shortName}
                  </p>
                  <p className="text-xs text-white/70 mt-0.5">
                    {building.name}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20 transition-colors cursor-pointer border-none"
                aria-label="Close"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>

            {/* Prompt */}
            <div className="px-5 pt-4 pb-2">
              <p className="text-sm font-semibold text-umd-gray-700">
                Choose a vending machine
              </p>
              <p className="text-xs text-umd-gray-500 mt-0.5">
                {isLoading
                  ? 'Loading machines...'
                  : `${machines?.length ?? 0} machine${(machines?.length ?? 0) !== 1 ? 's' : ''} available in this building`}
              </p>
            </div>

            {/* Machine cards */}
            <div className="px-5 pb-5 space-y-2 max-h-[50vh] overflow-y-auto">
              {isLoading && (
                <div className="py-8 text-center text-sm text-umd-gray-400">Loading...</div>
              )}
              {error && (
                <div className="py-8 text-center text-sm text-red-500">
                  Failed to load machines. Is the server running?
                </div>
              )}
              {machines?.map((m) => {
                const location = m.floorLocation || FALLBACK_LOCATIONS[(m.machineNumber - 1) % FALLBACK_LOCATIONS.length]
                return (
                  <button
                    key={m.id}
                    onClick={() => onSelectMachine(m)}
                    className="
                      w-full flex items-center gap-4 rounded-xl border border-umd-gray-200 bg-umd-gray-50
                      px-4 py-3.5 text-left
                      hover:border-uni-primary/40 hover:bg-uni-primary/5 hover:shadow-sm
                      transition-all cursor-pointer group
                    "
                  >
                    {/* Machine icon */}
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-umd-gray-200 group-hover:bg-uni-primary/10 transition-colors">
                      <span className="text-2xl">🥤</span>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-umd-gray-900 group-hover:text-uni-primary transition-colors">
                        Machine #{m.machineNumber}
                      </p>
                      <p className="text-xs text-umd-gray-500 mt-0.5 truncate">
                        {location}
                      </p>
                    </div>

                    {/* Arrow */}
                    <svg
                      className="h-5 w-5 shrink-0 text-umd-gray-400 group-hover:text-uni-primary transition-colors"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
