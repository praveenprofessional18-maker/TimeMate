import { demoBookingApi } from './bookingApi'
import { demoChatApi } from './chatApi'
import type {
  CreateDemoPaymentInput,
  DemoPayment,
  PaymentStatus,
} from './types'

export type PaymentApi = {
  list: () => DemoPayment[]
  getByBooking: (bookingReference: string) => DemoPayment | null
  create: (input: CreateDemoPaymentInput) => DemoPayment | null
  markFailed: (transactionReference: string) => DemoPayment | null
  requestRefund: (transactionReference: string) => DemoPayment | null
  completeRefundByProvider: (
    transactionReference: string,
  ) => DemoPayment | null
}

const storageKey = 'timemate-demo-payments'
let paymentCache: DemoPayment[] | null = null
const listeners = new Set<() => void>()

const isDemoPayment = (value: unknown): value is DemoPayment => {
  if (!value || typeof value !== 'object') return false
  const payment = value as Partial<DemoPayment>
  return (
    typeof payment.bookingReference === 'string' &&
    typeof payment.transactionReference === 'string' &&
    typeof payment.bookingAmountPaise === 'number' &&
    typeof payment.platformFeePaise === 'number' &&
    typeof payment.totalPaise === 'number' &&
    typeof payment.createdAt === 'string' &&
    typeof payment.updatedAt === 'string' &&
    [
      'Unpaid',
      'Paid',
      'Failed',
      'Refund Pending',
      'Refunded',
    ].includes(payment.status ?? '')
  )
}

const readPayments = (): DemoPayment[] => {
  if (paymentCache) return paymentCache
  const stored = window.localStorage.getItem(storageKey)
  if (!stored) {
    paymentCache = []
    return paymentCache
  }

  try {
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed) || !parsed.every(isDemoPayment)) {
      throw new Error('Stored demo payments have an invalid shape.')
    }
    paymentCache = parsed
  } catch (error) {
    console.error('Unable to read demo payments.', error)
    paymentCache = []
  }
  return paymentCache
}

const savePayments = (payments: DemoPayment[]) => {
  paymentCache = payments
  window.localStorage.setItem(storageKey, JSON.stringify(payments))
  listeners.forEach((listener) => listener())
}

const updatePayment = (
  transactionReference: string,
  status: PaymentStatus,
): DemoPayment | null => {
  const current = readPayments().find(payment => payment.transactionReference === transactionReference)
  if (!current) return null
  const allowed = (status === 'Refund Pending' && current.status === 'Paid') ||
    (status === 'Refunded' && current.status === 'Refund Pending') ||
    (status === 'Failed' && current.status === 'Paid')
  if (!allowed) return null
  const updated = readPayments().map((payment) =>
    payment.transactionReference === transactionReference
      ? { ...payment, status, updatedAt: new Date().toISOString() }
      : payment,
  )
  const payment = updated.find(
    (item) => item.transactionReference === transactionReference,
  )
  if (!payment) return null
  savePayments(updated)
  return payment
}

export const demoPaymentApi: PaymentApi = {
  list: readPayments,
  getByBooking: (bookingReference) =>
    readPayments().find(
      (payment) => payment.bookingReference === bookingReference,
    ) ?? null,
  create: (input) => {
    const booking = demoBookingApi.list().find(item => item.referenceId === input.bookingReference)
    const venue = demoChatApi.getVenueProposal(input.bookingReference)
    if (booking?.status !== 'Accepted' || venue?.status !== 'Accepted' ||
        demoChatApi.listBlockedConversations().some(item => item.referenceId === input.bookingReference)) return null
    const { bookingAmountPaise, platformFeePaise, totalPaise } = input
    if (![bookingAmountPaise, platformFeePaise, totalPaise].every(Number.isSafeInteger) ||
        bookingAmountPaise <= 0 || bookingAmountPaise !== booking.amount * 100 ||
        platformFeePaise !== Math.floor(bookingAmountPaise / 10) ||
        totalPaise !== bookingAmountPaise + platformFeePaise) return null
    const existing = readPayments().find(
      (payment) => payment.bookingReference === input.bookingReference,
    )
    if (existing && existing.status !== 'Failed') return existing

    const now = new Date().toISOString()
    const payment: DemoPayment = {
      ...input,
      transactionReference: `PAY-DEMO-${input.bookingReference}`,
      status: 'Paid',
      createdAt: now,
      updatedAt: now,
    }
    savePayments([
      ...readPayments().filter(
        (item) => item.bookingReference !== input.bookingReference,
      ),
      payment,
    ])
    return payment
  },
  markFailed: (transactionReference) =>
    updatePayment(transactionReference, 'Failed'),
  requestRefund: (transactionReference) =>
    updatePayment(transactionReference, 'Refund Pending'),
  completeRefundByProvider: (transactionReference) =>
    updatePayment(transactionReference, 'Refunded'),
}

export const subscribeToDemoPayments = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getDemoPaymentsSnapshot = () => readPayments()
