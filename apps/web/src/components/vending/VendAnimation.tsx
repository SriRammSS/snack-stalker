import { useEffect, useState } from 'react'
import type { SnackItem } from '@/data/snackCatalog'

interface VendAnimationProps {
  snack: SnackItem
  onComplete: () => void
}

export default function VendAnimation({ snack, onComplete }: VendAnimationProps) {
  const [phase, setPhase] = useState<'coil' | 'drop' | 'landed' | 'done'>('coil')

  useEffect(() => {
    // Phase 1: Coil spinning (0.6s)
    const t1 = setTimeout(() => setPhase('drop'), 600)
    // Phase 2: Drop to tray (0.5s)
    const t2 = setTimeout(() => setPhase('landed'), 1100)
    // Phase 3: Show success (1s)
    const t3 = setTimeout(() => setPhase('done'), 2100)
    // Phase 4: Complete
    const t4 = setTimeout(() => onComplete(), 2600)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
      clearTimeout(t4)
    }
  }, [onComplete])

  return (
    <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/70 rounded-xl">
      {/* Coil phase */}
      {phase === 'coil' && (
        <div className="text-center animate-spin-slow">
          <div className="text-5xl mb-3">{snack.emoji}</div>
          <p className="text-sm font-semibold text-amber-400 animate-pulse">
            Dispensing...
          </p>
        </div>
      )}

      {/* Drop phase */}
      {phase === 'drop' && (
        <div className="text-center">
          <div className="text-5xl animate-vend-drop">
            {snack.emoji}
          </div>
        </div>
      )}

      {/* Landed phase */}
      {phase === 'landed' && (
        <div className="text-center animate-scale-in">
          <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-green-600/20 border-2 border-green-500">
            <svg className="h-10 w-10 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="text-lg font-bold text-white">Enjoy your {snack.name}!</p>
          <p className="mt-1 text-sm text-gray-400">Pick it up from the tray below</p>
        </div>
      )}

      {/* Done — fading out */}
      {phase === 'done' && (
        <div className="text-center opacity-0 animate-fade-out">
          <div className="text-5xl">✅</div>
        </div>
      )}
    </div>
  )
}
