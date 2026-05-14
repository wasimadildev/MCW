import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { calculatePropertyValue } from '../utils/pricing'

const fields = [
  {
    name: 'city', label: 'City / Area', type: 'text', placeholder: 'e.g. Islamabad',
    icon: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z',
    icon2: 'M12 10a3 3 0 100-6 3 3 0 000 6z',
    required: true,
  },
  {
    name: 'area', label: 'Property Size', type: 'number', placeholder: 'e.g. 10',
    suffix: 'Marla',
    icon: 'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z',
    icon2: 'M9 22V12h6v10',
    required: true, min: 0,
  },
  {
    name: 'bedrooms', label: 'Bedrooms', type: 'number', placeholder: 'e.g. 3',
    icon: 'M2 4v16M2 8h18M22 8v12M6 8v12M18 8v12',
    required: true, min: 0,
  },
  {
    name: 'bathrooms', label: 'Bathrooms', type: 'number', placeholder: 'e.g. 2',
    icon: 'M4 12h16a1 1 0 011 1v3a4 4 0 01-4 4H7a4 4 0 01-4-4v-3a1 1 0 011-1z',
    icon2: 'M6 12V5a2 2 0 012-2h3v2.25',
    required: true, min: 0,
  },
  {
    name: 'age', label: 'Property Age', type: 'number', placeholder: 'e.g. 5',
    suffix: 'Years',
    icon: 'M3 4h18M16 2v4M8 2v4M3 10h18',
    required: true, min: 0,
  },
]

export default function PropertyForm({ setResult }) {
  const [formData, setFormData] = useState({
    city: '', area: '', bedrooms: '', bathrooms: '', age: '',
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = useCallback((e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }, [errors])

  const validate = useCallback(() => {
    const newErrors = {}
    if (!formData.city.trim()) newErrors.city = 'City is required'
    if (!formData.area || Number(formData.area) <= 0) newErrors.area = 'Enter a valid area'
    if (!formData.bedrooms || Number(formData.bedrooms) < 0) newErrors.bedrooms = 'Enter valid bedrooms'
    if (!formData.bathrooms || Number(formData.bathrooms) < 0) newErrors.bathrooms = 'Enter valid bathrooms'
    if (formData.age === '' || Number(formData.age) < 0) newErrors.age = 'Enter valid age'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [formData])

  const handleSubmit = useCallback((e) => {
    e.preventDefault()
    if (!validate()) return

    setIsSubmitting(true)

    const result = calculatePropertyValue({
      area: Number(formData.area),
      bedrooms: Number(formData.bedrooms),
      bathrooms: Number(formData.bathrooms),
      age: Number(formData.age),
    })

    setResult({ ...formData, ...result })

    setTimeout(() => setIsSubmitting(false), 400)
  }, [formData, setResult, validate])

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-6 sm:p-8 shadow-2xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
          <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Property Details</h2>
          <p className="text-sm text-slate-400">Fill in the information below</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid sm:grid-cols-2 gap-4">
          {fields.map((field) => {
            const hasError = !!errors[field.name]
            const value = formData[field.name]

            return (
              <div key={field.name} className={field.name === 'city' || field.name === 'age' ? 'sm:col-span-2' : ''}>
                <label htmlFor={`field-${field.name}`} className="block text-sm font-medium text-slate-300 mb-1.5">
                  {field.label}
                  {field.required && <span className="text-rose-400 ml-0.5">*</span>}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <svg className={`w-4 h-4 transition-colors ${hasError ? 'text-rose-400' : 'text-slate-500'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d={field.icon} />
                      {field.icon2 && <path d={field.icon2} />}
                    </svg>
                  </div>
                  <input
                    id={`field-${field.name}`}
                    name={field.name}
                    type={field.type}
                    value={value}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    min={field.min}
                    aria-required={field.required}
                    aria-invalid={hasError}
                    aria-describedby={hasError ? `error-${field.name}` : undefined}
                    className={`
                      w-full h-11 pl-10 pr-10
                      bg-white/[0.06] border rounded-xl
                      text-white text-sm placeholder-slate-500
                      outline-none
                      transition-all duration-200
                      ${hasError
                        ? 'border-rose-500/50 focus:border-rose-400 focus:ring-2 focus:ring-rose-500/20'
                        : 'border-white/10 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20'
                      }
                    `}
                  />
                  {field.suffix && (
                    <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
                      <span className={`text-xs ${hasError ? 'text-rose-400' : 'text-slate-500'}`}>{field.suffix}</span>
                    </div>
                  )}
                </div>
                {hasError && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    id={`error-${field.name}`}
                    className="text-rose-400 text-xs mt-1.5 flex items-center gap-1"
                    role="alert"
                  >
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    {errors[field.name]}
                  </motion.p>
                )}
              </div>
            )
          })}
        </div>

        <motion.button
          type="submit"
          disabled={isSubmitting}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className={`
            mt-6 w-full h-12 rounded-xl font-semibold text-white text-sm
            bg-gradient-to-r from-indigo-600 to-purple-600
            hover:from-indigo-500 hover:to-purple-500
            active:from-indigo-700 active:to-purple-700
            transition-all duration-200
            shadow-lg shadow-indigo-500/25
            hover:shadow-indigo-500/40
            focus:outline-none focus:ring-2 focus:ring-indigo-400/50 focus:ring-offset-2 focus:ring-offset-slate-900
            disabled:opacity-60 disabled:cursor-not-allowed
            flex items-center justify-center gap-2
          `}
        >
          {isSubmitting ? (
            <>
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Calculating...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
              Calculate Estimate
            </>
          )}
        </motion.button>
      </form>
    </div>
  )
}
