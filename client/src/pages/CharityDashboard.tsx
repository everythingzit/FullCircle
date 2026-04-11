import { useState, useEffect, useCallback } from 'react'
import { Shirt, Check, Calendar } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useToast } from '../contexts/ToastContext'
import { CHARITIES } from '../constants/charities'
import { CATEGORY_LABELS, CONDITION_LABELS } from '../constants/listings'
import type { ItemCategory, ItemCondition } from '../types'
import PageWrapper from '../components/layout/PageWrapper'
import Button from '../components/ui/Button'
import styles from './CharityDashboard.module.css'

type PickupStatus = 'pending' | 'scheduled' | 'collected'

type PickupRow = {
  id: string
  status: PickupStatus
  scheduled_date: string | null
  collected_at: string | null
  created_at: string
  listing: {
    id: string
    title: string
    category: string
    size: string
    condition: string
    photo_urls: string[]
    seller: { display_name: string | null } | null
  } | null
}

type Tab = 'all' | PickupStatus

export default function CharityDashboard() {
  const { addToast } = useToast()
  const [charityId, setCharityId] = useState(CHARITIES[0].id)
  const [pickups, setPickups] = useState<PickupRow[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>('all')
  const [scheduling, setScheduling] = useState<Record<string, string>>({})
  const [updating, setUpdating] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('pickups')
      .select(`
        id, status, scheduled_date, collected_at, created_at,
        listing:listings(
          id, title, category, size, condition, photo_urls,
          seller:profiles!seller_id(display_name)
        )
      `)
      .eq('charity_id', charityId)
      .order('created_at', { ascending: false })

    setPickups((data as unknown as PickupRow[]) ?? [])
    setLoading(false)
  }, [charityId])

  useEffect(() => { load() }, [load])

  async function handleSchedule(pickupId: string) {
    const date = scheduling[pickupId]
    if (!date) return
    setUpdating(pickupId)
    const { error } = await supabase
      .from('pickups')
      .update({ status: 'scheduled', scheduled_date: date })
      .eq('id', pickupId)
    setUpdating(null)
    if (error) { addToast('Failed to schedule pickup.', 'error'); return }
    setScheduling(prev => { const n = { ...prev }; delete n[pickupId]; return n })
    addToast('Pickup scheduled.', 'success')
    load()
  }

  async function handleCollect(pickupId: string) {
    setUpdating(pickupId)
    const { error } = await supabase
      .from('pickups')
      .update({ status: 'collected', collected_at: new Date().toISOString() })
      .eq('id', pickupId)
    setUpdating(null)
    if (error) { addToast('Failed to update status.', 'error'); return }
    addToast('Marked as collected.', 'success')
    load()
  }

  const counts = {
    all: pickups.length,
    pending: pickups.filter(p => p.status === 'pending').length,
    scheduled: pickups.filter(p => p.status === 'scheduled').length,
    collected: pickups.filter(p => p.status === 'collected').length,
  }

  const visible = tab === 'all' ? pickups : pickups.filter(p => p.status === tab)
  const charity = CHARITIES.find(c => c.id === charityId)!

  return (
    <PageWrapper>
      <div className={styles.header}>
        <h1 className={styles.heading}>Charity Dashboard</h1>
        <select
          className={styles.charitySelect}
          value={charityId}
          onChange={e => setCharityId(e.target.value)}
        >
          {CHARITIES.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statNum}>{counts.pending}</span>
          <span className={styles.statLabel}>Pending</span>
        </div>
        <div className={styles.statDivider} />
        <div className={styles.stat}>
          <span className={styles.statNum}>{counts.scheduled}</span>
          <span className={styles.statLabel}>Scheduled</span>
        </div>
        <div className={styles.statDivider} />
        <div className={styles.stat}>
          <span className={styles.statNum}>{counts.collected}</span>
          <span className={styles.statLabel}>Collected</span>
        </div>
      </div>

      <div className={styles.tabs}>
        {(['all', 'pending', 'scheduled', 'collected'] as Tab[]).map(t => (
          <button
            key={t}
            className={`${styles.tab} ${tab === t ? styles.tabActive : ''}`}
            onClick={() => setTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
            <span className={styles.tabCount}>{counts[t]}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className={styles.skeletonList}>
          {[1, 2, 3].map(i => <div key={i} className={styles.skeletonRow} />)}
        </div>
      ) : visible.length === 0 ? (
        <div className={styles.empty}>
          <p>No {tab === 'all' ? '' : tab + ' '}items for {charity.name}.</p>
        </div>
      ) : (
        <div className={styles.list}>
          {visible.map(pickup => {
            const item = pickup.listing
            const isScheduling = pickup.id in scheduling

            return (
              <div key={pickup.id} className={styles.row}>
                {/* Photo */}
                <div className={styles.thumb}>
                  {item?.photo_urls?.[0] ? (
                    <img src={item.photo_urls[0]} alt="" className={styles.thumbImg} />
                  ) : (
                    <div className={styles.thumbPlaceholder}>
                      <Shirt size={18} strokeWidth={1.5} />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className={styles.info}>
                  <p className={styles.itemTitle}>{item?.title ?? 'Untitled item'}</p>
                  <p className={styles.itemMeta}>
                    {CATEGORY_LABELS[item?.category as ItemCategory] ?? item?.category}
                    &nbsp;&middot;&nbsp;{item?.size}
                    &nbsp;&middot;&nbsp;{CONDITION_LABELS[item?.condition as ItemCondition] ?? item?.condition}
                  </p>
                  <p className={styles.seller}>
                    From {item?.seller?.display_name ?? 'Unknown'}
                  </p>
                </div>

                {/* Status + action */}
                <div className={styles.actions}>
                  <span className={`${styles.badge} ${styles[`badge_${pickup.status}`]}`}>
                    {pickup.status === 'collected' && <Check size={11} strokeWidth={2.5} />}
                    {pickup.status.charAt(0).toUpperCase() + pickup.status.slice(1)}
                  </span>

                  {pickup.status === 'pending' && !isScheduling && (
                    <button
                      className={styles.actionBtn}
                      onClick={() => setScheduling(prev => ({ ...prev, [pickup.id]: '' }))}
                    >
                      <Calendar size={13} />
                      Schedule
                    </button>
                  )}

                  {pickup.status === 'scheduled' && pickup.scheduled_date && (
                    <span className={styles.scheduledDate}>
                      {new Date(pickup.scheduled_date).toLocaleDateString('en-CA', {
                        month: 'short', day: 'numeric'
                      })}
                    </span>
                  )}

                  {pickup.status === 'scheduled' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={updating === pickup.id}
                      onClick={() => handleCollect(pickup.id)}
                    >
                      Mark collected
                    </Button>
                  )}
                </div>

                {/* Inline schedule form */}
                {isScheduling && (
                  <div className={styles.scheduleForm}>
                    <input
                      type="date"
                      className={styles.dateInput}
                      value={scheduling[pickup.id]}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={e => setScheduling(prev => ({ ...prev, [pickup.id]: e.target.value }))}
                    />
                    <Button
                      size="sm"
                      loading={updating === pickup.id}
                      onClick={() => handleSchedule(pickup.id)}
                      disabled={!scheduling[pickup.id]}
                    >
                      Confirm
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setScheduling(prev => { const n = { ...prev }; delete n[pickup.id]; return n })}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </PageWrapper>
  )
}
