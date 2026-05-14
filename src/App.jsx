import { useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import PropertyForm from './components/PropertyForm'
import ResultCard from './components/ResultCard'
import PriceChart from './components/PriceChart'
import SummaryModal from './components/SummaryModal'

function Navbar() {
  return (
    <nav className="sticky top-0 z-40 backdrop-blur-xl bg-slate-950/80 border-b border-white/[0.06]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight">
            <span className="text-white">Estimate</span>
            <span className="text-indigo-400">Pro</span>
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-1">
          <span className="text-xs text-slate-500 bg-white/[0.04] px-3 py-1.5 rounded-full border border-white/[0.06]">
        Real Estate Management & Analytics
          </span>
        </div>
      </div>
    </nav>
  )
}

function BackgroundBlobs() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10" aria-hidden="true">
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[128px] animate-float-slow" />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-indigo-600/15 rounded-full blur-[128px] animate-float-delayed" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-500/10 rounded-full blur-[128px] animate-glow-pulse" />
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
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs sm:text-sm font-medium mb-6"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
        </span>
        Real Estate Management & Analytics
      </motion.div>

      <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] mb-5">
        <span className="text-white">Know Your Property&apos;s</span>
        <br />
        <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          True Worth
        </span>
      </h1>

      <p className="text-base sm:text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
        Get instant, accurate real estate valuations powered by advanced analytics.
        Make informed decisions with confidence.
      </p>
    </motion.section>
  )
}

export default function App() {
  const [result, setResult] = useState(null)
  const [showModal, setShowModal] = useState(false)

  const handleResult = useCallback((data) => {
    setResult(data)
  }, [])

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans antialiased selection:bg-indigo-500/30">
      <BackgroundBlobs />
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-10">
        <Hero />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <PropertyForm setResult={handleResult} />
        </motion.div>

        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              key="results-group"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6 sm:space-y-8"
            >
              <ResultCard result={result} onOpenModal={() => setShowModal(true)} />
              <PriceChart result={result} />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="flex justify-center pt-2 pb-4"
        >
          <motion.button
            onClick={() => setShowModal(true)}
            disabled={!result}
            whileHover={result ? { scale: 1.02 } : {}}
            whileTap={result ? { scale: 0.98 } : {}}
            aria-disabled={!result}
            className={`
              w-full sm:w-auto px-8 h-12 rounded-xl font-medium text-sm
              flex items-center justify-center gap-2.5
              transition-all duration-200
              ${!result
                ? 'bg-slate-700/50 text-slate-400 opacity-50 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30'
              }
            `}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
            View Detailed Summary
          </motion.button>
        </motion.div>
      </main>

      <footer className="border-t border-white/[0.04] mt-16 sm:mt-24 py-8 text-center">
        <p className="text-xs text-slate-600">
          EstimatePro &copy; {new Date().getFullYear()} &mdash; Premium Real Estate Analytics
        </p>
      </footer>

      <AnimatePresence>
        {showModal && (
          <SummaryModal result={result} onClose={() => setShowModal(false)} />
        )}
      </AnimatePresence>
    </div>
  )
}
