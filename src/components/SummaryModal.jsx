import { useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import { jsPDF } from 'jspdf'
import { StaggerContainer } from './AnimatedComponents'

const EXCHANGE_RATES = [
  { code: 'USD', symbol: '$', label: 'US Dollar', rate: 278 },
  { code: 'GBP', symbol: '£', label: 'British Pound', rate: 358 },
  { code: 'EUR', symbol: '€', label: 'Euro', rate: 300 },
]

function formatPKR(amount) {
  return `₨ ${Math.round(amount).toLocaleString('en-US')}`
}

function formatCurrency(amount, symbol) {
  return `${symbol} ${Math.round(amount).toLocaleString('en-US')}`
}

function OverviewRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
      <span className="text-text-muted text-sm">{label}</span>
      <span className="text-text-primary font-medium text-sm">{value}</span>
    </div>
  )
}

function TaxRow({ label, value, isTotal }) {
  return (
    <div className={`flex items-center justify-between py-2.5 ${!isTotal ? 'border-b border-border' : ''}`}>
      <span className={`text-sm ${isTotal ? 'text-text-primary font-semibold' : 'text-text-muted'}`}>{label}</span>
      <span className={`text-sm font-medium ${isTotal ? 'text-primary font-bold' : 'text-text-primary'}`}>{value}</span>
    </div>
  )
}

