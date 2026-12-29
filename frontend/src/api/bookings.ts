import { request } from './client'
import { getToken } from './session'

export type Booking = {
  reference_id: string
  activity: string
  starts_at: string
  duration_minutes: number
  amount_paise: number
  platform_fee_paise: number
  status: 'pending' | 'accepted' | 'declined' | 'cancelled' | 'completed'
}

export type NewBooking = {
  companion_profile_id: string
  activity: string
  starts_at: string
  duration_minutes: number
}

export const createBooking = (body: NewBooking) =>
  request<Booking>('/bookings', { method: 'POST', body, token: getToken() })

export const listBookings = (signal?: AbortSignal) =>
  request<Booking[]>('/bookings', { token: getToken(), signal })

export const cancelBooking = (reference: string) =>
  request<Booking>(`/bookings/${reference}/cancel`, { method: 'POST', token: getToken() })
