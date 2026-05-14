import { useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import { jsPDF } from 'jspdf'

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
    <div className="flex items-center justify-between py-2.5 border-b border-[#E7DED5] last:border-0">
      <span className="text-[#6B7280] text-sm">{label}</span>
      <span className="text-[#111827] font-medium text-sm">{value}</span>
    </div>
  )
}

function TaxRow({ label, value, isTotal }) {
  return (
    <div className={`flex items-center justify-between py-2.5 ${!isTotal ? 'border-b border-[#E7DED5]' : ''}`}>
      <span className={`text-sm ${isTotal ? 'text-[#111827] font-semibold' : 'text-[#6B7280]'}`}>{label}</span>
      <span className={`text-sm font-medium ${isTotal ? 'text-[#B45309] font-bold' : 'text-[#111827]'}`}>{value}</span>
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
      doc.setDrawColor(210, 210, 220)
      doc.setFillColor(248, 249, 252)
      doc.roundedRect(m, startY, cw, h, 2, 2, 'FD')

      doc.setFontSize(11)
      doc.setTextColor(60, 60, 80)
      doc.text(title, m + 5, startY + 8)

      doc.setDrawColor(220, 220, 230)
      doc.line(m + 5, startY + 12, m + cw - 5, startY + 12)

      rows.forEach(([label, value], i) => {
        const ry = startY + 16 + i * rowH
        doc.setFontSize(9.5)
        doc.setTextColor(120, 120, 140)
        doc.text(label, m + 6, ry)
        doc.setFontSize(9.5)
        doc.setTextColor(40, 40, 50)
        doc.text(value, m + cw - 6, ry, { align: 'right' })
      })

      return startY + h + 8
    }

    heading('Property Financial Summary', 18, [30, 30, 50])
    y += 8
    doc.setFontSize(8.5)
    doc.setTextColor(140, 140, 160)
    doc.text(`Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`, pw / 2, y, { align: 'center' })
    y += 4
    doc.setDrawColor(200, 200, 215)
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
    doc.setDrawColor(200, 200, 215)
    doc.line(m, y, pw - m, y)
    y += 6
    doc.setFontSize(8)
    doc.setTextColor(160, 160, 180)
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
        className="absolute inset-0 bg-[#F6F1EB]/80 backdrop-blur-sm"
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
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#E7DED5] bg-white backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-black/10 outline-none custom-scroll"
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center rounded-xl bg-[#F3EDE6] hover:bg-[#F9F5F0] text-[#6B7280] hover:text-[#111827] transition-all duration-200 border border-[#E7DED5] hover:border-[#E7DED5]"
          aria-label="Close modal"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[#111827]">Property Financial Summary</h2>
          <p className="text-[#6B7280] text-sm mt-1">Financial breakdown of taxes and currency</p>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-[#E7DED5] bg-[#F3EDE6] p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-[#B45309]/10 border border-[#B45309]/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-[#B45309]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-[#111827]">Property Overview</h3>
            </div>
            <OverviewRow label="City" value={result.city} />
            <OverviewRow label="Area (Marla)" value={result.area} />
            <OverviewRow label="Bedrooms" value={result.bedrooms} />
            <OverviewRow label="Property Age" value={`${result.age} Years`} />
            <OverviewRow label="Estimated Price (PKR)" value={formatPKR(estimatedPrice)} />
          </div>

          <div className="rounded-2xl border border-[#E7DED5] bg-[#F3EDE6] p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-[#1E3A8A]/10 border border-[#1E3A8A]/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-[#1E3A8A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="1" x2="12" y2="23" />
                  <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-[#111827]">Tax Breakdown</h3>
            </div>
            <TaxRow label="Transfer Tax (2%)" value={formatPKR(transferTax)} />
            <TaxRow label="Agency Fee (1%)" value={formatPKR(agencyFee)} />
            <div className="h-px bg-[#E7DED5] my-1" />
            <TaxRow label="Total Taxes" value={formatPKR(totalTaxes)} />
            <TaxRow label="Grand Total" value={formatPKR(grandTotal)} isTotal />
          </div>

          <div className="rounded-2xl border border-[#E7DED5] bg-[#F3EDE6] p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-[#B45309]/10 border border-[#B45309]/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-[#B45309]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20" />
                  <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-[#111827]">Currency Conversion</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {EXCHANGE_RATES.map(({ code, symbol, label, rate }) => (
                <div
                  key={code}
                  className="rounded-xl border border-[#E7DED5] bg-white p-4 text-center hover:bg-[#F9F5F0] transition-colors duration-200"
                >
                  <p className="text-xs text-[#6B7280] mb-1.5">{code}</p>
                  <p className="text-xl sm:text-2xl font-bold text-[#111827] mb-1">
                    {formatCurrency(grandTotal / rate, symbol)}
                  </p>
                  <p className="text-xs text-[#6B7280]">1 {code} = {formatPKR(rate)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 flex gap-3">
          <button
            onClick={downloadPDF}
            className="flex-1 h-11 rounded-xl bg-[#B45309] hover:bg-[#92400e] text-white text-sm font-semibold transition-all duration-200 border border-[#B45309]/30 hover:border-[#B45309]/50 flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            Download PDF
          </button>
          <button
            onClick={onClose}
            className="flex-1 h-11 rounded-xl bg-[#F3EDE6] hover:bg-[#F9F5F0] text-[#6B7280] hover:text-[#111827] text-sm font-semibold transition-all duration-200 border border-[#E7DED5] hover:border-[#E7DED5]"
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