export default function SummaryModal({ result, onClose }) {
  const modalRef = useRef(null)
  const previousFocusRef = useRef(null)

  const estimatedPrice = result.total
  const transferTax = estimatedPrice * 0.02
  const agencyFee = estimatedPrice * 0.01
  const totalTaxes = transferTax + agencyFee
  const grandTotal = estimatedPrice + totalTaxes

  function pkr(amount) {
    return `Rs. ${Math.round(amount).toLocaleString('en-US')}`
  }

  function downloadPDF() {
    const doc = new jsPDF()
    const pw = doc.internal.pageSize.getWidth()
    const m = 20
    const cw = pw - 2 * m
    let y = m

    const heading = (text, size, color) => {
      doc.setFontSize(size)
      doc.setTextColor(color[0], color[1], color[2])
      doc.text(text, pw / 2, y, { align: 'center' })
    }

    const subheading = (text) => {
      doc.setFontSize(11)
      doc.setTextColor(100, 100, 120)
      doc.text(text, m, y)
    }

    const sectionBox = (title, rows, startY) => {
      const rowH = 7.5
      const h = 10 + rows.length * rowH + 6
      doc.setDrawColor(231, 222, 213)
      doc.setFillColor(243, 237, 230)
      doc.roundedRect(m, startY, cw, h, 2, 2, 'FD')

      doc.setFontSize(11)
      doc.setTextColor(17, 24, 39)
      doc.text(title, m + 5, startY + 8)

      doc.setDrawColor(231, 222, 213)
      doc.line(m + 5, startY + 12, m + cw - 5, startY + 12)

      rows.forEach(([label, value], i) => {
        const ry = startY + 16 + i * rowH
        doc.setFontSize(9.5)
        doc.setTextColor(107, 114, 128)
        doc.text(label, m + 6, ry)
        doc.setFontSize(9.5)
        doc.setTextColor(17, 24, 39)
        doc.text(value, m + cw - 6, ry, { align: 'right' })
      })

      return startY + h + 8
    }

    heading('Property Financial Summary', 18, [180, 83, 9])
    y += 8
    doc.setFontSize(8.5)
    doc.setTextColor(107, 114, 128)
    doc.text(`Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`, pw / 2, y, { align: 'center' })
    y += 4
    doc.setDrawColor(231, 222, 213)
    doc.line(m, y, pw - m, y)
    y += 10

    y = sectionBox('Property Overview', [
      ['City', result.city],
      ['Area (Marla)', String(result.area)],
      ['Bedrooms', String(result.bedrooms)],
      ['Property Age', `${result.age} Years`],
      ['Estimated Price (PKR)', pkr(estimatedPrice)],
    ], y)

    y = sectionBox('Tax Breakdown', [
      ['Transfer Tax (2%)', pkr(transferTax)],
      ['Agency Fee (1%)', pkr(agencyFee)],
      ['Total Taxes', pkr(totalTaxes)],
      ['Grand Total', pkr(grandTotal)],
    ], y)

    const convRows = EXCHANGE_RATES.map(({ code, symbol, label, rate }) => [
      `${code} (${label})`,
      `${symbol} ${Math.round(grandTotal / rate).toLocaleString('en-US')}  @ 1 ${code} = ${pkr(rate)}`,
    ])

    y = sectionBox('Currency Conversion', convRows, y)

    y += 4
    doc.setDrawColor(231, 222, 213)
    doc.line(m, y, pw - m, y)
    y += 6
    doc.setFontSize(8)
    doc.setTextColor(107, 114, 128)
    doc.text('This report is generated for informational purposes only.', pw / 2, y, { align: 'center' })
    y += 4
    doc.text('MCW - Property Valuation Tool', pw / 2, y, { align: 'center' })

    doc.save('property-financial-summary.pdf')
  }

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') onClose()
  }, [onClose])

  const handleOverlayClick = useCallback((e) => {
    if (e.target === e.currentTarget) onClose()
  }, [onClose])

  useEffect(() => {
    previousFocusRef.current = document.activeElement
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    const timer = setTimeout(() => {
      if (modalRef.current) modalRef.current.focus()
    }, 100)

    return () => {
      clearTimeout(timer)
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus()
      }
    }
  }, [handleKeyDown])

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={handleOverlayClick}
    >
      <motion.div
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />

      <motion.div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Property Financial Summary"
        tabIndex={-1}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-border bg-surface backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-black/10 outline-none custom-scroll"
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
      >
        <motion.button
          onClick={onClose}
          whileHover={{ rotate: 90, scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center rounded-xl bg-card hover:bg-hover text-text-muted hover:text-text-primary transition-colors duration-200 border border-border"
          aria-label="Close modal"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </motion.button>

        <div className="mb-10">
          <h2 className="text-2xl font-bold text-text-primary">Property Financial Summary</h2>
          <p className="text-text-muted text-sm mt-2">Financial breakdown of taxes and currency</p>
        </div>

        <StaggerContainer staggerDelay={0.1} className="space-y-8">
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-text-primary">Property Overview</h3>
            </div>
            <OverviewRow label="City" value={result.city} />
            <OverviewRow label="Area (Marla)" value={result.area} />
            <OverviewRow label="Bedrooms" value={result.bedrooms} />
            <OverviewRow label="Property Age" value={`${result.age} Years`} />
            <OverviewRow label="Estimated Price (PKR)" value={formatPKR(estimatedPrice)} />
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-secondary/10 border border-secondary/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-secondary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="1" x2="12" y2="23" />
                  <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-text-primary">Tax Breakdown</h3>
            </div>
            <TaxRow label="Transfer Tax (2%)" value={formatPKR(transferTax)} />
            <TaxRow label="Agency Fee (1%)" value={formatPKR(agencyFee)} />
            <div className="h-px bg-border my-1" />
            <TaxRow label="Total Taxes" value={formatPKR(totalTaxes)} />
            <TaxRow label="Grand Total" value={formatPKR(grandTotal)} isTotal />
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20" />
                  <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-text-primary">Currency Conversion</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {EXCHANGE_RATES.map(({ code, symbol, label, rate }) => (
                <div
                  key={code}
                  className="rounded-xl border border-border bg-surface p-4 text-center hover:bg-hover transition-colors duration-200"
                >
                  <p className="text-xs text-text-muted mb-1.5">{code}</p>
                  <p className="text-xl sm:text-2xl font-bold text-text-primary mb-1">
                    {formatCurrency(grandTotal / rate, symbol)}
                  </p>
                  <p className="text-xs text-text-muted">1 {code} = {formatPKR(rate)}</p>
                </div>
              ))}
            </div>
          </div>
        </StaggerContainer>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="mt-10 flex gap-4"
        >
          <motion.button
            onClick={downloadPDF}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 h-11 rounded-xl bg-primary hover:bg-[#92400e] text-white text-sm font-semibold transition-colors duration-200 border border-primary/30 hover:border-primary/50 flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            Download PDF
          </motion.button>
          <motion.button
            onClick={onClose}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 h-11 rounded-xl bg-card hover:bg-hover text-text-muted hover:text-text-primary text-sm font-semibold transition-colors duration-200 border border-border"
          >
            Close
          </motion.button>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
