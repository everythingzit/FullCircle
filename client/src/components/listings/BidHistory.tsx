import { formatPrice, formatTimeAgo } from '../../lib/utils'
import styles from './BidHistory.module.css'

interface Bid {
  id: string
  amount: number
  bidder_id: string
  created_at: string
  bidder: { display_name: string | null } | null
}

interface BidHistoryProps {
  bids: Bid[]
  currentUserId?: string
}

export default function BidHistory({ bids, currentUserId }: BidHistoryProps) {
  const sorted = [...bids].sort((a, b) =>
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  if (sorted.length === 0) {
    return (
      <div className={styles.empty}>
        No bids yet. Be the first.
      </div>
    )
  }

  return (
    <div className={styles.list}>
      {sorted.map((bid, i) => {
        const isYou = bid.bidder_id === currentUserId
        const name = isYou
          ? 'You'
          : (bid.bidder?.display_name || 'Anonymous')

        return (
          <div key={bid.id} className={styles.row}>
            <div className={styles.rowLeft}>
              <div className={styles.avatar}>{(name[0] ?? '?').toUpperCase()}</div>
              <div>
                <span className={styles.bidder}>
                  {name}
                  {i === 0 && <span className={styles.leadBadge}>Leading</span>}
                </span>
                <span className={styles.time}>{formatTimeAgo(bid.created_at)}</span>
              </div>
            </div>
            <span className={styles.amount}>{formatPrice(bid.amount)}</span>
          </div>
        )
      })}
    </div>
  )
}
