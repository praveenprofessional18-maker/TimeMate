import type { CreateDemoReviewInput, DemoReview } from './types'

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
    if (readReviews().some((review) => review.bookingReference === input.bookingReference)) {
      return null
    }
    const review: DemoReview = {
      ...input,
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
