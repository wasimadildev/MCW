import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const STORAGE_KEY = 'estimatepro-history'

function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function MiniChart({ data }) {
  const maxVal = Math.max(...data.map(d => d.total))
  const minVal = Math.min(...data.map(d => d.total))
  const range = maxVal - minVal || 1
  const width = 240
  const height = 60
  const padding = 4

  const points = data.map((d, i) => {
    const x = padding + (i / (data.length - 1 || 1)) * (width - 2 * padding)
    const y = height - padding - ((d.total - minVal) / range) * (height - 2 * padding)
    return `${x},${y}`
  }).join(' ')

  const gradientId = 'history-gradient'

  return (
    <svg width={width} height={height} className="w-full" viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B45309" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#B45309" stopOpacity="0" />
        </linearGradient>
      </defs>

      <motion.polyline
        fill="none"
        stroke="#B45309"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        style={{ vectorEffect: 'non-scaling-stroke' }}
      />

      <motion.polygon
        fill={`url(#${gradientId})`}
        points={`${points} ${width - padding},${height - padding} ${padding},${height - padding}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      />

      {data.map((d, i) => {
        const x = padding + (i / (data.length - 1 || 1)) * (width - 2 * padding)
        const y = height - padding - ((d.total - minVal) / range) * (height - 2 * padding)
        return (
          <motion.circle
            key={i}
            cx={x}
            cy={y}
            r="3"
            fill="#B45309"
            stroke="#fff"
            strokeWidth="1.5"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.6 + i * 0.1, type: 'spring', stiffness: 200 }}
          />
        )
      })}
    </svg>
  )
}

export default function PriceHistory({ currentResult }) {
  const [history, setHistory] = useState([])
  const prevTs = useRef(null)

  useEffect(() => {
    setHistory(loadHistory())
  }, [])

  useEffect(() => {
    if (!currentResult || currentResult.timestamp === prevTs.current) return
    prevTs.current = currentResult.timestamp
    setHistory(prev => {
      const next = [currentResult, ...prev].slice(0, 5)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {}
      return next
    })
  }, [currentResult])

  const clearHistory = useCallback(() => {
    setHistory([])
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {}
  }, [])

  return (
    <AnimatePresence>
      {history.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-text-primary">Price History</h3>
                <p className="text-[10px] text-text-muted">Last {history.length} calculation{history.length > 1 ? 's' : ''}</p>
              </div>
            </div>
            <motion.button
              onClick={clearHistory}
              className="text-[11px] text-text-muted hover:text-rose-500 transition-colors px-2 py-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-500/10"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Clear
            </motion.button>
          </div>

          <MiniChart data={history} />

          <div className="flex gap-4 mt-3 pt-3 border-t border-border overflow-x-auto">
            {history.map((h, i) => (
              <motion.div
                key={h.timestamp}
                className="flex-shrink-0 text-center min-w-[70px]"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <p className="text-[10px] text-text-muted">
                  {new Date(h.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </p>
                <p className="text-xs font-bold text-text-primary mt-0.5">
                  PKR {h.total.toLocaleString()}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
