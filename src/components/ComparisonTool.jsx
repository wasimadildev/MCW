import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useToast } from '../hooks/useToast'

function MetricRow({ label, values, color = 'text-text-primary' }) {
  const maxVal = Math.max(...values.map(v => Number(v) || 0))
  return (
    <div className="grid grid-cols-[120px_repeat(3,1fr)] gap-2 items-center py-2.5 border-b border-border last:border-0 text-sm">
      <span className="text-text-muted text-xs font-medium">{label}</span>
      {values.map((val, i) => {
        const num = Number(val) || 0
        const pct = maxVal > 0 ? (num / maxVal) * 100 : 0
        return (
          <div key={i} className="relative text-center font-medium overflow-hidden rounded-lg">
            <div
              className="absolute inset-0 bg-primary/10 rounded-lg"
              style={{ width: `${pct}%` }}
            />
            <span className="relative z-10 text-xs text-text-primary">{val}</span>
          </div>
        )
      })}
    </div>
  )
}

export default function ComparisonTool({ currentResult, onClose }) {
  const [saved, setSaved] = useState([])
  const { addToast } = useToast()

  const addToComparison = useCallback(() => {
    if (!currentResult) return
    if (saved.length >= 3) {
      addToast('Maximum 3 properties for comparison', 'error')
      return
    }
    if (saved.some(s => s.timestamp === currentResult.timestamp)) {
      addToast('Property already in comparison', 'info')
      return
    }
    setSaved(prev => [...prev, currentResult])
    addToast('Property added to comparison', 'success')
  }, [currentResult, saved, addToast])

  const removeItem = useCallback((timestamp) => {
    setSaved(prev => prev.filter(s => s.timestamp !== timestamp))
  }, [])

  const allProperties = [...saved]
  const isInComparison = currentResult && saved.some(s => s.timestamp === currentResult.timestamp)

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-secondary/10 border border-secondary/20 flex items-center justify-center">
            <svg className="w-4 h-4 text-secondary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
          </div>
          <h3 className="text-sm font-semibold text-text-primary">
            Property Comparison ({saved.length}/3)
          </h3>
        </div>
        <div className="flex gap-2">
          {currentResult && !isInComparison && saved.length < 3 && (
            <motion.button
              onClick={addToComparison}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="text-xs px-3 py-1.5 rounded-lg bg-primary text-white font-medium"
            >
              + Add Current
            </motion.button>
          )}
        </div>
      </div>

      <AnimatePresence mode="popLayout">
        {saved.length === 0 ? (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xs text-text-muted text-center py-6"
          >
            No properties saved yet. Calculate an estimate and add it here to compare.
          </motion.p>
        ) : (
          <motion.div layout>
            <div className="grid grid-cols-[120px_repeat(3,1fr)] gap-2 mb-1">
              <div />
              {saved.map((s, i) => (
                <div key={s.timestamp} className="relative text-center pb-1">
                  <span className="text-xs font-semibold text-text-primary truncate block">
                    #{i + 1}
                  </span>
                  <motion.button
                    onClick={() => removeItem(s.timestamp)}
                    className="text-[10px] text-text-muted hover:text-rose-500 transition-colors mt-0.5"
                    whileHover={{ scale: 1.1 }}
                  >
                    Remove
                  </motion.button>
                </div>
              ))}
            </div>

            <MetricRow label="City" values={saved.map(s => s.city)} />
            <MetricRow label="Area (Marla)" values={saved.map(s => s.area)} />
            <MetricRow label="Bedrooms" values={saved.map(s => s.bedrooms)} />
            <MetricRow label="Bathrooms" values={saved.map(s => s.bathrooms)} />
            <MetricRow label="Age (Yrs)" values={saved.map(s => s.age)} />
            <MetricRow
              label="Est. Value"
              values={saved.map(s => `PKR ${s.total.toLocaleString()}`)}
              color="text-primary font-bold"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
