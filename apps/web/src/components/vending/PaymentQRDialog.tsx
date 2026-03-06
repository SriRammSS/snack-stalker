import { useEffect, useState, useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import type { SnackItem } from '@/data/snackCatalog'

interface PaymentQRDialogProps {
  snack: SnackItem
  buildingName: string
  machineNumber: number
  onPaymentConfirmed: () => void
  onExpired: () => void
}

const TIMEOUT_SECONDS = 10

export default function PaymentQRDialog({
  snack,
  buildingName,
  machineNumber,
  onPaymentConfirmed,
  onExpired,
}: PaymentQRDialogProps) {
  const [secondsLeft, setSecondsLeft] = useState(TIMEOUT_SECONDS)
  const [expired, setExpired] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // QR code payload — simulated payment URL
  const qrPayload = JSON.stringify({
    type: 'SNACK_PAYMENT',
    item: snack.name,
    slot: snack.slotCode,
    price: snack.price,
    location: `${buildingName} — Machine #${machineNumber}`,
    timestamp: new Date().toISOString(),
  })

  // Countdown timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!)
          setExpired(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  // Auto-call onExpired after state updates
  useEffect(() => {
    if (expired) {
      const timeout = setTimeout(onExpired, 2500) // show "failed" for 2.5s then dismiss
      return () => clearTimeout(timeout)
    }
  }, [expired, onExpired])

  // Progress bar percentage
  const progress = (secondsLeft / TIMEOUT_SECONDS) * 100

  if (expired) {
    return (
      <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 rounded-xl">
        <div className="mx-4 w-full max-w-xs rounded-xl bg-gray-900 border border-red-500/40 shadow-2xl overflow-hidden animate-scale-in">
          {/* Header */}
          <div className="bg-red-600 px-5 py-3 text-center">
            <p className="text-sm font-bold text-white uppercase tracking-wide">
              Payment Expired
            </p>
          </div>

          {/* Failure content */}
          <div className="px-5 py-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20">
              <span className="text-4xl">❌</span>
            </div>
            <p className="text-lg font-bold text-white">Vending Failed</p>
            <p className="mt-2 text-sm text-gray-400">
              Payment was not confirmed within {TIMEOUT_SECONDS} seconds.
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Returning to machine...
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 rounded-xl">
      <div className="mx-4 w-full max-w-xs rounded-xl bg-gray-900 border border-uni-secondary/40 shadow-2xl overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="bg-uni-secondary px-5 py-3 text-center">
          <p className="text-sm font-bold text-gray-900 uppercase tracking-wide">
            Scan to Pay
          </p>
        </div>

        {/* QR Code */}
        <div className="px-5 pt-5 pb-3 flex flex-col items-center">
          <div className="rounded-xl bg-white p-3 shadow-lg">
            <QRCodeSVG
              value={qrPayload}
              size={160}
              level="M"
              bgColor="#ffffff"
              fgColor="#1a1a1a"
            />
          </div>

          {/* Item info */}
          <div className="mt-3 text-center">
            <p className="text-sm font-semibold text-white">
              {snack.emoji} {snack.name}
            </p>
            <p className="text-xl font-bold text-green-400 font-mono mt-1">
              ${snack.price.toFixed(2)}
            </p>
          </div>

          {/* Timer */}
          <div className="w-full mt-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-gray-400">Time remaining</span>
              <span className={`text-sm font-bold font-mono ${secondsLeft <= 3 ? 'text-red-400' : 'text-uni-secondary'}`}>
                {secondsLeft}s
              </span>
            </div>
            <div className="h-2 rounded-full bg-gray-700 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ease-linear ${
                  secondsLeft <= 3 ? 'bg-red-500' : 'bg-uni-secondary'
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Payment confirmation question */}
        <div className="px-5 pt-2 pb-4">
          <p className="text-center text-sm font-medium text-gray-300 mb-3">
            Did you complete the payment?
          </p>
          <div className="flex gap-2">
            <button
              onClick={onExpired}
              className="flex-1 rounded-lg border border-gray-600 bg-gray-800 py-2.5 text-sm font-semibold text-gray-300 hover:bg-gray-700 transition-colors cursor-pointer"
            >
              No, Cancel
            </button>
            <button
              onClick={() => {
                if (timerRef.current) clearInterval(timerRef.current)
                onPaymentConfirmed()
              }}
              className="flex-1 rounded-lg bg-green-600 py-2.5 text-sm font-bold text-white hover:bg-green-500 transition-colors cursor-pointer border-none"
            >
              Yes, I Paid
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
