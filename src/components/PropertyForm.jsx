import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { calculatePropertyValue } from '../utils/pricing'
import { StaggerContainer, ShakeWrapper, ProgressBar, RippleButton } from './AnimatedComponents'
import CustomSlider from './CustomSlider'

const fieldIcons = {
  city: { d: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z', d2: 'M12 10a3 3 0 100-6 3 3 0 000 6z' },
  area: { d: 'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z', d2: 'M9 22V12h6v10' },
  bedrooms: { d: 'M2 4v16M2 8h18M22 8v12M6 8v12M18 8v12' },
  bathrooms: { d: 'M4 12h16a1 1 0 011 1v3a4 4 0 01-4 4H7a4 4 0 01-4-4v-3a1 1 0 011-1z', d2: 'M6 12V5a2 2 0 012-2h3v2.25' },
}

const stepLabels = ['City', 'Size', 'Bedrooms', 'Bathrooms', 'Age']

export default function PropertyForm({ setResult }) {
  const [formData, setFormData] = useState({
    city: '', area: '', bedrooms: '', bathrooms: '', age: '',
  })
  const [focusedField, setFocusedField] = useState(null)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [progressStep, setProgressStep] = useState(0)
  const [shakeFields, setShakeFields] = useState({})

  const handleChange = useCallback((e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }, [errors])

  const handleSliderChange = useCallback((val) => {
    setFormData(prev => ({ ...prev, age: String(val) }))
    if (errors.age) {
      setErrors(prev => ({ ...prev, age: '' }))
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

    Object.keys(newErrors).forEach(key => {
      setShakeFields(prev => ({ ...prev, [key]: true }))
      setTimeout(() => setShakeFields(prev => ({ ...prev, [key]: false })), 500)
    })

    return Object.keys(newErrors).length === 0
  }, [formData])

  const handleSubmit = useCallback((e) => {
    e.preventDefault()
    if (!validate()) return

    setIsSubmitting(true)
    setProgressStep(0)

    const steps = [1, 2, 3, 4, 5]
    steps.forEach((step, i) => {
      setTimeout(() => setProgressStep(step), i * 300)
    })

    setTimeout(() => {
      const result = calculatePropertyValue({
        area: Number(formData.area),
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
        age: Number(formData.age),
      })
      setResult({ ...formData, age: Number(formData.age), ...result })
      setIsSubmitting(false)
      setProgressStep(0)
    }, 1500)
  }, [formData, setResult, validate])

  const fields = [
    { name: 'city', label: 'City / Area', type: 'text', placeholder: 'e.g. Islamabad', required: true },
    { name: 'area', label: 'Property Size (Marla)', type: 'number', placeholder: 'e.g. 10', suffix: 'Marla', required: true, min: 0 },
    { name: 'bedrooms', label: 'Bedrooms', type: 'number', placeholder: 'e.g. 3', required: true, min: 0 },
    { name: 'bathrooms', label: 'Bathrooms', type: 'number', placeholder: 'e.g. 2', required: true, min: 0 },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-2xl"
    >
      <div className="flex items-center gap-3 mb-6">
        <motion.div
          className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/25"
          animate={{ rotate: [0, -5, 5, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
        >
          <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        </motion.div>
        <div>
          <h2 className="text-xl font-bold text-text-primary">Property Details</h2>
          <p className="text-sm text-text-muted">Fill in the information below</p>
        </div>
      </div>

      <AnimatePresence>
        {isSubmitting && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 overflow-hidden"
          >
            <ProgressBar steps={5} currentStep={progressStep} labels={stepLabels} />
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} noValidate>
        <StaggerContainer staggerDelay={0.07} className="grid sm:grid-cols-2 gap-5">
          {fields.map((field) => {
            const hasError = !!errors[field.name]
            const value = formData[field.name]
            const isFocused = focusedField === field.name
            const icon = fieldIcons[field.name]

            return (
              <div key={field.name} className={field.name === 'city' ? 'sm:col-span-2' : ''}>
                <label htmlFor={`field-${field.name}`} className="block text-sm font-medium text-text-primary mb-1.5">
                  {field.label}
                  {field.required && <span className="text-primary ml-0.5">*</span>}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none z-10">
                    <motion.svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      animate={{
                        color: hasError
                          ? '#fb7185'
                          : isFocused
                          ? 'var(--color-primary, #B45309)'
                          : 'var(--color-text-muted, #6B7280)',
                      }}
                    >
                      <path d={icon.d} />
                      {icon.d2 && <path d={icon.d2} />}
                    </motion.svg>
                  </div>

                  <ShakeWrapper shake={shakeFields[field.name]}>
                    <motion.div
                      animate={{ scale: isFocused ? 1.01 : 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                    >
                      <input
                        id={`field-${field.name}`}
                        name={field.name}
                        type={field.type}
                        value={value}
                        onChange={handleChange}
                        placeholder={field.placeholder}
                        min={field.min}
                        onFocus={() => setFocusedField(field.name)}
                        onBlur={() => setFocusedField(null)}
                        aria-required={field.required}
                        aria-invalid={hasError}
                        aria-describedby={hasError ? `error-${field.name}` : undefined}
                        className={`
                          w-full h-11 pl-10 pr-10
                          bg-card border-2 rounded-xl
                          text-text-primary text-sm placeholder-text-muted
                          outline-none
                          transition-all duration-200
                          ${hasError
                            ? 'border-rose-400 focus:border-rose-400 focus:ring-2 focus:ring-rose-500/20'
                            : 'border-border focus:border-primary focus:ring-2 focus:ring-primary/20'
                          }
                        `}
                      />
                    </motion.div>
                    {field.suffix && (
                      <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
                        <motion.span
                          className="text-xs text-text-muted"
                          animate={{ color: hasError ? '#fb7185' : 'var(--color-text-muted)' }}
                        >
                          {field.suffix}
                        </motion.span>
                      </div>
                    )}
                  </ShakeWrapper>
                </div>

                <AnimatePresence>
                  {hasError && (
                    <motion.p
                      initial={{ opacity: 0, y: -6, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: 'auto' }}
                      exit={{ opacity: 0, y: -6, height: 0 }}
                      id={`error-${field.name}`}
                      className="text-rose-500 text-xs mt-1.5 flex items-center gap-1"
                      role="alert"
                    >
                      <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      {errors[field.name]}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            )
          })}

          <div className="sm:col-span-2">
            <CustomSlider
              value={Number(formData.age) || 0}
              onChange={handleSliderChange}
              min={0}
              max={50}
              label="Property Age"
            />
          </div>
        </StaggerContainer>

        <motion.div
          className="mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <RippleButton
            type="submit"
            disabled={isSubmitting}
            className={`
              w-full h-12 rounded-xl font-semibold text-white text-sm
              bg-primary
              hover:bg-[#92400e]
              active:bg-[#78350f]
              transition-all duration-200
              shadow-lg shadow-primary/25
              hover:shadow-xl hover:shadow-primary/40
              hover:scale-[1.01]
              focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-background
              disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100
              flex items-center justify-center gap-2
            `}
          >
            {isSubmitting ? (
              <>
                <motion.svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </motion.svg>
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
          </RippleButton>
        </motion.div>
      </form>
    </motion.div>
  )
}
