import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Shirt, User } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { CONDITION_LABELS, CATEGORY_LABELS } from '../constants/listings'
import type { ItemCategory, ItemCondition, ListingStatus } from '../types'
import PageWrapper from '../components/layout/PageWrapper'
import CharityInfoCard from '../components/listings/CharityInfoCard'
import BidSection from '../components/listings/BidSection'
import BidHistory from '../components/listings/BidHistory'
import PickupTracker from '../components/listings/PickupTracker'
import styles from './ListingDetail.module.css'

type DetailListing = {
  id: string
  title: string
  description: string
  category: ItemCategory
  size: string
  condition: ItemCondition
  photo_urls: string[]
  starting_price: number
  current_highest_bid: number | null
  bid_ends_at: string
  status: ListingStatus
  seller_id: string
  created_at: string
  seller: { id: string; display_name: string | null; avatar_url: string | null }
  charity: { id: string; name: string; logo_url: string | null; city: string; pickup_days: string[] }
  bids: Array<{
    id: string
    amount: number
    bidder_id: string
    created_at: string
    bidder: { display_name: string | null } | null
  }>
}

export default function ListingDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { addToast } = useToast()
  const [listing, setListing] = useState<DetailListing | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const listingRef = useRef<DetailListing | null>(null)
  const [pickup, setPickup] = useState<{
    status: 'pending' | 'scheduled' | 'collected'
    scheduled_date: string | null
    collected_at: string | null
  } | null>(null)

  const load = useCallback(async () => {
    if (!id) return
    const { data, error } = await supabase
      .from('listings')
      .select(`
        id, title, description, category, size, condition, photo_urls,
        starting_price, current_highest_bid, bid_ends_at, status,
        seller_id, created_at,
        seller:profiles!seller_id(id, display_name, avatar_url),
        charity:charities!charity_id(id, name, logo_url, city, pickup_days),
        bids(id, amount, bidder_id, created_at, bidder:profiles!bidder_id(display_name))
      `)
      .eq('id', id)
      .single()

    if (error || !data) {
      setNotFound(true)
    } else {
      const detail = data as unknown as DetailListing
      setListing(detail)
      listingRef.current = detail
    }
    setLoading(false)
  }, [id])

  useEffect(() => { load() }, [load])

  // Realtime: listen for new bids on this listing
  useEffect(() => {
    if (!id) return
    const channel = supabase
      .channel(`bids:listing:${id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'bids', filter: `listing_id=eq.${id}` },
        (payload) => {
          const incoming = payload.new as { bidder_id: string; amount: number }
          // Outbid check: if current user had a bid and someone else just outbid them
          if (user && incoming.bidder_id !== user.id) {
            const prev = listingRef.current
            const hadBid = prev?.bids.some(b => b.bidder_id === user.id) ?? false
            if (hadBid) addToast("You've been outbid!", 'warning')
          }
          load()
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [id, user, load, addToast])

  const handleExpire = useCallback(async () => {
    if (!id) return
    await supabase.rpc('finalize_listing', { p_listing_id: id })
    load()
  }, [id, load])

  // Fetch pickup record once listing has ended
  useEffect(() => {
    if (!listing || listing.status === 'active') return
    supabase
      .from('pickups')
      .select('status, scheduled_date, collected_at')
      .eq('listing_id', listing.id)
      .maybeSingle()
      .then(({ data }) => setPickup(data as typeof pickup))
  }, [listing])

  if (loading) return <ListingDetailSkeleton />

  if (notFound || !listing) {
    return (
      <PageWrapper narrow>
        <div className={styles.notFound}>
          <h1>Listing not found</h1>
          <Link to="/browse" className={styles.backLink}>Back to browse</Link>
        </div>
      </PageWrapper>
    )
  }

  const ended = listing.status !== 'active' ||
    new Date(listing.bid_ends_at).getTime() < Date.now()

  return (
    <PageWrapper>
      <Link to="/browse" className={styles.back}>
        <ArrowLeft size={16} />
        Browse
      </Link>

      <div className={styles.layout}>
        {/* Left — photo */}
        <div className={styles.photoCol}>
          <div className={styles.photoArea}>
            {listing.photo_urls.length > 0 ? (
              <img
                src={listing.photo_urls[0]}
                alt={listing.title}
                className={styles.photo}
              />
            ) : (
              <div className={styles.photoPlaceholder}>
                <Shirt size={48} strokeWidth={1.25} />
              </div>
            )}
          </div>
        </div>

        {/* Right — details */}
        <div className={styles.detailCol}>
          <div className={styles.badges}>
            <span className={styles.categoryBadge}>
              {CATEGORY_LABELS[listing.category] ?? listing.category}
            </span>
            {ended && <span className={styles.endedBadge}>Ended</span>}
          </div>

          <h1 className={styles.title}>{listing.title}</h1>

          <p className={styles.meta}>
            Size {listing.size} &nbsp;&middot;&nbsp;
            {CONDITION_LABELS[listing.condition] ?? listing.condition}
          </p>

          <CharityInfoCard
            name={listing.charity.name}
            city={listing.charity.city}
            pickup_days={listing.charity.pickup_days}
          />

          <BidSection
            listingId={listing.id}
            startingPrice={listing.starting_price}
            currentHighestBid={listing.current_highest_bid}
            bidEndsAt={listing.bid_ends_at}
            sellerId={listing.seller_id}
            charityName={listing.charity.name}
            ended={ended}
            onBidPlaced={load}
            onDonateDirectly={() => navigate('/browse')}
            onExpire={handleExpire}
          />

          {ended && pickup && listing.status !== 'active' && (
            <PickupTracker
              listingStatus={listing.status as 'sold' | 'donated' | 'direct_donated'}
              pickupStatus={pickup.status}
              scheduledDate={pickup.scheduled_date}
              charityName={listing.charity.name}
            />
          )}

          <div className={styles.seller}>
            <div className={styles.sellerAvatar}>
              <User size={14} />
            </div>
            <span className={styles.sellerName}>
              Listed by {listing.seller.display_name ?? 'Anonymous'}
            </span>
          </div>
        </div>
      </div>

      {/* Description + bid history below the fold */}
      <div className={styles.lower}>
        <div className={styles.description}>
          <h2 className={styles.sectionHeading}>About this item</h2>
          <p className={styles.descriptionText}>{listing.description}</p>
        </div>

        <div className={styles.history}>
          <h2 className={styles.sectionHeading}>
            Bid history
            {listing.bids.length > 0 && (
              <span className={styles.bidCount}>{listing.bids.length}</span>
            )}
          </h2>
          <BidHistory bids={listing.bids} currentUserId={user?.id} />
        </div>
      </div>
    </PageWrapper>
  )
}

function ListingDetailSkeleton() {
  return (
    <PageWrapper>
      <div className={styles.layout}>
        <div className={styles.photoCol}>
          <div className={`${styles.photoArea} ${styles.skeletonBlock}`} />
        </div>
        <div className={styles.detailCol}>
          <div className={`${styles.skeletonBlock} ${styles.skeletonTitle}`} />
          <div className={`${styles.skeletonBlock} ${styles.skeletonMeta}`} />
          <div className={`${styles.skeletonBlock} ${styles.skeletonCard}`} />
          <div className={`${styles.skeletonBlock} ${styles.skeletonBid}`} />
        </div>
      </div>
    </PageWrapper>
  )
}
