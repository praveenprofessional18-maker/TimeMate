export type Role = 'customer' | 'companion'

export type SearchFilters = {
  city: string
  activity: string
  date: string
  duration: string
}

export type Companion = {
  id: number
  name: string
  initials: string
  city: string
  activity: string
  duration: string
  availabilityDates: string[]
  interests: string[]
  bio: string
  accent: string
}
