import { Check } from 'lucide-react'
import { CHARITIES } from '../../constants/charities'
import { formatPickupDays } from '../../lib/utils'
import { TIME_WINDOWS } from './types'
import type { SellFormState } from './types'
import styles from './SellStepCharity.module.css'

interface Props {
  state: SellFormState
  update: (key: keyof SellFormState, value: unknown) => void
  errors: Partial<Record<keyof SellFormState, string>>
}

export default function SellStepCharity({ state, update, errors }: Props) {
  const selectedCharity = CHARITIES.find(c => c.id === state.charityId)

  function togglePickupDay(day: string) {
    update('pickupDay', state.pickupDay === day ? '' : day)
  }

  return (
    <div className={styles.form}>
      <div>
        <p className={styles.sectionLabel}>Who does this item benefit?</p>
        {errors.charityId && <span className={styles.errorMsg}>{errors.charityId}</span>}
        <div className={styles.charityGrid}>
          {CHARITIES.map(charity => {
            const selected = state.charityId === charity.id
            return (
              <label
                key={charity.id}
                className={[styles.charityCard, selected ? styles.selected : ''].filter(Boolean).join(' ')}
              >
                <input
                  type="radio"
                  name="charity"
                  value={charity.id}
                  checked={selected}
                  onChange={() => {
                    update('charityId', charity.id)
                    update('pickupDay', '')
                    update('pickupTimeWindow', '')
                    update('dropOff', false)
                  }}
                  className={styles.radioHidden}
                />
                <div className={styles.cardCheck}>
                  {selected && <Check size={12} strokeWidth={3} />}
                </div>
                <div className={styles.cardText}>
                  <span className={styles.cardName}>{charity.name}</span>
                  <span className={styles.cardCity}>{charity.city}</span>
                </div>
              </label>
            )
          })}
        </div>
      </div>

      {selectedCharity && (
        <div className={styles.pickupSection}>
          <p className={styles.sectionLabel}>Pickup preference</p>

          <div className={styles.pickupBlock}>
            <p className={styles.pickupSubLabel}>Available days</p>
            <div className={styles.dayPills}>
              {selectedCharity.pickup_days.map(day => (
                <button
                  key={day}
                  type="button"
                  disabled={state.dropOff}
                  className={[
                    styles.dayPill,
                    state.pickupDay === day && !state.dropOff ? styles.dayPillActive : '',
                  ].filter(Boolean).join(' ')}
                  onClick={() => togglePickupDay(day)}
                >
                  {day.charAt(0).toUpperCase() + day.slice(1)}
                </button>
              ))}
            </div>
            {errors.pickupDay && <span className={styles.errorMsg}>{errors.pickupDay}</span>}
          </div>

          {state.pickupDay && !state.dropOff && (
            <div className={styles.pickupBlock}>
              <p className={styles.pickupSubLabel}>Time window</p>
              <div className={styles.timeWindows}>
                {TIME_WINDOWS.map(({ value, label }) => (
                  <label
                    key={value}
                    className={[
                      styles.timeCard,
                      state.pickupTimeWindow === value ? styles.timeCardActive : '',
                    ].filter(Boolean).join(' ')}
                  >
                    <input
                      type="radio"
                      name="timeWindow"
                      value={value}
                      checked={state.pickupTimeWindow === value}
                      onChange={() => update('pickupTimeWindow', value)}
                      className={styles.radioHidden}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          )}

          <label className={styles.dropOffLabel}>
            <input
              type="checkbox"
              checked={state.dropOff}
              onChange={e => {
                update('dropOff', e.target.checked)
                if (e.target.checked) {
                  update('pickupDay', '')
                  update('pickupTimeWindow', '')
                }
              }}
              className={styles.checkbox}
            />
            <span className={styles.dropOffText}>I'll drop it off myself</span>
          </label>
        </div>
      )}
    </div>
  )
}
