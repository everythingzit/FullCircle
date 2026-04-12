import { useState, useEffect, useRef, useCallback } from 'react'
import { Bell, Zap, Trophy, Package } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { formatTimeAgo } from '../../lib/utils'
import styles from './NotificationBell.module.css'

type Notif = {
  id: string
  type: 'outbid' | 'won' | 'pickup_scheduled'
  message: string
  listingId: string
  createdAt: string
}

const LS_KEY = 'fc_notifs_last_checked'

function getLastChecked(): number {
  return parseInt(localStorage.getItem(LS_KEY) ?? '0', 10)
}

function markChecked() {
  localStorage.setItem(LS_KEY, Date.now().toString())
}

export default function NotificationBell() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [notifs, setNotifs] = useState<Notif[]>([])
  const [unread, setUnread] = useState(0)
  const [loading, setLoading] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)

  const fetchNotifs = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    const result: Notif[] = []

    // 1. Outbid: active listings where I bid but current_highest_bid > my highest bid
    const { data: myBids } = await supabase
      .from('bids')
      .select('listing_id, amount, created_at, listing:listings!inner(id, title, status, current_highest_bid, bid_ends_at)')
      .eq('bidder_id', user.id)

    if (myBids) {
      // Group by listing, get my highest bid per listing
      const byListing = new Map<string, { amount: number; createdAt: string; title: string; status: string; highestBid: number | null; endsAt: string }>()
      for (const b of myBids as unknown as Array<{ listing_id: string; amount: number; created_at: string; listing: { id: string; title: string; status: string; current_highest_bid: number | null; bid_ends_at: string } | null }>) {
        if (!b.listing) continue
        const existing = byListing.get(b.listing_id)
        if (!existing || b.amount > existing.amount) {
          byListing.set(b.listing_id, {
            amount: b.amount,
            createdAt: b.created_at,
            title: b.listing.title,
            status: b.listing.status,
            highestBid: b.listing.current_highest_bid,
            endsAt: b.listing.bid_ends_at,
          })
        }
      }

      for (const [listingId, info] of byListing) {
        const stillActive = info.status === 'active' && new Date(info.endsAt).getTime() > Date.now()
        if (stillActive && info.highestBid != null && info.highestBid > info.amount) {
          result.push({
            id: `outbid-${listingId}`,
            type: 'outbid',
            message: `You've been outbid on "${info.title}"`,
            listingId,
            createdAt: info.createdAt,
          })
        }
        // Won check: sold and my bid = current_highest_bid
        if (info.status === 'sold' && info.highestBid != null && info.highestBid === info.amount) {
          result.push({
            id: `won-${listingId}`,
            type: 'won',
            message: `You won the auction for "${info.title}"`,
            listingId,
            createdAt: info.createdAt,
          })
        }
      }
    }

    // 2. Pickup scheduled for listings I sold — fetch via seller_id on listings
    const { data: myPickups } = await supabase
      .from('pickups')
      .select('listing_id, status, scheduled_date, listing:listings!inner(id, title, seller_id)')
      .eq('status', 'scheduled')

    if (myPickups) {
      for (const p of myPickups as unknown as Array<{ listing_id: string; status: string; scheduled_date: string | null; listing: { id: string; title: string; seller_id: string } | null }>) {
        if (!p.listing || p.listing.seller_id !== user.id) continue
        result.push({
          id: `pickup-${p.listing_id}`,
          type: 'pickup_scheduled',
          message: `Pickup scheduled for "${p.listing.title}"`,
          listingId: p.listing_id,
          createdAt: p.scheduled_date ?? new Date().toISOString(),
        })
      }
    }

    // Sort newest first
    result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    setNotifs(result)

    const lastChecked = getLastChecked()
    const unreadCount = result.filter(n => new Date(n.createdAt).getTime() > lastChecked).length
    setUnread(unreadCount)
    setLoading(false)
  }, [user?.id])

  useEffect(() => { fetchNotifs() }, [fetchNotifs])

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        panelRef.current && !panelRef.current.contains(e.target as Node) &&
        btnRef.current && !btnRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleToggle() {
    if (!open) {
      setOpen(true)
      markChecked()
      setUnread(0)
    } else {
      setOpen(false)
    }
  }

  const iconForType = (type: Notif['type']) => {
    if (type === 'outbid') return <Zap size={14} strokeWidth={2} />
    if (type === 'won') return <Trophy size={14} strokeWidth={2} />
    return <Package size={14} strokeWidth={2} />
  }

  return (
    <div className={styles.wrapper}>
      <button
        ref={btnRef}
        className={styles.bell}
        onClick={handleToggle}
        aria-label={`Notifications${unread > 0 ? ` (${unread} unread)` : ''}`}
      >
        <Bell size={18} strokeWidth={1.75} />
        {unread > 0 && (
          <span className={styles.badge}>{unread > 9 ? '9+' : unread}</span>
        )}
      </button>

      {open && (
        <div ref={panelRef} className={styles.panel}>
          <div className={styles.panelHeader}>
            <span className={styles.panelTitle}>Notifications</span>
          </div>

          {loading ? (
            <div className={styles.loading}>Loading...</div>
          ) : notifs.length === 0 ? (
            <div className={styles.empty}>Nothing here yet.</div>
          ) : (
            <ul className={styles.list}>
              {notifs.map(n => (
                <li key={n.id}>
                  <a
                    href={`/listings/${n.listingId}`}
                    className={`${styles.item} ${styles[`item_${n.type}`]}`}
                    onClick={() => setOpen(false)}
                  >
                    <span className={styles.icon}>{iconForType(n.type)}</span>
                    <span className={styles.itemBody}>
                      <span className={styles.itemMsg}>{n.message}</span>
                      <span className={styles.itemTime}>{formatTimeAgo(n.createdAt)}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
