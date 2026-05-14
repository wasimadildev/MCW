import { useState, useRef, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'

export default function CustomSlider({ value, onChange, min = 0, max = 50, label = 'Property Age' }) {
  const [isDragging, setIsDragging] = useState(false)
  const trackRef = useRef(null)

  const pct = ((value - min) / (max - min)) * 100

  const getColor = useCallback((val) => {
    if (val <= 5) return 'text-emerald-600'
    if (val <= 15) return 'text-amber-600'
    return 'text-rose-600'
  }, [])

  const getTrackColor = useCallback((val) => {
    if (val <= 5) return 'bg-emerald-400'
    if (val <= 15) return 'bg-amber-400'
    return 'bg-rose-400'
  }, [])

  const handleChange = useCallback((e) => {
    onChange(Number(e.target.value))
  }, [onChange])

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-text-primary">{label}</span>
        <motion.span
          className={`text-sm font-bold ${getColor(value)}`}
          key={value}
          initial={{ scale: 1.3, y: -4 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 15 }}
        >
          {value} {value === 1 ? 'Year' : 'Years'}
        </motion.span>
      </div>

      <div className="relative h-10 flex items-center" ref={trackRef}>
        <div className="absolute inset-x-0 h-1.5 bg-card rounded-full overflow-hidden">
          <motion.div
            className={`absolute inset-y-0 left-0 rounded-full ${getTrackColor(value)}`}
            style={{ width: `${pct}%` }}
            layout
            transition={{ type: 'spring', stiffness: 200, damping: 25 }}
          />
        </div>

        <motion.div
          className={`
            absolute w-9 h-9 rounded-full flex items-center justify-center
            shadow-lg z-10 cursor-grab active:cursor-grabbing
            text-xs font-bold text-white
            ${getColor(value).replace('text-', 'bg-')}
          `}
          style={{ left: `calc(${pct}% - 18px)` }}
          animate={{
            scale: isDragging ? 1.2 : 1,
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          {value}
        </motion.div>

        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={handleChange}
          onMouseDown={() => setIsDragging(true)}
          onMouseUp={() => setIsDragging(false)}
          onTouchStart={() => setIsDragging(true)}
          onTouchEnd={() => setIsDragging(false)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
          aria-label={label}
        />
      </div>
    </div>
  )
}
