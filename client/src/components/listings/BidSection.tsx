import { useState } from 'react'
import { Clock } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { formatPrice } from '../../lib/utils'
import { useAuth } from '../../contexts/AuthContext'
import CountdownTimer from './CountdownTimer'
import Button from '../ui/Button'
import styles from './BidSection.module.css'

interface BidSectionProps {
  listingId: string
  startingPrice: number
  currentHighestBid: number | null
  bidEndsAt: string
  sellerId: string
  charityName: string
  onBidPlaced: () => void
  onDonateDirectly: () => void
  onExpire?: () => void
  ended: boolean
}

export default function BidSection({
  listingId,
  startingPrice,
  currentHighestBid,
  bidEndsAt,
  sellerId,
  charityName,
  onBidPlaced,
  onDonateDirectly,
  onExpire,
  ended,
}: BidSectionProps) {
  const { user } = useAuth()
  const [amount, setAmount] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [confirmDonate, setConfirmDonate] = useState(false)
  const [donateLoading, setDonateLoading] = useState(false)

  const minBid = (currentHighestBid ?? startingPrice) + 1
  const isSeller = user?.id === sellerId

  async function handleBid(e: React.FormEvent) {
    e.preventDefault()
    if (!user) return

    const parsed = parseFloat(amount)
    if (isNaN(parsed) || parsed < minBid) {
      setError(`Minimum bid is ${formatPrice(minBid)}`)
      return
    }

    setError(null)
    setLoading(true)

    const { error } = await supabase.rpc('place_bid', {
      p_listing_id: listingId,
      p_bidder_id: user.id,
      p_amount: parsed,
    })

    setLoading(false)

    if (error) {
      const msg = error.message?.toLowerCase() ?? ''
      if (msg.includes('outbid') || msg.includes('higher')) {
        setError('Someone just outbid you. Refresh to see the latest price.')
      } else if (msg.includes('ended') || msg.includes('closed')) {
        setError('Bidding has ended for this listing.')
      } else {
        setError('Could not place bid. Please try again.')
      }
      return
    }

    setSuccess(true)
    setAmount('')
    setTimeout(() => setSuccess(false), 3000)
    onBidPlaced()
  }

  async function handleDonateDirectly() {
    if (!user) return
    setDonateLoading(true)

    const { error } = await supabase.rpc('donate_direct', {
      p_listing_id: listingId,
    })

    setDonateLoading(false)

    if (error) {
      setConfirmDonate(false)
      return
    }

    onDonateDirectly()
  }

  return (
    <div className={styles.section}>
      <div className={styles.countdown}>
        <Clock size={15} />
        <CountdownTimer endsAt={bidEndsAt} className={styles.countdownText} onExpire={onExpire} />
      </div>

      <div className={styles.currentBid}>
        {currentHighestBid != null ? (
          <>
            <span className={styles.bidLabel}>Current bid</span>
            <span className={styles.bidAmount}>{formatPrice(currentHighestBid)}</span>
          </>
        ) : (
          <>
            <span className={styles.bidLabel}>Starting price</span>
            <span className={styles.bidAmount}>{formatPrice(startingPrice)}</span>
            <span className={styles.noBids}>No bids yet</span>
          </>
        )}
      </div>

      {!ended && !isSeller && user && (
        <form onSubmit={handleBid} className={styles.bidForm}>
          <div className={styles.inputRow}>
            <div className={styles.inputWrapper}>
              <span className={styles.currencySymbol}>$</span>
              <input
                type="number"
                className={styles.input}
                value={amount}
                onChange={e => { setAmount(e.target.value); setError(null) }}
                placeholder={minBid.toFixed(2)}
                min={minBid}
                step="0.01"
                required
              />
            </div>
            <Button type="submit" loading={loading} className={styles.bidBtn}>
              Place bid
            </Button>
          </div>
          {error && <p className={styles.error}>{error}</p>}
          {success && <p className={styles.successMsg}>Bid placed successfully.</p>}
          <p className={styles.hint}>Minimum bid: {formatPrice(minBid)}</p>
        </form>
      )}

      {!ended && !isSeller && !user && (
        <p className={styles.authPrompt}>
          <a href="/login" className={styles.authLink}>Sign in</a> to place a bid.
        </p>
      )}

      {!ended && isSeller && (
        <div className={styles.donateArea}>
          {!confirmDonate ? (
            <button className={styles.donateLink} onClick={() => setConfirmDonate(true)}>
              Donate directly to {charityName} instead
            </button>
          ) : (
            <div className={styles.confirmBox}>
              <p className={styles.confirmText}>
                This will skip bidding and donate the item directly to {charityName}.
              </p>
              <div className={styles.confirmActions}>
                <Button
                  variant="secondary"
                  size="sm"
                  loading={donateLoading}
                  onClick={handleDonateDirectly}
                >
                  Confirm donation
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDonate(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {ended && (
        <div className={styles.endedBanner}>
          Bidding has ended.
        </div>
      )}
    </div>
  )
}
