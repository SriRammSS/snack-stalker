import { useState, useEffect, useMemo, useCallback } from 'react'
import { useAppSelector } from '@/store'
import { useUniversity } from '@/context/UniversityContext'
import {
  useGetBuildingsQuery,
  useGetBuildingMachinesQuery,
  useGetMachineSlotsQuery,
  useBatchUpdateStockMutation,
  useCreateMachinesMutation,
  useGetUniversitiesQuery,
  type SlotData,
} from '@/store/api/apiSlice'

// ── Types for Add-Machine rows ──
interface MachineRow {
  key: number // unique key for React
  floorLocation: string
}
let rowKeyCounter = 0

export default function InventoryManager() {
  const user = useAppSelector((s) => s.auth.user)
  const uni = useUniversity()
  const isSuperAdmin = user?.role === 'super_admin'

  // ── University picker (super_admin only) ──
  const { data: allUniversities = [] } = useGetUniversitiesQuery(undefined, { skip: !isSuperAdmin })
  const [selectedUniId, setSelectedUniId] = useState(uni.id || '')

  // For super_admin with no university, default to the first available university
  useEffect(() => {
    if (isSuperAdmin && !selectedUniId && allUniversities.length > 0) {
      setSelectedUniId(allUniversities[0].id)
    }
    if (!isSuperAdmin) setSelectedUniId(uni.id)
  }, [uni.id, isSuperAdmin, allUniversities, selectedUniId])

  const activeUniId = isSuperAdmin ? selectedUniId : uni.id

  // ── Buildings from API (filtered by university) ──
  const { data: buildingsData = [] } = useGetBuildingsQuery(activeUniId)
  const buildings = buildingsData.map((b) => ({ id: b.id, name: b.name, shortName: b.shortName, vendingMachines: b.vendingMachines }))

  // ── Building + Machine selection ──
  const [selectedBuildingId, setSelectedBuildingId] = useState('')
  const [selectedMachineId, setSelectedMachineId] = useState<number | null>(null)

  // Auto-select first building when buildings load or university changes
  useEffect(() => {
    if (buildings.length > 0) {
      setSelectedBuildingId(buildings[0].id)
    } else {
      setSelectedBuildingId('')
    }
  }, [buildingsData]) // eslint-disable-line react-hooks/exhaustive-deps

  const { data: machinesData } = useGetBuildingMachinesQuery(selectedBuildingId, {
    skip: !selectedBuildingId,
  })

  // Auto-select first machine when building changes
  useEffect(() => {
    if (machinesData && machinesData.length > 0) {
      setSelectedMachineId(machinesData[0].id)
    } else {
      setSelectedMachineId(null)
    }
  }, [machinesData])

  // ── Add Machines state ──
  const [machineRows, setMachineRows] = useState<MachineRow[]>([])
  const [addMsg, setAddMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [createMachines, { isLoading: creatingMachines }] = useCreateMachinesMutation()

  // Reset add-machines form when building changes
  useEffect(() => {
    setMachineRows([])
    setAddMsg(null)
  }, [selectedBuildingId])

  const addRow = useCallback(() => {
    setMachineRows((prev) => [...prev, { key: ++rowKeyCounter, floorLocation: '' }])
    setAddMsg(null)
  }, [])

  const removeRow = useCallback((key: number) => {
    setMachineRows((prev) => prev.filter((r) => r.key !== key))
    setAddMsg(null)
  }, [])

  const updateRowLocation = useCallback((key: number, value: string) => {
    setMachineRows((prev) =>
      prev.map((r) => (r.key === key ? { ...r, floorLocation: value } : r))
    )
  }, [])

  const handleCreateMachines = async () => {
    if (!selectedBuildingId || machineRows.length === 0) return
    setAddMsg(null)

    try {
      const result = await createMachines({
        buildingId: selectedBuildingId,
        machines: machineRows.map((r) => ({
          floorLocation: r.floorLocation.trim() || undefined,
        })),
      }).unwrap()

      const nums = result.machines.map((m) => `#${m.machineNumber}`).join(', ')
      setAddMsg({
        type: 'success',
        text: `Added ${result.machinesCreated} machine${result.machinesCreated > 1 ? 's' : ''} (${nums}) to ${result.buildingName} — each with ${result.machines[0]?.slotsCreated ?? 25} snack slots!`,
      })
      setMachineRows([])
      // Auto-select the last newly created machine after data refetches
      const lastMachine = result.machines[result.machines.length - 1]
      if (lastMachine) {
        setTimeout(() => setSelectedMachineId(lastMachine.id), 400)
      }
    } catch (err: any) {
      setAddMsg({ type: 'error', text: err?.data?.error || 'Failed to add machines.' })
    }
  }

  // ── Inventory (slots) state ──
  const { data: slotsData, isLoading: slotsLoading, refetch } = useGetMachineSlotsQuery(
    selectedMachineId!,
    { skip: selectedMachineId === null }
  )

  const [batchUpdate, { isLoading: submitting }] = useBatchUpdateStockMutation()
  const [pendingChanges, setPendingChanges] = useState<Record<number, number>>({})
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    setPendingChanges({})
    setSubmitMessage(null)
  }, [selectedMachineId])

  const inventory: (SlotData & { pendingStock?: number })[] = useMemo(() => {
    if (!slotsData) return []
    return slotsData.map((slot) => ({
      ...slot,
      pendingStock: pendingChanges[slot.slotId],
    }))
  }, [slotsData, pendingChanges])

  const hasPendingChanges = Object.keys(pendingChanges).length > 0

  const effectiveStock = (slot: SlotData) =>
    pendingChanges[slot.slotId] !== undefined ? pendingChanges[slot.slotId] : slot.stock
  const totalStock = inventory.reduce((sum, s) => sum + effectiveStock(s), 0)
  const outOfStockCount = inventory.filter((s) => effectiveStock(s) === 0).length
  const lowStockCount = inventory.filter((s) => { const st = effectiveStock(s); return st > 0 && st <= 3 }).length

  const handleStockChange = (slot: SlotData, value: string) => {
    const num = parseInt(value, 10)
    if (isNaN(num)) return
    const clamped = Math.max(0, Math.min(99, num))

    if (clamped === slot.stock) {
      setPendingChanges((prev) => {
        const next = { ...prev }
        delete next[slot.slotId]
        return next
      })
    } else {
      setPendingChanges((prev) => ({ ...prev, [slot.slotId]: clamped }))
    }
    setSubmitMessage(null)
  }

  const handleSubmit = async () => {
    if (!user || !hasPendingChanges) return
    setSubmitMessage(null)

    const changes = Object.entries(pendingChanges).map(([slotId, newStock]) => ({
      slotId: Number(slotId),
      newStock,
    }))

    try {
      const result = await batchUpdate({ adminId: user.id, changes }).unwrap()
      setPendingChanges({})
      setSubmitMessage({ type: 'success', text: `Updated ${result.updated} slot(s) successfully.` })
      refetch()
    } catch (err: any) {
      setSubmitMessage({ type: 'error', text: err?.data?.error || 'Failed to update stock.' })
    }
  }

  const handleDiscard = () => {
    setPendingChanges({})
    setSubmitMessage(null)
  }

  const selectedBuildingName = buildings.find((b) => b.id === selectedBuildingId)?.shortName ?? ''
  const machineCount = machinesData?.length ?? 0

  return (
    <div className="space-y-4">
      {/* ── University picker (super_admin only) ── */}
      {isSuperAdmin && (
        <div className="rounded-lg border border-umd-gray-300 dark:border-slate-600 bg-umd-gray-50 dark:bg-slate-800 p-3">
          <label className="block text-xs font-medium text-umd-gray-500 dark:text-slate-400 mb-1">
            University (Super Admin)
          </label>
          <select
            value={selectedUniId}
            onChange={(e) => setSelectedUniId(e.target.value)}
            className="w-full rounded-lg border border-umd-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm text-umd-gray-900 dark:text-slate-100 focus:border-uni-primary dark:focus:border-amber-400 focus:ring-1 focus:ring-uni-primary dark:focus:ring-amber-400/40 outline-none"
          >
            {allUniversities.map((u) => (
              <option key={u.id} value={u.id}>{u.shortName} — {u.name}</option>
            ))}
          </select>
        </div>
      )}

      {/* ── Building + Machine selectors ── */}
      <div className="flex flex-wrap gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-umd-gray-500 dark:text-slate-400 mb-1">Building</label>
          <select
            value={selectedBuildingId}
            onChange={(e) => setSelectedBuildingId(e.target.value)}
            className="w-full rounded-lg border border-umd-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm text-umd-gray-900 dark:text-slate-100 focus:border-uni-primary dark:focus:border-amber-400 focus:ring-1 focus:ring-uni-primary outline-none"
          >
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>{b.shortName} — {b.name}</option>
            ))}
          </select>
        </div>

        <div className="w-52">
          <label className="block text-xs font-medium text-umd-gray-500 dark:text-slate-400 mb-1">
            Machine
            {machinesData && (
              <span className="ml-1 text-umd-gray-400 dark:text-slate-500">({machineCount} total)</span>
            )}
          </label>
          <select
            value={selectedMachineId ?? ''}
            onChange={(e) => setSelectedMachineId(Number(e.target.value))}
            className="w-full rounded-lg border border-umd-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2 text-sm text-umd-gray-900 dark:text-slate-100 focus:border-uni-primary dark:focus:border-amber-400 focus:ring-1 focus:ring-uni-primary outline-none"
          >
            {machinesData?.map((m) => (
              <option key={m.id} value={m.id}>
                Machine #{m.machineNumber}{m.floorLocation ? ` — ${m.floorLocation}` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          ADD MACHINES SECTION
         ══════════════════════════════════════════════════════ */}
      <div className="rounded-xl border border-dashed border-umd-gray-300 dark:border-slate-600 bg-umd-gray-50/50 dark:bg-slate-800/50 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-base">🏭</span>
            <h3 className="text-sm font-bold text-umd-gray-800 dark:text-slate-200">
              Add Vending Machines to {selectedBuildingName}
            </h3>
            <span className="text-xs text-umd-gray-400 dark:text-slate-500">
              (currently {machineCount} machine{machineCount !== 1 ? 's' : ''})
            </span>
          </div>
          <button
            onClick={addRow}
            className="flex items-center gap-1 rounded-lg bg-uni-primary px-3 py-1.5 text-xs font-bold text-white hover:bg-uni-primary-dark transition-colors cursor-pointer border-none"
          >
            <span className="text-sm leading-none">+</span> Add Row
          </button>
        </div>

        {machineRows.length === 0 ? (
          <p className="text-xs text-umd-gray-400 dark:text-slate-500 italic">
            Click "Add Row" to queue one or more new machines. Each will be auto-stocked with all 25 default snacks.
          </p>
        ) : (
          <>
            {/* Column header */}
            <div className="grid grid-cols-[40px_1fr_60px] gap-2 px-1 text-[10px] font-semibold text-umd-gray-400 dark:text-slate-500 uppercase tracking-wide">
              <span>#</span>
              <span>Floor / Location (optional)</span>
              <span className="text-center">Remove</span>
            </div>

            {/* Machine rows */}
            <div className="space-y-2">
              {machineRows.map((row, idx) => (
                <div
                  key={row.key}
                  className="grid grid-cols-[40px_1fr_60px] items-center gap-2 rounded-lg border border-umd-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-2"
                >
                  <span className="text-sm font-bold text-umd-gray-500 dark:text-slate-400">
                    #{machineCount + idx + 1}
                  </span>
                  <input
                    type="text"
                    value={row.floorLocation}
                    onChange={(e) => updateRowLocation(row.key, e.target.value)}
                    placeholder="e.g. 2nd Floor Hallway"
                    className="w-full rounded-md border border-umd-gray-200 dark:border-slate-600 bg-umd-gray-50 dark:bg-slate-600 px-3 py-1.5 text-sm text-umd-gray-900 dark:text-slate-100 placeholder:text-umd-gray-400 dark:placeholder:text-slate-500 focus:border-uni-primary dark:focus:border-amber-400 focus:ring-1 focus:ring-uni-primary outline-none"
                  />
                  <button
                    onClick={() => removeRow(row.key)}
                    className="mx-auto flex h-7 w-7 items-center justify-center rounded-md text-umd-gray-400 dark:text-slate-500 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-500 transition-colors cursor-pointer border-none bg-transparent"
                    title="Remove"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>

            {/* Submit row */}
            <div className="flex items-center justify-between pt-1">
              <p className="text-xs text-umd-gray-500 dark:text-slate-400">
                {machineRows.length} machine{machineRows.length > 1 ? 's' : ''} queued — each gets 25 snack slots, fully stocked.
              </p>
              <button
                onClick={handleCreateMachines}
                disabled={creatingMachines}
                className="rounded-lg bg-uni-primary px-5 py-2 text-sm font-bold text-white hover:bg-uni-primary-dark transition-colors cursor-pointer border-none disabled:opacity-60"
              >
                {creatingMachines
                  ? 'Creating...'
                  : `Add ${machineRows.length} Machine${machineRows.length > 1 ? 's' : ''}`}
              </button>
            </div>
          </>
        )}

        {/* Success / error feedback */}
        {addMsg && (
          <div className={`rounded-lg px-4 py-2.5 text-sm ${
            addMsg.type === 'success'
              ? 'bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300'
              : 'bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
          }`}>
            {addMsg.text}
          </div>
        )}
      </div>

      {/* ── Quick summary for selected machine ── */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg bg-umd-gray-50 dark:bg-slate-800 border border-umd-gray-200 dark:border-slate-600 p-3 text-center">
          <p className="text-lg font-bold text-umd-gray-900 dark:text-slate-100">{totalStock}</p>
          <p className="text-[11px] text-umd-gray-500 dark:text-slate-400">Total items</p>
        </div>
        <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 text-center">
          <p className="text-lg font-bold text-red-600 dark:text-red-400">{outOfStockCount}</p>
          <p className="text-[11px] text-red-500 dark:text-red-400/80">Out of stock</p>
        </div>
        <div className="rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-3 text-center">
          <p className="text-lg font-bold text-amber-600 dark:text-amber-400">{lowStockCount}</p>
          <p className="text-[11px] text-amber-500 dark:text-amber-400/80">Low stock</p>
        </div>
      </div>

      {/* ── Pending changes action bar ── */}
      {hasPendingChanges && (
        <div className="flex items-center justify-between rounded-lg border border-uni-secondary/50 dark:border-amber-500/50 bg-uni-secondary/10 dark:bg-amber-500/10 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-umd-gray-700 dark:text-slate-200">
              {Object.keys(pendingChanges).length} unsaved change{Object.keys(pendingChanges).length !== 1 ? 's' : ''}
            </span>
            <span className="text-xs text-umd-gray-500 dark:text-slate-400">
              — changes are only saved to the database when you click Submit
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleDiscard}
              className="rounded-lg border border-umd-gray-300 dark:border-slate-500 bg-white dark:bg-slate-700 px-4 py-1.5 text-xs font-semibold text-umd-gray-600 dark:text-slate-300 hover:bg-umd-gray-50 dark:hover:bg-slate-600 transition-colors cursor-pointer"
            >
              Discard
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="rounded-lg bg-uni-primary px-4 py-1.5 text-xs font-bold text-white hover:bg-uni-primary-dark transition-colors cursor-pointer border-none disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Submit Changes'}
            </button>
          </div>
        </div>
      )}

      {/* Submit result message */}
      {submitMessage && (
        <div className={`rounded-lg px-4 py-2.5 text-sm ${
          submitMessage.type === 'success'
            ? 'bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300'
            : 'bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
        }`}>
          {submitMessage.text}
        </div>
      )}

      {/* ── Inventory table ── */}
      <div className="rounded-xl border border-umd-gray-200 dark:border-slate-600 overflow-hidden dark:bg-slate-800">
        {slotsLoading ? (
          <div className="p-12 text-center text-sm text-umd-gray-400 dark:text-slate-500">Loading inventory...</div>
        ) : !slotsData || slotsData.length === 0 ? (
          <div className="p-12 text-center text-sm text-umd-gray-400 dark:text-slate-500">
            {selectedMachineId ? 'No slots found for this machine.' : 'Select a machine to view inventory.'}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-umd-gray-50 dark:bg-slate-700/50 border-b border-umd-gray-200 dark:border-slate-600">
                <th className="px-4 py-2.5 text-left font-semibold text-umd-gray-600 dark:text-slate-300">Slot</th>
                <th className="px-4 py-2.5 text-left font-semibold text-umd-gray-600 dark:text-slate-300">Item</th>
                <th className="px-4 py-2.5 text-left font-semibold text-umd-gray-600 dark:text-slate-300">Category</th>
                <th className="px-4 py-2.5 text-right font-semibold text-umd-gray-600 dark:text-slate-300">Price</th>
                <th className="px-4 py-2.5 text-right font-semibold text-umd-gray-600 dark:text-slate-300">Stock</th>
                <th className="px-4 py-2.5 text-center font-semibold text-umd-gray-600 dark:text-slate-300">Status</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => {
                const displayStock = item.pendingStock !== undefined ? item.pendingStock : item.stock
                const isChanged = item.pendingStock !== undefined
                const isOut = displayStock === 0
                const isLow = displayStock > 0 && displayStock <= 3
                return (
                  <tr
                    key={item.slotId}
                    className={`border-b border-umd-gray-100 dark:border-slate-600 last:border-none ${
                      isChanged ? 'bg-uni-secondary/5 dark:bg-amber-500/5' : isOut ? 'bg-red-50/50 dark:bg-red-900/20' : isLow ? 'bg-amber-50/50 dark:bg-amber-900/10' : ''
                    }`}
                  >
                    <td className="px-4 py-2">
                      <span className="font-mono font-bold text-umd-gray-700 dark:text-slate-300">{item.slotCode}</span>
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{item.emoji}</span>
                        <span className="font-medium text-umd-gray-900 dark:text-slate-100">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2">
                      <span className="rounded-full bg-umd-gray-100 dark:bg-slate-600 px-2 py-0.5 text-xs capitalize text-umd-gray-600 dark:text-slate-300">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right font-mono text-umd-gray-700 dark:text-slate-300">
                      ${item.price.toFixed(2)}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {isChanged && (
                          <span className="text-[10px] text-umd-gray-400 dark:text-slate-500 line-through font-mono">
                            {item.stock}
                          </span>
                        )}
                        <input
                          type="number"
                          min={0}
                          max={99}
                          value={displayStock}
                          onChange={(e) => handleStockChange(item, e.target.value)}
                          className={`
                            w-16 rounded-md border px-2 py-1 text-right text-sm font-mono font-bold outline-none
                            ${isChanged
                              ? 'border-uni-secondary dark:border-amber-500 bg-uni-secondary/10 dark:bg-amber-500/10 text-umd-gray-900 dark:text-slate-100 focus:border-uni-secondary dark:focus:border-amber-400 ring-1 ring-uni-secondary/30'
                              : isOut
                                ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 focus:border-red-500'
                                : isLow
                                  ? 'border-amber-300 dark:border-amber-600 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 focus:border-amber-500'
                                  : 'border-umd-gray-300 dark:border-slate-500 bg-white dark:bg-slate-700 text-umd-gray-900 dark:text-slate-100 focus:border-uni-primary dark:focus:border-amber-400'
                            }
                          `}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-2 text-center">
                      {isChanged ? (
                        <span className="rounded-full bg-uni-secondary/20 dark:bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-umd-gray-700 dark:text-amber-300 uppercase">
                          Changed
                        </span>
                      ) : isOut ? (
                        <span className="rounded-full bg-red-100 dark:bg-red-900/40 px-2 py-0.5 text-[10px] font-bold text-red-700 dark:text-red-300 uppercase">
                          Empty
                        </span>
                      ) : isLow ? (
                        <span className="rounded-full bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300 uppercase">
                          Low
                        </span>
                      ) : (
                        <span className="rounded-full bg-green-100 dark:bg-green-900/40 px-2 py-0.5 text-[10px] font-bold text-green-700 dark:text-green-300 uppercase">
                          OK
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
