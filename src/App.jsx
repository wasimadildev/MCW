import { useState, useCallback, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import PropertyForm from './components/PropertyForm'
import ResultCard from './components/ResultCard'
import PriceChart from './components/PriceChart'
import SummaryModal from './components/SummaryModal'
import ThemeToggle from './components/ThemeToggle'
import ComparisonTool from './components/ComparisonTool'
import PriceHistory from './components/PriceHistory'
import ToastContainer from './components/ToastNotification'
import { FadeIn, Typewriter, ParticleField } from './components/AnimatedComponents'
import { useToast } from './hooks/useToast'

function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <motion.nav
      className={`sticky top-0 z-40 backdrop-blur-xl transition-all duration-300 ${
        scrolled ? 'bg-background/95 shadow-sm' : 'bg-background/80'
      } border-b border-border`}
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <motion.div
          className="flex items-center gap-3"
          whileHover={{ scale: 1.02 }}
        >
          <motion.div
            className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/20"
            animate={{ rotate: [0, -3, 3, 0] }}
            transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
          >
            <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </motion.div>
          <span className="text-lg font-bold tracking-tight">
            <span className="text-text-primary">Estimate</span>
            <span className="text-primary">Pro</span>
          </span>
        </motion.div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1">
            <motion.span
              className="text-xs text-text-muted bg-card px-3 py-1.5 rounded-full border border-border"
              whileHover={{ scale: 1.02 }}
            >
              Real Estate Management & Analytics
            </motion.span>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </motion.nav>
  )
}

function BackgroundBlobs() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10" aria-hidden="true">
      <motion.div
        className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[128px]"
        animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[128px]"
        animate={{ x: [0, -30, 0], y: [0, 20, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[128px]"
        animate={{ scale: [1, 1.1, 1], opacity: [0.15, 0.35, 0.15] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  )
}

function Hero() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="text-center pt-8 pb-4 sm:pt-16 sm:pb-8"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs sm:text-sm font-medium mb-6"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
        </span>
        Real Estate Management & Analytics
      </motion.div>

      <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] mb-5">
        <span className="text-text-primary">Know Your Property&apos;s</span>
        <br />
        <span className="bg-gradient-to-r from-primary to-amber-600 bg-clip-text text-transparent inline-block">
          <Typewriter text="True Worth" speed={60} />
        </span>
      </h1>

      <motion.p
        className="text-base sm:text-lg md:text-xl text-text-muted max-w-2xl mx-auto leading-relaxed"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.6 }}
      >
        Get instant, accurate real estate valuations powered by advanced analytics.
        Make informed decisions with confidence.
      </motion.p>
    </motion.section>
  )
}

export default function App() {
  const [result, setResult] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [showCompare, setShowCompare] = useState(false)
  const { addToast } = useToast()

  const handleResult = useCallback((data) => {
    setResult(data)
    addToast('Property valuation calculated successfully!', 'success')
  }, [addToast])

  const handleCompare = useCallback(() => {
    setShowCompare(true)
  }, [])

  return (
    <div className="min-h-screen bg-background text-text-primary font-sans antialiased selection:bg-primary/20 transition-colors duration-300">
      <ParticleField />
      <BackgroundBlobs />
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-10">
        <FadeIn delay={0.1}>
          <Hero />
        </FadeIn>

        <FadeIn delay={0.2} y={30}>
          <PropertyForm setResult={handleResult} />
        </FadeIn>

        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              key="results-group"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.5, type: 'spring', stiffness: 200, damping: 25 }}
              className="space-y-6 sm:space-y-8"
            >
              <ResultCard
                result={result}
                onOpenModal={() => setShowModal(true)}
                onCompare={handleCompare}
              />
              <PriceChart result={result} />
              <PriceHistory currentResult={result} />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showCompare && result && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <ComparisonTool
                currentResult={result}
                onClose={() => setShowCompare(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <FadeIn delay={0.3}>
          <motion.div className="flex justify-center pt-2 pb-4">
            <motion.button
              onClick={() => setShowModal(true)}
              disabled={!result}
              whileHover={result ? { scale: 1.03 } : {}}
              whileTap={result ? { scale: 0.97 } : {}}
              aria-disabled={!result}
              className={`
                w-full sm:w-auto px-8 h-12 rounded-xl font-medium text-sm
                flex items-center justify-center gap-2.5
                transition-all duration-200
                ${!result
                  ? 'bg-card text-text-muted opacity-50 cursor-not-allowed border border-border'
                  : 'bg-primary text-white shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30'
                }
              `}
            >
              {result && (
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white/75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                </span>
              )}
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              View Detailed Summary
            </motion.button>
          </motion.div>
        </FadeIn>
      </main>

      <footer className="border-t border-border mt-16 sm:mt-24 py-8 text-center">
        <p className="text-xs text-text-muted">
          EstimatePro &copy; {new Date().getFullYear()} &mdash; Premium Real Estate Analytics
        </p>
      </footer>

      <AnimatePresence>
        {showModal && (
          <SummaryModal result={result} onClose={() => setShowModal(false)} />
        )}
      </AnimatePresence>

      <ToastContainer />
    </div>
  )
}
