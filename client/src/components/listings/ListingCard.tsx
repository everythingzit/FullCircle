import { Link } from 'react-router-dom'
import { Shirt } from 'lucide-react'
import type { ListingPreview } from '../../types'
import { CONDITION_LABELS } from '../../constants/listings'
import { formatPrice } from '../../lib/utils'
import CountdownTimer from './CountdownTimer'
import styles from './ListingCard.module.css'

interface ListingCardProps {
  listing: ListingPreview
}

function PhotoArea({ urls, title }: { urls: string[]; title: string }) {
  if (urls.length > 0) {
    return (
      <img
        src={urls[0]}
        alt={title}
        className={styles.photo}
        loading="lazy"
      />
    )
  }
  return (
    <div className={styles.photoPlaceholder}>
      <Shirt size={28} strokeWidth={1.5} />
    </div>
  )
}

function isExpiringSoon(endsAt: string) {
  return new Date(endsAt).getTime() - Date.now() < 30 * 60 * 1000
}

export default function ListingCard({ listing }: ListingCardProps) {
  const expiring = isExpiringSoon(listing.bid_ends_at)

  return (
    <Link to={`/listings/${listing.id}`} className={styles.card}>
      <div className={styles.photoArea}>
        <PhotoArea urls={listing.photo_urls} title={listing.title} />
        <span className={[styles.timeBadge, expiring ? styles.timeBadgeUrgent : ''].filter(Boolean).join(' ')}>
          <CountdownTimer endsAt={listing.bid_ends_at} />
        </span>
      </div>

      <div className={styles.body}>
        <span className={styles.charityTag}>{listing.charity.name}</span>

        <h3 className={styles.title}>{listing.title}</h3>

        <p className={styles.meta}>
          {listing.size} &middot; {CONDITION_LABELS[listing.condition as keyof typeof CONDITION_LABELS] ?? listing.condition}
        </p>

        <div className={styles.bidRow}>
          {listing.current_highest_bid != null ? (
            <>
              <span className={styles.bidLabel}>Top bid</span>
              <span className={styles.bidAmount}>
                {formatPrice(listing.current_highest_bid)}
              </span>
            </>
          ) : (
            <>
              <span className={styles.bidLabel}>No bids</span>
              <span className={styles.startingPrice}>
                Starts at {formatPrice(listing.starting_price)}
              </span>
            </>
          )}
        </div>
      </div>
    </Link>
  )
}
