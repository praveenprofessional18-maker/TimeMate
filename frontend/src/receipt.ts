import type { DemoPayment } from './types'

export const buildDemoReceipt = (payment: DemoPayment): string => [
  'TimeMate — DEMO receipt (no real payment)',
  `Transaction: ${payment.transactionReference}`,
  `Booking: ${payment.bookingReference}`,
  `Status: ${payment.status}`,
  `Booking amount: INR ${(payment.bookingAmountPaise / 100).toFixed(2)}`,
  `Platform fee: INR ${(payment.platformFeePaise / 100).toFixed(2)}`,
  `Total: INR ${(payment.totalPaise / 100).toFixed(2)}`,
  `Updated: ${payment.updatedAt}`,
  '',
].join('\n')
