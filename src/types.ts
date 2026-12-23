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
  pricePerHour: number
}

export type CustomerCompanion = Companion & {
  age: number
  gender: 'male'
  photo: string
  availableActivities: string[]
  timeSlots: string[]
}

export type BookingStatus =
  | 'Pending'
  | 'Accepted'
  | 'Declined'
  | 'Cancelled'
  | 'Completed'

export type DemoBooking = {
  referenceId: string
  companionId: number
  companionName: string
  companionCity: string
  activity: string
  date: string
  startTime: string
  duration: number
  amount: number
  status: BookingStatus
  createdAt: string
}

export type CreateDemoBookingInput = Omit<
  DemoBooking,
  'referenceId' | 'status' | 'createdAt'
>

export type DemoChatMessage = {
  id: string
  bookingReference: string
  sender: 'customer' | 'companion' | 'system'
  kind: 'text' | 'venue-proposal'
  text: string
  timestamp: string
  read: boolean
}

export type MeetingVenueProposal = {
  bookingReference: string
  venueName: string
  area: string
  status: 'Proposed' | 'Accepted' | 'Change requested'
  requestedChange?: string
}

export type CustomerProfile = {
  fullName: string
  dateOfBirth: string
  city: string
  bio: string
  interests: string[]
  preferredActivities: string[]
  photo: string
}

export type CustomerSettings = {
  profileVisibility: 'Visible' | 'Private'
  sharePublicVenueOnly: boolean
  bookingNotifications: boolean
  messageNotifications: boolean
  marketingNotifications: boolean
}

export type PaymentStatus =
  | 'Unpaid'
  | 'Paid'
  | 'Failed'
  | 'Refund Pending'
  | 'Refunded'

export type DemoPayment = {
  bookingReference: string
  transactionReference: string
  status: PaymentStatus
  bookingAmountPaise: number
  platformFeePaise: number
  totalPaise: number
  createdAt: string
  updatedAt: string
}

export type CreateDemoPaymentInput = {
  bookingReference: string
  bookingAmountPaise: number
  platformFeePaise: number
  totalPaise: number
}

export type DemoReview = {
  bookingReference: string
  companionName: string
  rating: 1 | 2 | 3 | 4 | 5
  feedback: string
  createdAt: string
}

export type CreateDemoReviewInput = Omit<DemoReview, 'createdAt'>

export type DemoSafetyReport = {
  id: string
  bookingReference: string
  companionName: string
  reason: string
  details: string
  createdAt: string
}

export type DemoDispute = {
  id: string
  bookingReference: string
  reason: string
  details: string
  status: 'Submitted' | 'Under review'
  createdAt: string
}
