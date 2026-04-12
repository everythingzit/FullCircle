import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import {
  SELL_FORM_DEFAULT, AUCTION_DURATION_MS,
  validateStep1, validateStep2,
  type SellFormState, type StepErrors,
} from '../components/sell/types'
import type { ItemCategory, ItemCondition } from '../types'
import PageWrapper from '../components/layout/PageWrapper'
import Button from '../components/ui/Button'
import SellStepItem from '../components/sell/SellStepItem'
import SellStepCharity from '../components/sell/SellStepCharity'
import SellStepReview from '../components/sell/SellStepReview'
import styles from './Sell.module.css'

const STEPS = ['Item details', 'Choose charity', 'Review']

export default function Sell() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<SellFormState>(SELL_FORM_DEFAULT)
  const [errors, setErrors] = useState<StepErrors>({})
  const [publishing, setPublishing] = useState(false)
  const [publishError, setPublishError] = useState<string | null>(null)

  function update(key: keyof SellFormState, value: unknown) {
    setForm(prev => ({ ...prev, [key]: value }))
    setErrors(prev => ({ ...prev, [key]: undefined }))
  }

  function handleNext() {
    const errs = step === 1 ? validateStep1(form) : validateStep2(form)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setErrors({})
    setStep(s => s + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleBack() {
    setStep(s => s - 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!user) return
    setPublishing(true)
    setPublishError(null)

    const photoUrls: string[] = []
    for (const photo of form.photos) {
      const path = `${user.id}/${Date.now()}-${photo.name.replace(/\s+/g, '-')}`
      const { data } = await supabase.storage.from('listing-photos').upload(path, photo)
      if (data) {
        const { data: { publicUrl } } = supabase.storage.from('listing-photos').getPublicUrl(data.path)
        photoUrls.push(publicUrl)
      }
    }

    const bidEndsAt = new Date(Date.now() + AUCTION_DURATION_MS).toISOString()

    const { data, error } = await supabase
      .from('listings')
      .insert({
        seller_id:          user.id,
        charity_id:         form.charityId,
        title:              form.title.trim(),
        description:        form.description.trim(),
        category:           form.category as ItemCategory,
        size:               form.size,
        condition:          form.condition as ItemCondition,
        photo_urls:         photoUrls,
        starting_price:     parseFloat(form.startingPrice) || 0,
        bid_ends_at:        bidEndsAt,
        pickup_day:         form.dropOff ? null : form.pickupDay || null,
        pickup_time_window: form.dropOff ? null : form.pickupTimeWindow || null,
      })
      .select('id')
      .single()

    setPublishing(false)

    if (error || !data) {
      setPublishError('Failed to publish. Please try again.')
      return
    }

    navigate(`/listings/${data.id}`)
  }

  return (
    <PageWrapper narrow>
      <h1 className={styles.heading}>List an item</h1>

      {/* Step indicator */}
      <div className={styles.stepBar}>
        <div
          className={styles.stepProgress}
          style={{ width: `${(step / STEPS.length) * 100}%` }}
        />
      </div>
      <p className={styles.stepLabel}>
        Step {step} of {STEPS.length}: {STEPS[step - 1]}
      </p>

      <form onSubmit={handleSubmit} className={styles.form}>
        {step === 1 && <SellStepItem state={form} update={update} errors={errors} />}
        {step === 2 && <SellStepCharity state={form} update={update} errors={errors} />}
        {step === 3 && <SellStepReview state={form} loading={publishing} error={publishError} />}

        <div className={styles.nav}>
          {step > 1 && (
            <Button type="button" variant="ghost" onClick={handleBack}>
              Back
            </Button>
          )}
          {step < STEPS.length && (
            <Button type="button" onClick={handleNext} className={styles.nextBtn}>
              Continue
            </Button>
          )}
        </div>
      </form>
    </PageWrapper>
  )
}
