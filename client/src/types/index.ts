import type { Database } from './database'

type Tables = Database['public']['Tables']
type Enums  = Database['public']['Enums']

// Row types (what you get back from a SELECT)
export type Profile  = Tables['profiles']['Row']
export type Charity  = Tables['charities']['Row']
export type Listing  = Tables['listings']['Row']
export type Bid      = Tables['bids']['Row']
export type Donation = Tables['donations']['Row']
export type Pickup   = Tables['pickups']['Row']

// Insert types (what you send on INSERT)
export type InsertProfile  = Tables['profiles']['Insert']
export type InsertCharity  = Tables['charities']['Insert']
export type InsertListing  = Tables['listings']['Insert']
export type InsertBid      = Tables['bids']['Insert']
export type InsertDonation = Tables['donations']['Insert']
export type InsertPickup   = Tables['pickups']['Insert']

// Update types (what you send on UPDATE)
export type UpdateProfile = Tables['profiles']['Update']
export type UpdateListing = Tables['listings']['Update']
export type UpdatePickup  = Tables['pickups']['Update']

// Enum types
export type UserRole      = Enums['user_role']
export type ItemCategory  = Enums['item_category']
export type ItemCondition = Enums['item_condition']
export type ListingStatus = Enums['listing_status']
export type PickupStatus  = Enums['pickup_status']

// Item sizes (not a DB enum — stored as text)
export type ItemSize =
  | 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL'
  | 'One Size'
  | '36' | '37' | '38' | '39' | '40' | '41' | '42' | '43' | '44' | '45'

// Listing card shape (browse page — no bids needed)
export type ListingPreview = Listing & {
  seller: Pick<Profile, 'id' | 'display_name' | 'avatar_url'>
  charity: Pick<Charity, 'id' | 'name' | 'logo_url' | 'city'>
}

// Listing with joined relations (detail page — includes bids)
export type ListingWithDetails = ListingPreview & {
  bids: Bid[]
}
