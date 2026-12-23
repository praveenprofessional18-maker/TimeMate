import { localDateKey } from './calendar'
import { customerCompanions } from './data'
import type {
  BookingStatus,
  CreateDemoBookingInput,
  DemoBooking,
} from './types'

export type BookingApi = {
  list: () => DemoBooking[]
  create: (input: CreateDemoBookingInput) => DemoBooking | null
  cancel: (referenceId: string) => DemoBooking | null
  respond: (referenceId: string, status: 'Accepted' | 'Declined') => DemoBooking | null
}

const storageKey = 'timemate-demo-bookings'

const seedBookings = (): DemoBooking[] => {
  const futureDate = (days: number) => {
    const date = new Date()
    date.setDate(date.getDate() + days)
    return localDateKey(date)
  }

  return [
    {
      referenceId: 'TM-DEMO-2401',
      companionId: 101,
      companionName: 'Karan',
      companionCity: 'Chennai',
      activity: 'Coffee & conversation',
      date: futureDate(2),
      startTime: '4:00 PM',
      duration: 2,
      amount: 4800,
      status: 'Accepted',
      createdAt: new Date().toISOString(),
    },
    {
      referenceId: 'TM-DEMO-2404',
      companionId: 101,
      companionName: 'Karan',
      companionCity: 'Chennai',
      activity: 'Coffee & conversation',
      date: futureDate(-2),
      startTime: '4:00 PM',
      duration: 2,
      amount: 4800,
      status: 'Completed',
      createdAt: new Date().toISOString(),
    },
    {
      referenceId: 'TM-DEMO-2402',
      companionId: 102,
      companionName: 'Arjun',
      companionCity: 'Bengaluru',
      activity: 'Movies',
      date: futureDate(5),
      startTime: '7:30 PM',
      duration: 3,
      amount: 8400,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    },
    {
      referenceId: 'TM-DEMO-2403',
      companionId: 103,
      companionName: 'Ravi',
      companionCity: 'Mumbai',
      activity: 'Shopping & errands',
      date: futureDate(1),
      startTime: '1:00 PM',
      duration: 2,
      amount: 5200,
      status: 'Declined',
      createdAt: new Date().toISOString(),
    },
  ]
}

const isDemoBooking = (value: unknown): value is DemoBooking => {
  if (!value || typeof value !== 'object') return false
  const booking = value as Partial<DemoBooking>
  return (
    typeof booking.referenceId === 'string' &&
    typeof booking.companionId === 'number' &&
    typeof booking.companionName === 'string' &&
    typeof booking.companionCity === 'string' &&
    typeof booking.activity === 'string' &&
    typeof booking.date === 'string' &&
    typeof booking.startTime === 'string' &&
    typeof booking.duration === 'number' &&
    typeof booking.amount === 'number' &&
    typeof booking.createdAt === 'string' &&
    ['Pending', 'Accepted', 'Declined', 'Cancelled', 'Completed'].includes(
      booking.status ?? '',
    )
  )
}

let bookingsCache: DemoBooking[] | null = null
const listeners = new Set<() => void>()

const readBookings = (): DemoBooking[] => {
  if (bookingsCache) return bookingsCache

  const stored = window.localStorage.getItem(storageKey)
  if (!stored) {
    bookingsCache = seedBookings()
    window.localStorage.setItem(storageKey, JSON.stringify(bookingsCache))
    return bookingsCache
  }

  try {
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed) || !parsed.every(isDemoBooking)) {
      throw new Error('Stored demo bookings have an invalid shape.')
    }
    bookingsCache = parsed
  } catch (error) {
    console.error('Unable to read demo bookings.', error)
    bookingsCache = seedBookings()
    window.localStorage.setItem(storageKey, JSON.stringify(bookingsCache))
  }

  return bookingsCache
}

const saveBookings = (bookings: DemoBooking[]) => {
  bookingsCache = bookings
  window.localStorage.setItem(storageKey, JSON.stringify(bookings))
  listeners.forEach((listener) => listener())
}

const updateStatus = (
  referenceId: string,
  status: BookingStatus,
): DemoBooking | null => {
  const current = readBookings().find((booking) => booking.referenceId === referenceId)
  if (!current) return null
  const allowed = status === 'Cancelled'
    ? ['Pending', 'Accepted'].includes(current.status)
    : current.status === 'Pending' && ['Accepted', 'Declined'].includes(status)
  if (!allowed) return null
  const updated = readBookings().map((booking) =>
    booking.referenceId === referenceId ? { ...booking, status } : booking,
  )
  const booking = updated.find((item) => item.referenceId === referenceId)
  if (!booking) return null
  saveBookings(updated)
  return booking
}

export const demoBookingApi: BookingApi = {
  list: readBookings,
  create: (input) => {
    const companion = customerCompanions.find(item => item.id === input.companionId)
    const date = new Date(`${input.date}T00:00:00`)
    if (!companion || !Number.isFinite(date.getTime()) || localDateKey(date) !== input.date ||
        input.date < localDateKey() || !companion.availableActivities.includes(input.activity) ||
        !companion.timeSlots.includes(input.startTime) || ![1, 2, 4, 6].includes(input.duration) ||
        input.amount !== companion.pricePerHour * input.duration) return null
    if (readBookings().some(item =>
      ['Pending', 'Accepted'].includes(item.status) &&
      item.companionId === input.companionId &&
      item.date === input.date && item.startTime === input.startTime)) return null
    const booking: DemoBooking = {
      ...input,
      companionName: companion.name,
      companionCity: companion.city,
      referenceId: `TM-${Date.now().toString(36).toUpperCase()}-${Math.random()
        .toString(36)
        .slice(2, 7)
        .toUpperCase()}`,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    }
    saveBookings([...readBookings(), booking])
    return booking
  },
  cancel: (referenceId) => updateStatus(referenceId, 'Cancelled'),
  respond: (referenceId, status) => updateStatus(referenceId, status),
}

export const subscribeToDemoBookings = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getDemoBookingsSnapshot = () => readBookings()
