import { useMemo, useEffect } from 'react'
import { Shirt } from 'lucide-react'
import { CHARITIES } from '../../constants/charities'
import { CATEGORY_LABELS, CONDITION_LABELS } from '../../constants/listings'
import { formatPrice, formatPickupDays } from '../../lib/utils'
import type { SellFormState } from './types'
import type { ItemCategory, ItemCondition } from '../../types'
import Button from '../ui/Button'
import styles from './SellStepReview.module.css'

interface Props {
  state: SellFormState
  loading: boolean
  error: string | null
}

export default function SellStepReview({ state, loading, error }: Props) {
  const charity = CHARITIES.find(c => c.id === state.charityId)
  const startingPrice = parseFloat(state.startingPrice) || 0

  const previewUrl = useMemo(
    () => state.photos[0] ? URL.createObjectURL(state.photos[0]) : null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.photos[0]]
  )

  useEffect(() => {
    return () => { if (previewUrl) URL.revokeObjectURL(previewUrl) }
  }, [previewUrl])

  const pickupInfo = state.dropOff
    ? 'I will drop it off'
    : state.pickupDay && state.pickupTimeWindow
    ? `${state.pickupDay.charAt(0).toUpperCase() + state.pickupDay.slice(1)}, ${state.pickupTimeWindow}`
    : state.pickupDay
    ? state.pickupDay.charAt(0).toUpperCase() + state.pickupDay.slice(1)
    : 'Not set'

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <div className={styles.photoArea}>
          {previewUrl ? (
            <img src={previewUrl} alt="" className={styles.photo} />
          ) : (
            <div className={styles.photoPlaceholder}>
              <Shirt size={28} strokeWidth={1.5} />
            </div>
          )}
        </div>

        <div className={styles.info}>
          <h2 className={styles.title}>{state.title}</h2>
          <p className={styles.meta}>
            {CATEGORY_LABELS[state.category as ItemCategory] ?? state.category}
            &nbsp;&middot;&nbsp;
            {state.size}
            &nbsp;&middot;&nbsp;
            {CONDITION_LABELS[state.condition as ItemCondition] ?? state.condition}
          </p>

          <div className={styles.divider} />

          <div className={styles.row}>
            <span className={styles.rowLabel}>Benefiting</span>
            <span className={styles.rowValue}>{charity?.name ?? 'Not selected'}</span>
          </div>
          <div className={styles.row}>
            <span className={styles.rowLabel}>Pickup</span>
            <span className={styles.rowValue}>{pickupInfo}</span>
          </div>
          <div className={styles.row}>
            <span className={styles.rowLabel}>Starting price</span>
            <span className={styles.rowValue}>{formatPrice(startingPrice)}</span>
          </div>
          <div className={styles.row}>
            <span className={styles.rowLabel}>Bidding ends</span>
            <span className={styles.rowValue}>2 hours after publishing</span>
          </div>
        </div>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <Button type="submit" fullWidth size="lg" loading={loading}>
        Publish listing
      </Button>

      <p className={styles.note}>
        If no bids are placed, this item will be donated directly to {charity?.name ?? 'your chosen charity'}.
      </p>
    </div>
  )
}
