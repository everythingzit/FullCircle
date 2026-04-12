import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Shirt } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { CATEGORY_LABELS } from '../constants/listings'
import { getInitials, formatPrice, formatTimeRemaining } from '../lib/utils'
import type { ItemCategory } from '../types'
import type { Database } from '../types/database'
import PageWrapper from '../components/layout/PageWrapper'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import styles from './Profile.module.css'

type Tab = 'listings' | 'bids' | 'donations' | 'won'

type ListingRow = {
  id: string; title: string; category: string; size: string
  photo_urls: string[]; status: string; bid_ends_at: string
  current_highest_bid: number | null; starting_price: number
}

type BidRow = {
  id: string; amount: number; created_at: string
  listing: { id: string; title: string; photo_urls: string[]; status: string; bid_ends_at: string; current_highest_bid: number | null } | null
}

type DonationRow = {
  id: string; created_at: string
  listing: { id: string; title: string; photo_urls: string[]; category: string; size: string } | null
  charity: { name: string } | null
}

export default function Profile() {
  const { user, profile } = useAuth()
  const { addToast } = useToast()
  const [tab, setTab] = useState<Tab>('listings')
  const [displayName, setDisplayName] = useState(profile?.display_name ?? '')
  const [saving, setSaving] = useState(false)
  const [listings, setListings] = useState<ListingRow[]>([])
  const [bids, setBids] = useState<BidRow[]>([])
  const [donations, setDonations] = useState<DonationRow[]>([])
  const [won, setWon] = useState<ListingRow[]>([])
  const [tabLoading, setTabLoading] = useState(false)

  useEffect(() => {
    if (profile?.display_name) setDisplayName(profile.display_name)
  }, [profile])

  useEffect(() => {
    if (!user) return
    setTabLoading(true)

    if (tab === 'listings') {
      supabase
        .from('listings')
        .select('id, title, category, size, photo_urls, status, bid_ends_at, current_highest_bid, starting_price')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)
        .then(({ data, error }) => {
          if (error) addToast('Failed to load listings.', 'error')
          setListings((data as ListingRow[]) ?? [])
          setTabLoading(false)
        })

    } else if (tab === 'bids') {
      supabase
        .from('bids')
        .select('id, amount, created_at, listing:listings(id, title, photo_urls, status, bid_ends_at, current_highest_bid)')
        .eq('bidder_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)
        .then(({ data, error }) => {
          if (error) addToast('Failed to load bids.', 'error')
          setBids((data as unknown as BidRow[]) ?? [])
          setTabLoading(false)
        })

    } else if (tab === 'donations') {
      supabase
        .from('donations')
        .select('id, created_at, listing:listings(id, title, photo_urls, category, size), charity:charities(name)')
        .eq('donor_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)
        .then(({ data, error }) => {
          if (error) addToast('Failed to load donations.', 'error')
          setDonations((data as unknown as DonationRow[]) ?? [])
          setTabLoading(false)
        })

    } else if (tab === 'won') {
      supabase
        .from('listings')
        .select('id, title, category, size, photo_urls, status, bid_ends_at, current_highest_bid, starting_price')
        .eq('status', 'sold' as Database['public']['Enums']['listing_status'])
        .then(async ({ data: soldListings, error }) => {
          if (error) { addToast('Failed to load won items.', 'error'); setTabLoading(false); return }
          if (!soldListings?.length) { setWon([]); setTabLoading(false); return }
          const ids = (soldListings as ListingRow[]).map(l => l.id)
          const { data: topBids } = await supabase
            .from('bids')
            .select('listing_id, amount, bidder_id')
            .in('listing_id', ids)
            .eq('bidder_id', user.id)
            .order('amount', { ascending: false })
          const wonIds = new Set(topBids?.map(b => b.listing_id) ?? [])
          const wonListings = (soldListings as ListingRow[]).filter(l =>
            wonIds.has(l.id) &&
            topBids?.find(b => b.listing_id === l.id)?.amount === l.current_highest_bid
          )
          setWon(wonListings)
          setTabLoading(false)
        })
    }
  }, [tab, user])

  async function handleSave() {
    if (!user) return
    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update({ display_name: displayName.trim() })
      .eq('id', user.id)
    setSaving(false)
    if (error) { addToast('Failed to save.', 'error'); return }
    addToast('Profile updated.', 'success')
  }

  const initials = getInitials(displayName || profile?.email || '?')

  return (
    <PageWrapper narrow>
      {/* Profile header */}
      <div className={styles.profileHeader}>
        <div className={styles.avatar}>{initials}</div>
        <div className={styles.profileInfo}>
          <p className={styles.profileName}>{profile?.display_name ?? 'Your profile'}</p>
          <p className={styles.profileEmail}>{profile?.email}</p>
        </div>
      </div>

      {/* Edit name */}
      <div className={styles.editCard}>
        <p className={styles.editLabel}>Display name</p>
        <div className={styles.editRow}>
          <Input
            value={displayName}
            onChange={e => setDisplayName(e.target.value)}
            placeholder="Your name"
          />
          <Button onClick={handleSave} loading={saving} disabled={!displayName.trim()}>
            Save
          </Button>
        </div>
      </div>

      {/* Activity tabs */}
      <div className={styles.tabs}>
        {(['listings', 'bids', 'donations', 'won'] as Tab[]).map(t => (
          <button
            key={t}
            className={`${styles.tab} ${tab === t ? styles.tabActive : ''}`}
            onClick={() => setTab(t)}
          >
            {t === 'won' ? 'Won' : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tabLoading ? (
        <div className={styles.skeletonList}>
          {[1, 2, 3].map(i => <div key={i} className={styles.skeletonRow} />)}
        </div>
      ) : (
        <>
          {tab === 'listings' && (
            listings.length === 0
              ? <Empty label="You haven't listed anything yet." cta={{ to: '/sell', label: 'List an item' }} />
              : <div className={styles.cardGrid}>{listings.map(l => <ListingMiniCard key={l.id} listing={l} />)}</div>
          )}
          {tab === 'bids' && (
            bids.length === 0
              ? <Empty label="You haven't placed any bids yet." cta={{ to: '/browse', label: 'Browse listings' }} />
              : <div className={styles.bidList}>{bids.map(b => <BidMiniCard key={b.id} bid={b} userId={user!.id} />)}</div>
          )}
          {tab === 'donations' && (
            donations.length === 0
              ? <Empty label="No donations yet." cta={{ to: '/donate', label: 'Donate an item' }} />
              : <div className={styles.cardGrid}>{donations.map(d => <DonationMiniCard key={d.id} donation={d} />)}</div>
          )}
          {tab === 'won' && (
            won.length === 0
              ? <Empty label="No won auctions yet." cta={{ to: '/browse', label: 'Browse active listings' }} />
              : <div className={styles.cardGrid}>{won.map(l => <ListingMiniCard key={l.id} listing={l} />)}</div>
          )}
        </>
      )}
    </PageWrapper>
  )
}

/* ── Sub-components ── */

function Empty({ label, cta }: { label: string; cta: { to: string; label: string } }) {
  return (
    <div className={styles.empty}>
      <Shirt size={32} strokeWidth={1.25} />
      <p>{label}</p>
      <Link to={cta.to} className={styles.emptyLink}>{cta.label}</Link>
    </div>
  )
}

function ListingMiniCard({ listing }: { listing: ListingRow }) {
  const isActive = listing.status === 'active'
  const ended = !isActive || new Date(listing.bid_ends_at).getTime() < Date.now()
  const price = listing.current_highest_bid ?? listing.starting_price

  return (
    <Link to={`/listings/${listing.id}`} className={styles.miniCard}>
      <div className={styles.miniPhoto}>
        {listing.photo_urls[0]
          ? <img src={listing.photo_urls[0]} alt="" className={styles.miniImg} />
          : <div className={styles.miniPlaceholder}><Shirt size={20} strokeWidth={1.5} /></div>
        }
      </div>
      <div className={styles.miniInfo}>
        <p className={styles.miniTitle}>{listing.title}</p>
        <p className={styles.miniMeta}>
          {CATEGORY_LABELS[listing.category as ItemCategory] ?? listing.category}
          &nbsp;&middot;&nbsp;{listing.size}
        </p>
        <div className={styles.miniFooter}>
          <span className={styles.miniPrice}>{formatPrice(price)}</span>
          <span className={`${styles.statusPill} ${ended ? styles.pillEnded : styles.pillActive}`}>
            {ended ? listing.status.replace('_', ' ') : formatTimeRemaining(listing.bid_ends_at)}
          </span>
        </div>
      </div>
    </Link>
  )
}

function BidMiniCard({ bid, userId: _userId }: { bid: BidRow; userId: string }) {
  const l = bid.listing
  if (!l) return null
  const isLeading = l.current_highest_bid === bid.amount
  const ended = l.status !== 'active' || new Date(l.bid_ends_at).getTime() < Date.now()

  return (
    <Link to={`/listings/${l.id}`} className={styles.bidCard}>
      <div className={styles.miniPhoto}>
        {l.photo_urls?.[0]
          ? <img src={l.photo_urls[0]} alt="" className={styles.miniImg} />
          : <div className={styles.miniPlaceholder}><Shirt size={16} strokeWidth={1.5} /></div>
        }
      </div>
      <div className={styles.miniInfo}>
        <p className={styles.miniTitle}>{l.title}</p>
        <p className={styles.miniMeta}>Your bid: <strong>{formatPrice(bid.amount)}</strong></p>
        <div className={styles.miniFooter}>
          {isLeading
            ? <span className={styles.leadingBadge}>Leading</span>
            : <span className={styles.outbidBadge}>Outbid</span>
          }
          <span className={`${styles.statusPill} ${ended ? styles.pillEnded : styles.pillActive}`}>
            {ended ? 'Ended' : formatTimeRemaining(l.bid_ends_at)}
          </span>
        </div>
      </div>
    </Link>
  )
}

function DonationMiniCard({ donation }: { donation: DonationRow }) {
  const l = donation.listing
  return (
    <div className={styles.miniCard}>
      <div className={styles.miniPhoto}>
        {l?.photo_urls?.[0]
          ? <img src={l.photo_urls[0]} alt="" className={styles.miniImg} />
          : <div className={styles.miniPlaceholder}><Shirt size={20} strokeWidth={1.5} /></div>
        }
      </div>
      <div className={styles.miniInfo}>
        <p className={styles.miniTitle}>{l?.title ?? 'Donated item'}</p>
        <p className={styles.miniMeta}>
          {donation.charity?.name ?? 'Unknown charity'}
        </p>
        <span className={styles.statusPill + ' ' + styles.pillEnded}>Donated</span>
      </div>
    </div>
  )
}
