import { useState } from 'react'
import CampusMap from '@/components/CampusMap'
import type { BuildingProperties } from '@/components/CampusMap'
import VendingMachineSelector from '@/components/vending/VendingMachineSelector'
import VendingMachineModal from '@/components/vending/VendingMachineModal'
import { useGetBuildingsQuery, type MachineData } from '@/store/api/apiSlice'
import { useUniversity } from '@/context/UniversityContext'

export default function MapView() {
  const uni = useUniversity()
  const { data: buildings = [], isLoading } = useGetBuildingsQuery(uni.id)

  const [selectedBuilding, setSelectedBuilding] = useState<BuildingProperties | null>(null)
  const [selectedMachine, setSelectedMachine] = useState<MachineData | null>(null)

  /** Close everything */
  const handleCloseAll = () => {
    setSelectedBuilding(null)
    setSelectedMachine(null)
  }

  /** Go back from vending UI to machine selector */
  const handleBackToSelector = () => {
    setSelectedMachine(null)
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Page header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-umd-gray-900 dark:text-slate-100">{uni.shortName} Campus Map</h1>
          <p className="text-sm text-umd-gray-500 dark:text-slate-400">
            Hover over a building to see its name. Click to view vending machines.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-umd-gray-500 dark:text-slate-400">
          <span className="inline-block h-3 w-3 rounded-sm border" style={{ backgroundColor: `${uni.primaryColor}40`, borderColor: uni.primaryColor }}></span>
          Building with vending machines
        </div>
      </div>

      {/* Map + building list */}
      <div className="flex flex-1 min-h-0 gap-4">
        {/* Map */}
        <div className="flex-1 min-w-0 rounded-xl overflow-hidden border border-umd-gray-200 dark:border-slate-600 shadow-sm">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-sm text-umd-gray-400 dark:text-slate-500">Loading campus map...</p>
            </div>
          ) : (
            <CampusMap
              buildings={buildings}
              onBuildingClick={(b) => { setSelectedBuilding(b); setSelectedMachine(null); }}
            />
          )}
        </div>

        {/* Building list sidebar */}
        <div className="w-64 shrink-0 rounded-xl border border-umd-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-sm overflow-y-auto">
          <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-umd-gray-200 dark:border-slate-600 px-4 py-3">
            <h2 className="text-sm font-semibold text-umd-gray-700 dark:text-slate-200">
              Buildings ({buildings.length})
            </h2>
          </div>
          <div className="p-2 space-y-1">
            {buildings.map((b) => (
              <button
                key={b.id}
                onClick={() => { setSelectedBuilding({ id: b.id, name: b.name, shortName: b.shortName, vendingMachines: b.vendingMachines }); setSelectedMachine(null); }}
                className="w-full rounded-lg px-3 py-2.5 text-left hover:bg-uni-primary/5 dark:hover:bg-slate-600/50 transition-colors cursor-pointer border-none bg-transparent group"
              >
                <p className="text-sm font-medium text-umd-gray-900 dark:text-slate-200 group-hover:text-uni-primary dark:group-hover:text-amber-400 transition-colors">
                  {b.shortName}
                </p>
                <p className="text-xs text-umd-gray-500 dark:text-slate-400 mt-0.5">
                  {b.vendingMachines} machine{b.vendingMachines !== 1 ? 's' : ''}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Step 1: Machine selector — building selected but no machine chosen yet */}
      {selectedBuilding && selectedMachine === null && (
        <VendingMachineSelector
          building={selectedBuilding}
          onSelectMachine={setSelectedMachine}
          onClose={handleCloseAll}
        />
      )}

      {/* Step 2: Vending machine UI — both building and machine chosen */}
      {selectedBuilding && selectedMachine !== null && (
        <VendingMachineModal
          key={`machine-${selectedMachine.id}`}
          building={selectedBuilding}
          machineId={selectedMachine.id}
          machineNumber={selectedMachine.machineNumber}
          onClose={handleCloseAll}
          onBack={handleBackToSelector}
        />
      )}
    </div>
  )
}
