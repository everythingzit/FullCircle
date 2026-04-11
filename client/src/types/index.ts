export type UserRole = 'user' | 'charity_rep'

export type ItemCategory =
  | 'tops'
  | 'bottoms'
  | 'dresses'
  | 'outerwear'
  | 'shoes'
  | 'accessories'
  | 'bags'
  | 'other'

export type ItemSize =
  | 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL'
  | 'One Size'
  | '36' | '37' | '38' | '39' | '40' | '41' | '42' | '43' | '44' | '45'

export type ItemCondition =
  | 'new_with_tags'
  | 'like_new'
  | 'good'
  | 'fair'

export type ListingStatus =
  | 'active'
  | 'sold'
  | 'donated'
  | 'direct_donated'

export type PickupStatus =
  | 'pending'
  | 'scheduled'
  | 'collected'

export interface Profile {
  id: string
  email: string
  display_name: string | null
  avatar_url: string | null
  role: UserRole
  created_at: string
}

export interface Charity {
  id: string
  name: string
  description: string
  logo_url: string | null
  city: string
  pickup_days: string[]
  is_active: boolean
}

export interface Listing {
  id: string
  seller_id: string
  charity_id: string
  title: string
  description: string
  category: ItemCategory
  size: ItemSize
  condition: ItemCondition
  photo_urls: string[]
  starting_price: number
  current_highest_bid: number | null
  bid_ends_at: string
  status: ListingStatus
  pickup_day: string | null
  pickup_time_window: string | null
  created_at: string
}

export interface Bid {
  id: string
  listing_id: string
  bidder_id: string
  amount: number
  created_at: string
}

export interface Donation {
  id: string
  listing_id: string
  donor_id: string
  charity_id: string
  created_at: string
}

export interface Pickup {
  id: string
  listing_id: string
  charity_id: string
  status: PickupStatus
  scheduled_date: string | null
  collected_at: string | null
  created_at: string
}
