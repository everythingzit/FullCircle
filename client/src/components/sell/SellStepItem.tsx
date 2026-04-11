import type { SellFormState } from './types'
import { CATEGORIES, SIZES, CONDITION_LABELS } from '../../constants/listings'
import Input from '../ui/Input'
import PhotoUploader from './PhotoUploader'
import styles from './SellStepItem.module.css'

interface Props {
  state: SellFormState
  update: (key: keyof SellFormState, value: unknown) => void
  errors: Partial<Record<keyof SellFormState, string>>
  hidePricing?: boolean
}

export default function SellStepItem({ state, update, errors, hidePricing = false }: Props) {
  return (
    <div className={styles.form}>
      <div className={styles.field}>
        <label className={styles.label}>Photos</label>
        <PhotoUploader
          files={state.photos}
          onChange={files => update('photos', files)}
        />
      </div>

      <Input
        label="Title"
        type="text"
        value={state.title}
        onChange={e => update('title', e.target.value)}
        placeholder="e.g. Vintage Levi's Denim Jacket"
        error={errors.title}
        required
      />

      <div className={styles.field}>
        <label className={styles.label}>Description</label>
        <textarea
          className={[styles.textarea, errors.description ? styles.textareaError : ''].filter(Boolean).join(' ')}
          value={state.description}
          onChange={e => update('description', e.target.value)}
          placeholder="Describe the item — brand, colour, fit, any wear or damage…"
          rows={4}
        />
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label}>Category</label>
          <select
            className={[styles.select, errors.category ? styles.selectError : ''].filter(Boolean).join(' ')}
            value={state.category}
            onChange={e => update('category', e.target.value)}
          >
            <option value="">Select category</option>
            {CATEGORIES.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          {errors.category && <span className={styles.errorMsg}>{errors.category}</span>}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Size</label>
          <select
            className={[styles.select, errors.size ? styles.selectError : ''].filter(Boolean).join(' ')}
            value={state.size}
            onChange={e => update('size', e.target.value)}
          >
            <option value="">Select size</option>
            {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          {errors.size && <span className={styles.errorMsg}>{errors.size}</span>}
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label}>Condition</label>
          <select
            className={[styles.select, errors.condition ? styles.selectError : ''].filter(Boolean).join(' ')}
            value={state.condition}
            onChange={e => update('condition', e.target.value)}
          >
            <option value="">Select condition</option>
            {Object.entries(CONDITION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          {errors.condition && <span className={styles.errorMsg}>{errors.condition}</span>}
        </div>

        {!hidePricing && (
          <div className={styles.field}>
            <label className={styles.label}>Starting price (CAD)</label>
            <div className={styles.priceWrapper}>
              <span className={styles.priceSymbol}>$</span>
              <input
                type="number"
                className={styles.priceInput}
                value={state.startingPrice}
                onChange={e => update('startingPrice', e.target.value)}
                min="0"
                step="0.50"
                placeholder="0"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
