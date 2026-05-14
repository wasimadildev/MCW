import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'

function AnimatedNumber({ value, duration = 1500 }) {
  const [display, setDisplay] = useState(0)
  const prevVal = useRef(0)
  const raf = useRef(null)

  useEffect(() => {
    const start = prevVal.current
    const diff = value - start
    const startTime = performance.now()

    const tick = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(start + diff * eased))
      if (progress < 1) {
        raf.current = requestAnimationFrame(tick)
      } else {
        prevVal.current = value
      }
    }

    raf.current = requestAnimationFrame(tick)
    return () => { if (raf.current) cancelAnimationFrame(raf.current) }
  }, [value, duration])

  return <span>{display.toLocaleString()}</span>
}

function DetailItem({ label, value, className = '' }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0">
      <span className="text-slate-400 text-sm">{label}</span>
      <span className={`text-white font-medium text-sm ${className}`}>{value}</span>
    </div>
  )
}

function BreakdownItem({ label, value, color }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0">
      <div className="flex items-center gap-2">
        <span className={`w-1.5 h-1.5 rounded-full ${color}`} />
        <span className="text-slate-400 text-sm">{label}</span>
      </div>
      <span className="text-white font-medium text-sm">PKR {value.toLocaleString()}</span>
    </div>
  )
}

export default function ResultCard({ result, onOpenModal }) {
  const confidence = result.age <= 5 && result.bedrooms >= 3 && result.bathrooms >= 2
    ? { label: 'High Confidence', color: 'bg-emerald-400/20 text-emerald-300 border-emerald-400/20' }
    : result.age <= 15
    ? { label: 'Moderate Confidence', color: 'bg-amber-400/20 text-amber-300 border-amber-400/20' }
    : { label: 'Estimated', color: 'bg-slate-400/20 text-slate-300 border-slate-400/20' }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-6 sm:p-8 shadow-2xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/25">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Property Estimation</h2>
            <p className="text-sm text-slate-400">AI-powered pricing result</p>
          </div>
        </div>
        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${confidence.color}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
          {confidence.label}
        </span>
      </div>

      <div className="relative bg-gradient-to-br from-indigo-500/[0.07] to-purple-500/[0.07] rounded-2xl p-6 sm:p-8 mb-6 border border-indigo-500/10 overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.02] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Estimated Property Value</p>
        <div className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
          PKR <AnimatedNumber value={result.total} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white/[0.03] rounded-2xl p-5 border border-white/5">
          <div className="flex items-center gap-2 mb-4">
            <svg className="w-4 h-4 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <h3 className="text-sm font-semibold text-white">Property Details</h3>
          </div>
          <DetailItem label="City" value={result.city} />
          <DetailItem label="Area" value={`${result.area} Marla`} />
          <DetailItem label="Bedrooms" value={result.bedrooms} />
          <DetailItem label="Bathrooms" value={result.bathrooms} />
          <DetailItem label="Property Age" value={`${result.age} Years`} />
        </div>

        <div className="bg-white/[0.03] rounded-2xl p-5 border border-white/5">
          <div className="flex items-center gap-2 mb-4">
            <svg className="w-4 h-4 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
            </svg>
            <h3 className="text-sm font-semibold text-white">Pricing Breakdown</h3>
          </div>
          <BreakdownItem label="Land Cost" value={result.landCost} color="bg-blue-400" />
          <BreakdownItem label="Construction Cost" value={result.constructionCost} color="bg-emerald-400" />
          <BreakdownItem label="Age Deduction" value={Math.round(result.ageDeduction)} color="bg-rose-400" />
          <BreakdownItem label="Bedroom Bonus" value={Math.round(result.bedroomBonus)} color="bg-amber-400" />
          <div className="flex items-center justify-between pt-3 mt-1 border-t border-white/10">
            <span className="text-sm font-semibold text-white">Total</span>
            <span className="text-sm font-bold text-indigo-300">PKR {result.total.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <motion.button
        onClick={onOpenModal}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className="mt-6 w-full h-11 rounded-xl font-medium text-sm text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 hover:bg-indigo-500/20 hover:border-indigo-500/30 transition-all duration-200 flex items-center justify-center gap-2"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />
        </svg>
        View Detailed Summary
      </motion.button>
    </motion.div>
  )
}
