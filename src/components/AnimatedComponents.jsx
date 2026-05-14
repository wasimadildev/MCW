import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useReducedMotion } from 'framer-motion'

export function FadeIn({ children, delay = 0, y = 20, duration = 0.5, className = '' }) {
  const prefersReduced = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={prefersReduced ? {} : { opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

export function StaggerContainer({ children, staggerDelay = 0.08, className = '' }) {
  const prefersReduced = useReducedMotion()
  if (prefersReduced) return <div className={className}>{children}</div>
  return (
    <div className={className}>
      {Array.isArray(children)
        ? children.map((child, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * staggerDelay, duration: 0.4, ease: 'easeOut' }}
            >
              {child}
            </motion.div>
          ))
        : children}
    </div>
  )
}

export function ScaleOnFocus({ children, className = '' }) {
  const [focused, setFocused] = useState(false)
  return (
    <motion.div
      className={className}
      animate={{ scale: focused ? 1.02 : 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      {children}
    </motion.div>
  )
}

export function ShakeWrapper({ shake, children, className = '' }) {
  return (
    <motion.div
      className={className}
      animate={shake ? { x: [0, -4, 4, -4, 4, -2, 2, 0] } : {}}
      transition={{ duration: 0.5 }}
    >
      {children}
    </motion.div>
  )
}

export function FloatingLabel({ label, value, focused, required, htmlFor, className = '' }) {
  const isActive = focused || value
  return (
    <motion.label
      htmlFor={htmlFor}
      className={`
        absolute left-10 pointer-events-none z-10 origin-left
        ${className}
      `}
      initial={false}
      animate={{
        y: isActive ? -28 : 0,
        scale: isActive ? 0.8 : 1,
        color: focused
          ? 'var(--color-primary, #B45309)'
          : 'var(--color-text-muted, #6B7280)',
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
    >
      {label}
      {required && <span className="text-primary ml-0.5">*</span>}
    </motion.label>
  )
}

export function Typewriter({ text, speed = 40, className = '' }) {
  const [displayed, setDisplayed] = useState('')
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    if (prefersReduced) {
      setDisplayed(text)
      return
    }
    let i = 0
    setDisplayed('')
    const timer = setInterval(() => {
      i++
      setDisplayed(text.slice(0, i))
      if (i >= text.length) clearInterval(timer)
    }, speed)
    return () => clearInterval(timer)
  }, [text, speed, prefersReduced])

  return (
    <span className={className}>
      {displayed}
      <span className="animate-typewriter-cursor text-primary">|</span>
    </span>
  )
}

export function SparkleEffect({ active, className = '' }) {
  const prefersReduced = useReducedMotion()
  if (prefersReduced || !active) return null

  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: Math.random() * 200 - 100,
    y: Math.random() * -100 - 20,
    size: Math.random() * 6 + 3,
    color: ['#B45309', '#D97706', '#1E3A8A', '#F59E0B'][Math.floor(Math.random() * 4)],
    delay: Math.random() * 0.3,
  }))

  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}>
      <AnimatePresence>
        {particles.map(p => (
          <motion.div
            key={p.id}
            className="absolute"
            style={{ left: '50%', top: '50%' }}
            initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
            animate={{
              x: p.x,
              y: p.y,
              scale: [0, 1.5, 0],
              opacity: [1, 1, 0],
              rotate: [0, 360],
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 1.2,
              delay: p.delay,
              ease: 'easeOut',
            }}
          >
            <div
              style={{
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                borderRadius: Math.random() > 0.5 ? '50%' : '2px',
              }}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export function ProgressBar({ steps = 5, currentStep = 0, labels = [], className = '' }) {
  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-center justify-between mb-2">
        {Array.from({ length: steps }, (_, i) => (
          <div key={i} className="flex flex-col items-center">
            <motion.div
              className={`
                w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                ${i < currentStep
                  ? 'bg-primary text-white'
                  : i === currentStep
                  ? 'bg-primary/20 text-primary border-2 border-primary'
                  : 'bg-card text-text-muted border border-border'
                }
              `}
              animate={i === currentStep ? { scale: [1, 1.15, 1] } : {}}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              {i < currentStep ? (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                i + 1
              )}
            </motion.div>
            {labels[i] && (
              <span className="text-[10px] text-text-muted mt-1 hidden sm:block whitespace-nowrap">
                {labels[i]}
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="relative h-1.5 bg-card rounded-full overflow-hidden -mt-2">
        <motion.div
          className="absolute inset-y-0 left-0 bg-primary rounded-full"
          initial={{ width: '0%' }}
          animate={{ width: `${(currentStep / (steps - 1)) * 100}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}

export function RippleButton({ children, onClick, className = '', disabled = false, ...props }) {
  const [ripples, setRipples] = useState([])
  const btnRef = useRef(null)
  const prefersReduced = useReducedMotion()

  const handleClick = useCallback((e) => {
    if (disabled || !btnRef.current) return
    const rect = btnRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const id = Date.now()
    if (!prefersReduced) {
      setRipples(prev => [...prev, { id, x, y }])
      setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 600)
    }
    onClick?.(e)
  }, [disabled, onClick, prefersReduced])

  return (
    <button
      ref={btnRef}
      className={`relative overflow-hidden ${className}`}
      onClick={handleClick}
      disabled={disabled}
      {...props}
    >
      {children}
      {ripples.map(r => (
        <span
          key={r.id}
          className="absolute rounded-full bg-white/30 pointer-events-none"
          style={{
            left: r.x - 10,
            top: r.y - 10,
            width: 20,
            height: 20,
            animation: 'ripple 0.6s ease-out forwards',
          }}
        />
      ))}
    </button>
  )
}

export function FlipCard({ front, back, flipped, className = '' }) {
  return (
    <div className={`perspective-[1000px] ${className}`} style={{ perspective: '1000px' }}>
      <motion.div
        className="relative w-full"
        style={{ transformStyle: 'preserve-3d', minHeight: '200px' }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.6, type: 'spring', stiffness: 200, damping: 20 }}
      >
        <div
          className="absolute inset-0"
          style={{ backfaceVisibility: 'hidden' }}
        >
          {front}
        </div>
        <div
          className="absolute inset-0"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          {back}
        </div>
      </motion.div>
    </div>
  )
}

export function GlowBorder({ children, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <div
        className="absolute -inset-[1px] rounded-[inherit] opacity-75"
        style={{
          background: 'linear-gradient(90deg, #B45309, #D97706, #1E3A8A, #B45309)',
          backgroundSize: '300% 100%',
          animation: 'gradient-shift 4s ease infinite',
          filter: 'blur(4px)',
          zIndex: -1,
        }}
      />
      {children}
    </div>
  )
}

export function Skeleton({ className = '' }) {
  return (
    <div
      className={`bg-card rounded-xl animate-pulse ${className}`}
      style={{
        background: 'linear-gradient(90deg, var(--color-card, #F3EDE6) 25%, var(--color-hover, #F9F5F0) 50%, var(--color-card, #F3EDE6) 75%)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 2s linear infinite',
      }}
    />
  )
}

export function ParticleField() {
  const canvasRef = useRef(null)
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    if (prefersReduced) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animId
    let mouse = { x: -1000, y: -1000 }

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const particles = Array.from({ length: 40 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      r: Math.random() * 2 + 0.5,
    }))

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const isDark = document.documentElement.classList.contains('dark')
      const color = isDark ? 'rgba(217, 119, 6, 0.3)' : 'rgba(180, 83, 9, 0.2)'

      particles.forEach(p => {
        p.x += p.vx
        p.y += p.vy
        const dx = mouse.x - p.x
        const dy = mouse.y - p.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 150) {
          p.vx += dx / dist * 0.02
          p.vy += dy / dist * 0.02
        }
        p.vx *= 0.99
        p.vy *= 0.99
        if (p.x < 0) p.x = canvas.width
        if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height
        if (p.y > canvas.height) p.y = 0

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = color
        ctx.fill()

        particles.forEach(p2 => {
          const dx2 = p.x - p2.x
          const dy2 = p.y - p2.y
          const d2 = Math.sqrt(dx2 * dx2 + dy2 * dy2)
          if (d2 < 100) {
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.strokeStyle = `rgba(180, 83, 9, ${0.08 * (1 - d2 / 100)})`
            ctx.stroke()
          }
        })
      })
      animId = requestAnimationFrame(draw)
    }
    draw()

    const onMouse = (e) => { mouse.x = e.clientX; mouse.y = e.clientY }
    window.addEventListener('mousemove', onMouse)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouse)
    }
  }, [prefersReduced])

  if (prefersReduced) return null
  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      aria-hidden="true"
    />
  )
}
