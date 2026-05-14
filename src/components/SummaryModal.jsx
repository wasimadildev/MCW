import { useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const modalVariants = {
  hidden: { opacity: 0, scale: 0.9, y: 40 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', damping: 25, stiffness: 300 } },
  exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.2 } },
}

function BreakdownRow({ label, value, color }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-0">
      <div className="flex items-center gap-2.5">
        <span className={`w-2 h-2 rounded-full ${color}`} />
        <span className="text-slate-400 text-sm">{label}</span>
      </div>
      <span className="text-white font-medium text-sm">PKR {value.toLocaleString()}</span>
    </div>
  )
}

export default function SummaryModal({ result, onClose }) {
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') onClose()
  }, [onClose])

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [handleKeyDown])

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      variants={overlayVariants}
      initial="hidden"
      animate="visible"
      exit="hidden"
    >
      <motion.div
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Property estimation summary"
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-white/10 bg-slate-900/95 backdrop-blur-xl p-6 sm:p-8 shadow-2xl"
        variants={modalVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          aria-label="Close summary modal"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium mb-3">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20V10" /><path d="M18 20V4" /><path d="M6 20v-4" />
            </svg>
            Summary Report
          </div>
          <h2 className="text-2xl font-bold text-white">Property Valuation</h2>
          <p className="text-slate-400 text-sm mt-1">AI-powered estimate summary</p>
        </div>

        <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-2xl p-5 text-center mb-6 border border-indigo-500/10">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Estimated Value</p>
          <p className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
            PKR {result.total.toLocaleString()}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          {[
            { label: 'City', value: result.city, icon: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z' },
            { label: 'Area', value: `${result.area} Marla`, icon: 'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z' },
            { label: 'Bedrooms', value: result.bedrooms, icon: 'M2 4v16M2 8h18M22 8v12M6 8v12M18 8v12M6 12h12' },
            { label: 'Bathrooms', value: result.bathrooms, icon: 'M4 12h16a1 1 0 011 1v3a4 4 0 01-4 4H7a4 4 0 01-4-4v-3a1 1 0 011-1z' },
            { label: 'Property Age', value: `${result.age} Years`, icon: 'M3 4h18M16 2v4M8 2v4M3 10h18' },
          ].map(({ label, value, icon }) => (
            <div key={label} className="bg-white/[0.03] rounded-xl p-3.5 border border-white/5">
              <svg className="w-3.5 h-3.5 text-indigo-400 mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={icon} />
              </svg>
              <p className="text-xs text-slate-500">{label}</p>
              <p className="text-sm font-semibold text-white mt-0.5">{value}</p>
            </div>
          ))}
        </div>

        <div className="bg-white/[0.03] rounded-2xl p-5 border border-white/5">
          <h3 className="text-sm font-semibold text-white mb-3">Pricing Breakdown</h3>
          <BreakdownRow label="Land Cost" value={result.landCost} color="bg-blue-400" />
          <BreakdownRow label="Construction Cost" value={result.constructionCost} color="bg-emerald-400" />
          <BreakdownRow label="Age Deduction" value={Math.round(result.ageDeduction)} color="bg-rose-400" />
          <BreakdownRow label="Bedroom Bonus" value={Math.round(result.bedroomBonus)} color="bg-amber-400" />
          <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between">
            <span className="text-sm font-semibold text-white">Final Value</span>
            <span className="text-sm font-bold text-indigo-300">PKR {result.total.toLocaleString()}</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
