import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { Pie } from 'react-chartjs-2'

ChartJS.register(ArcElement, Tooltip, Legend)

const chartColors = {
  background: ['rgba(180, 83, 9, 0.8)', 'rgba(30, 58, 138, 0.8)'],
  border: ['rgba(180, 83, 9, 1)', 'rgba(30, 58, 138, 1)'],
  hover: ['rgba(180, 83, 9, 0.95)', 'rgba(30, 58, 138, 0.95)'],
}

export default function PriceChart({ result }) {
  const chartRef = useRef(null)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy()
      }
    }
  }, [])

  const data = {
    labels: ['Land Cost', 'Construction Cost'],
    datasets: [
      {
        data: [result.landCost, result.constructionCost],
        backgroundColor: chartColors.background,
        borderColor: chartColors.border,
        hoverBackgroundColor: chartColors.hover,
        borderWidth: 2,
        hoverBorderWidth: 3,
        hoverOffset: 12,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    aspectRatio: 1,
    cutout: '35%',
    layout: {
      padding: {
        top: 16,
        bottom: 16,
        left: 12,
        right: 12,
      },
    },
    plugins: {
      legend: {
        position: 'bottom',
        align: 'center',
        labels: {
          color: '#6B7280',
          font: { family: 'Inter, sans-serif', size: 13, weight: '500' },
          padding: 16,
          boxWidth: 10,
          usePointStyle: true,
          pointStyle: 'circle',
        },
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleFont: { family: 'Inter, sans-serif', size: 13, weight: '600' },
        titleColor: '#111827',
        bodyFont: { family: 'Inter, sans-serif', size: 12 },
        bodyColor: '#6B7280',
        padding: 14,
        cornerRadius: 12,
        borderColor: '#E7DED5',
        borderWidth: 1,
        caretSize: 8,
        animation: { duration: 300, easing: 'easeOutQuart' },
        callbacks: {
          label: (context) => {
            const total = context.dataset.data.reduce((a, b) => a + b, 0)
            const pct = ((context.parsed / total) * 100).toFixed(1)
            return `PKR ${context.parsed.toLocaleString()} (${pct}%)`
          },
        },
      },
    },
    animation: {
      animateRotate: true,
      duration: 1500,
      easing: 'easeOutQuart',
    },
    onHover: (_, elements) => {
      setHovered(elements.length > 0)
    },
  }

  const pct = ((result.constructionCost / (result.landCost + result.constructionCost)) * 100).toFixed(1)

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-2xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <motion.div
              className="w-2 h-2 rounded-full bg-primary"
              animate={{ scale: hovered ? 1.5 : 1 }}
              transition={{ duration: 0.3 }}
            />
            <h2 className="text-xl font-bold text-text-primary">Cost Distribution</h2>
          </div>
          <p className="text-sm text-text-muted">Land vs Construction breakdown</p>
        </div>
        <motion.div
          className="flex items-center gap-3 text-xs text-text-muted"
          animate={{ opacity: hovered ? 0.6 : 1 }}
        >
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-primary/80" />
            Land {100 - Number(pct)}%
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-secondary/80" />
            Construction {pct}%
          </div>
        </motion.div>
      </div>

      <div className="max-w-xs mx-auto">
        <div className="relative h-[320px] sm:h-[360px] overflow-hidden">
          <Pie ref={chartRef} data={data} options={options} style={{ height: '100%', width: '100%' }} />
          <motion.div
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            animate={{ scale: hovered ? 1.05 : 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          >
        {/* small text that is in center  */}
       <div className="text-center px-2 sm:px-4">
  <p className="text-xs sm:text-sm md:text-base font-bold text-text-primary opacity-40">
    PKR
  </p>

  <p className="text-sm sm:text-lg md:text-sm lg:text-sm font-bold text-text-primary opacity-60 ">
    {result.total.toLocaleString()}
  </p>
</div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}
