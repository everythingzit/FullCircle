import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Tag } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { ListingPreview, ItemCategory } from '../types'
import PageWrapper from '../components/layout/PageWrapper'
import ListingCard from '../components/listings/ListingCard'
import ListingFilters, { type FilterState } from '../components/listings/ListingFilters'
import styles from './Browse.module.css'

const EMPTY_FILTERS: FilterState = { category: '', size: '', charityId: '' }

function SkeletonCard() {
  return <div className={styles.skeleton} aria-hidden="true" />
}

function EmptyState({ filtered }: { filtered: boolean }) {
  return (
    <div className={styles.emptyState}>
      <div className={styles.emptyIcon}>
        <Tag size={28} strokeWidth={1.5} />
      </div>
      <h2 className={styles.emptyHeading}>
        {filtered ? 'No matches' : 'No listings yet'}
      </h2>
      <p className={styles.emptyText}>
        {filtered
          ? 'Try adjusting your filters.'
          : 'Be the first to list a clothing item and support a charity.'}
      </p>
      {!filtered && (
        <Link to="/sell" className={styles.emptyAction}>
          List an item
        </Link>
      )}
    </div>
  )
}

export default function Browse() {
  const [listings, setListings] = useState<ListingPreview[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS)

  useEffect(() => {
    async function load() {
      setLoading(true)
      const { data } = await supabase
        .from('listings')
        .select(`
          id, title, category, size, condition, photo_urls,
          starting_price, current_highest_bid, bid_ends_at, status,
          seller_id, charity_id, description, pickup_day, pickup_time_window, created_at,
          seller:profiles!seller_id(id, display_name, avatar_url),
          charity:charities!charity_id(id, name, logo_url, city)
        `)
        .eq('status', 'active')
        .order('created_at', { ascending: false })

      setListings((data as unknown as ListingPreview[]) ?? [])
      setLoading(false)
    }

    load()
  }, [])

  const filtered = useMemo(() => {
    return listings.filter(l => {
      if (filters.category && l.category !== filters.category) return false
      if (filters.size && l.size !== filters.size) return false
      if (filters.charityId && l.charity_id !== filters.charityId) return false
      return true
    })
  }, [listings, filters])

  const isFiltered = filters.category !== '' || filters.size !== '' || filters.charityId !== ''

  return (
    <PageWrapper>
      <div className={styles.header}>
        <h1 className={styles.heading}>Browse listings</h1>
        <p className={styles.subheading}>Bid on pre-loved clothes. Every sale supports a local charity.</p>
      </div>

      <ListingFilters
        filters={filters}
        onChange={setFilters}
        total={filtered.length}
      />

      {loading ? (
        <div className={styles.grid}>
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState filtered={isFiltered} />
      ) : (
        <div className={styles.grid}>
          {filtered.map(listing => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </PageWrapper>
  )
}
