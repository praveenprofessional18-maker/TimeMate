import type { CreateDemoReviewInput, DemoReview } from './types'
import { demoBookingApi } from './bookingApi'

export type ReviewApi = {
  list: () => DemoReview[]
  getByBooking: (bookingReference: string) => DemoReview | null
  create: (input: CreateDemoReviewInput) => DemoReview | null
}

const storageKey = 'timemate-demo-reviews'
let reviewCache: DemoReview[] | null = null
const listeners = new Set<() => void>()

const readReviews = (): DemoReview[] => {
  if (reviewCache) return reviewCache
  const stored = window.localStorage.getItem(storageKey)
  if (!stored) {
    reviewCache = []
    return reviewCache
  }

  try {
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) throw new Error('Stored demo reviews are invalid.')
    reviewCache = parsed as DemoReview[]
  } catch (error) {
    console.error('Unable to read demo reviews.', error)
    reviewCache = []
  }
  return reviewCache
}

const saveReviews = (reviews: DemoReview[]) => {
  reviewCache = reviews
  window.localStorage.setItem(storageKey, JSON.stringify(reviews))
  listeners.forEach((listener) => listener())
}

export const demoReviewApi: ReviewApi = {
  list: readReviews,
  getByBooking: (bookingReference) =>
    readReviews().find(
      (review) => review.bookingReference === bookingReference,
    ) ?? null,
  create: (input) => {
    const booking = demoBookingApi.list().find(item => item.referenceId === input.bookingReference)
    const feedback = input.feedback.trim()
    if (booking?.status !== 'Completed' || !Number.isInteger(input.rating) ||
        input.rating < 1 || input.rating > 5 || !feedback || feedback.length > 1000) return null
    if (readReviews().some((review) => review.bookingReference === input.bookingReference)) {
      return null
    }
    const review: DemoReview = {
      ...input,
      companionName: booking.companionName,
      feedback,
      createdAt: new Date().toISOString(),
    }
    saveReviews([...readReviews(), review])
    return review
  },
}

export const subscribeToDemoReviews = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getDemoReviewsSnapshot = () => readReviews()
