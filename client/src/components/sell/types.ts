import type { ItemCategory, ItemCondition } from '../../types'

export interface SellFormState {
  photos: File[]
  title: string
  description: string
  category: ItemCategory | ''
  size: string
  condition: ItemCondition | ''
  startingPrice: string
  charityId: string
  pickupDay: string
  pickupTimeWindow: string
  dropOff: boolean
}

export const SELL_FORM_DEFAULT: SellFormState = {
  photos: [],
  title: '',
  description: '',
  category: '',
  size: '',
  condition: '',
  startingPrice: '0',
  charityId: '',
  pickupDay: '',
  pickupTimeWindow: '',
  dropOff: false,
}

export const TIME_WINDOWS = [
  { value: '9:00 – 12:00',  label: 'Morning (9–12)' },
  { value: '12:00 – 17:00', label: 'Afternoon (12–5)' },
  { value: '17:00 – 20:00', label: 'Evening (5–8)' },
]
