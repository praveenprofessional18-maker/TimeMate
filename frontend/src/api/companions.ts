import { request } from './client'
import { getToken } from './session'

export type Companion = {
  id: string
  display_name: string
  city: string
  bio: string
  hourly_rate_paise: number
  available_activities: string[]
}

export type Slot = { id: string; starts_at: string; ends_at: string }

export const searchCompanions = (city: string, signal?: AbortSignal) =>
  request<Companion[]>(`/companions?${new URLSearchParams(city ? { city } : {})}`, {
    token: getToken(),
    signal,
  })

export const listSlots = (companionId: string, signal?: AbortSignal) =>
  request<Slot[]>(`/companions/${companionId}/availability`, {
    token: getToken(),
    signal,
  })
