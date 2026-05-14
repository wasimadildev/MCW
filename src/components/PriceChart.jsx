import { useRef, useEffect } from 'react'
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
  background: ['rgba(99, 102, 241, 0.8)', 'rgba(52, 211, 153, 0.8)'],
  border: ['rgba(99, 102, 241, 1)', 'rgba(52, 211, 153, 1)'],
  hover: ['rgba(99, 102, 241, 0.9)', 'rgba(52, 211, 153, 0.9)'],
}

export default function PriceChart({ result }) {
  const chartRef = useRef(null)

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
        hoverOffset: 8,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    cutout: '0%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter, sans-serif', size: 13, weight: '500' },
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleFont: { family: 'Inter, sans-serif', size: 13, weight: '600' },
        bodyFont: { family: 'Inter, sans-serif', size: 12 },
        padding: 12,
        cornerRadius: 12,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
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
      duration: 1200,
      easing: 'easeOutQuart',
    },
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-6 sm:p-8 shadow-2xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-emerald-400" />
            <h2 className="text-xl font-bold text-white">Cost Distribution</h2>
          </div>
          <p className="text-sm text-slate-400">Land vs Construction breakdown</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-indigo-400/80" />
            Land
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400/80" />
            Construction
          </div>
        </div>
      </div>

      <div className="max-w-xs mx-auto">
        <div className="relative">
          <Pie ref={chartRef} data={data} options={options} />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <p className="text-2xl font-bold text-white">PKR</p>
              <p className="text-lg font-bold text-white">{result.total.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
