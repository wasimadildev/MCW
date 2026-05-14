import { useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'

const EXCHANGE_RATES = [
  { code: 'USD', symbol: '$', label: 'US Dollar', rate: 278 },
  { code: 'GBP', symbol: '£', label: 'British Pound', rate: 358 },
  { code: 'EUR', symbol: '€', label: 'Euro', rate: 300 },
]

function formatPKR(amount) {
  return `₨ ${Math.round(amount).toLocaleString('en-US')}`
}

function formatCurrency(amount, symbol) {
  return `${symbol} ${Math.round(amount).toLocaleString('en-US')}`
}

function OverviewRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-white/[0.04] last:border-0">
      <span className="text-slate-400 text-sm">{label}</span>
      <span className="text-white font-medium text-sm">{value}</span>
    </div>
  )
}

function TaxRow({ label, value, isTotal }) {
  return (
    <div className={`flex items-center justify-between py-2.5 ${!isTotal ? 'border-b border-white/[0.04]' : ''}`}>
      <span className={`text-sm ${isTotal ? 'text-white font-semibold' : 'text-slate-400'}`}>{label}</span>
      <span className={`text-sm font-medium ${isTotal ? 'text-indigo-300 font-bold' : 'text-white'}`}>{value}</span>
    </div>
  )
}

export default function SummaryModal({ result, onClose }) {
  const modalRef = useRef(null)
  const previousFocusRef = useRef(null)

  const estimatedPrice = result.total
  const transferTax = estimatedPrice * 0.02
  const agencyFee = estimatedPrice * 0.01
  const totalTaxes = transferTax + agencyFee
  const grandTotal = estimatedPrice + totalTaxes

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') onClose()
  }, [onClose])

  const handleOverlayClick = useCallback((e) => {
    if (e.target === e.currentTarget) onClose()
  }, [onClose])

  useEffect(() => {
    previousFocusRef.current = document.activeElement
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    const timer = setTimeout(() => {
      if (modalRef.current) modalRef.current.focus()
    }, 100)

    return () => {
      clearTimeout(timer)
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus()
      }
    }
  }, [handleKeyDown])

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={handleOverlayClick}
    >
      <motion.div
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />

      <motion.div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Property Financial Summary"
        tabIndex={-1}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/[0.08] bg-gradient-to-b from-slate-900 to-slate-900/95 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-black/50 outline-none custom-scroll"
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-500 hover:text-white transition-all duration-200 border border-white/[0.04] hover:border-white/[0.08]"
          aria-label="Close modal"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white">Property Financial Summary</h2>
          <p className="text-slate-400 text-sm mt-1">Financial breakdown of taxes and currency</p>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-white">Property Overview</h3>
            </div>
            <OverviewRow label="City" value={result.city} />
            <OverviewRow label="Area (Marla)" value={result.area} />
            <OverviewRow label="Bedrooms" value={result.bedrooms} />
            <OverviewRow label="Property Age" value={`${result.age} Years`} />
            <OverviewRow label="Estimated Price (PKR)" value={formatPKR(estimatedPrice)} />
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="1" x2="12" y2="23" />
                  <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-white">Tax Breakdown</h3>
            </div>
            <TaxRow label="Transfer Tax (2%)" value={formatPKR(transferTax)} />
            <TaxRow label="Agency Fee (1%)" value={formatPKR(agencyFee)} />
            <div className="h-px bg-white/[0.06] my-1" />
            <TaxRow label="Total Taxes" value={formatPKR(totalTaxes)} />
            <TaxRow label="Grand Total" value={formatPKR(grandTotal)} isTotal />
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20" />
                  <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-white">Currency Conversion</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {EXCHANGE_RATES.map(({ code, symbol, label, rate }) => (
                <div
                  key={code}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center hover:bg-white/[0.04] transition-colors duration-200"
                >
                  <p className="text-xs text-slate-500 mb-1.5">{code}</p>
                  <p className="text-xl sm:text-2xl font-bold text-white mb-1">
                    {formatCurrency(grandTotal / rate, symbol)}
                  </p>
                  <p className="text-xs text-slate-500">1 {code} = {formatPKR(rate)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
