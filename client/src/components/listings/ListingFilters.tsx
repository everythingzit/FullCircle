import { ChevronDown, X } from 'lucide-react'
import type { ItemCategory } from '../../types'
import { CATEGORIES, SIZES } from '../../constants/listings'
import { CHARITIES } from '../../constants/charities'
import styles from './ListingFilters.module.css'

export interface FilterState {
  category: ItemCategory | ''
  size: string
  charityId: string
}

interface ListingFiltersProps {
  filters: FilterState
  onChange: (filters: FilterState) => void
  total: number
}

const EMPTY: FilterState = { category: '', size: '', charityId: '' }

function isActive(filters: FilterState) {
  return filters.category !== '' || filters.size !== '' || filters.charityId !== ''
}

export default function ListingFilters({ filters, onChange, total }: ListingFiltersProps) {
  function set(key: keyof FilterState, value: string) {
    onChange({ ...filters, [key]: value })
  }

  return (
    <div className={styles.bar}>
      <div className={styles.selects}>
        <div className={styles.selectWrapper}>
          <select
            className={styles.select}
            value={filters.category}
            onChange={e => set('category', e.target.value)}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {CATEGORIES.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <ChevronDown size={14} className={styles.chevron} />
        </div>

        <div className={styles.selectWrapper}>
          <select
            className={styles.select}
            value={filters.size}
            onChange={e => set('size', e.target.value)}
            aria-label="Filter by size"
          >
            <option value="">All sizes</option>
            {SIZES.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <ChevronDown size={14} className={styles.chevron} />
        </div>

        <div className={styles.selectWrapper}>
          <select
            className={styles.select}
            value={filters.charityId}
            onChange={e => set('charityId', e.target.value)}
            aria-label="Filter by charity"
          >
            <option value="">All charities</option>
            {CHARITIES.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <ChevronDown size={14} className={styles.chevron} />
        </div>

        {isActive(filters) && (
          <button
            className={styles.clearBtn}
            onClick={() => onChange(EMPTY)}
          >
            <X size={14} />
            Clear
          </button>
        )}
      </div>

      <span className={styles.count}>
        {total} {total === 1 ? 'item' : 'items'}
      </span>
    </div>
  )
}
