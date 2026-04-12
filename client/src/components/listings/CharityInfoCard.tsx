import { MapPin, Calendar } from 'lucide-react'
import { formatPickupDays } from '../../lib/utils'
import styles from './CharityInfoCard.module.css'

interface CharityInfoCardProps {
  name: string
  city: string
  pickup_days: string[]
}

export default function CharityInfoCard({ name, city, pickup_days }: CharityInfoCardProps) {
  return (
    <div className={styles.card}>
      <p className={styles.label}>Benefiting</p>
      <p className={styles.name}>{name}</p>
      <div className={styles.meta}>
        <span className={styles.metaItem}>
          <MapPin size={13} />
          {city}
        </span>
        <span className={styles.metaItem}>
          <Calendar size={13} />
          Pickups: {formatPickupDays(pickup_days)}
        </span>
      </div>
    </div>
  )
}
