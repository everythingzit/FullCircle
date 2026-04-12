import { Check } from 'lucide-react'
import styles from './PickupTracker.module.css'

type PickupStatus = 'pending' | 'scheduled' | 'collected'
type ListingStatus = 'sold' | 'donated' | 'direct_donated'

interface Props {
  listingStatus: ListingStatus
  pickupStatus: PickupStatus
  scheduledDate: string | null
  charityName: string
}

export default function PickupTracker({ listingStatus, pickupStatus, scheduledDate, charityName }: Props) {
  const endLabel = listingStatus === 'direct_donated'
    ? 'Donated directly'
    : listingStatus === 'sold'
    ? 'Auction won'
    : 'Donated to charity'

  const steps: { label: string; sublabel?: string; done: boolean; active: boolean }[] = [
    {
      label: endLabel,
      done: true,
      active: false,
    },
    {
      label: `Assigned to ${charityName}`,
      done: true,
      active: false,
    },
    {
      label: 'Pickup scheduled',
      sublabel: scheduledDate
        ? new Date(scheduledDate).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })
        : undefined,
      done: pickupStatus === 'scheduled' || pickupStatus === 'collected',
      active: pickupStatus === 'pending',
    },
    {
      label: 'Item collected',
      done: pickupStatus === 'collected',
      active: pickupStatus === 'scheduled',
    },
  ]

  return (
    <div className={styles.wrapper}>
      <p className={styles.heading}>Pickup status</p>
      <div className={styles.track}>
        {steps.map((step, i) => (
          <div key={i} className={styles.step}>
            <div className={styles.dotRow}>
              <div className={`${styles.dot} ${step.done ? styles.done : step.active ? styles.active : ''}`}>
                {step.done && <Check size={10} strokeWidth={3} />}
              </div>
              {i < steps.length - 1 && (
                <div className={`${styles.line} ${step.done ? styles.lineDone : ''}`} />
              )}
            </div>
            <p className={`${styles.label} ${step.done ? styles.labelDone : step.active ? styles.labelActive : ''}`}>
              {step.label}
            </p>
            {step.sublabel && (
              <p className={styles.sublabel}>{step.sublabel}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
