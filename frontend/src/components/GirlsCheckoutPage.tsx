import { useMemo, useState, useSyncExternalStore } from 'react'
import { demoChatApi } from '../chatApi'
import {
  getDemoBookingsSnapshot,
  subscribeToDemoBookings,
} from '../bookingApi'
import {
  demoPaymentApi,
  getDemoPaymentsSnapshot,
  subscribeToDemoPayments,
} from '../paymentApi'
import type { DemoPayment } from '../types'
import { buildDemoReceipt } from '../receipt'

type GirlsCheckoutPageProps = {
  bookingId: string
}

const formatPaise = (paise: number) =>
  `₹${(paise / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

export function GirlsCheckoutPage({ bookingId }: GirlsCheckoutPageProps) {
  const bookings = useSyncExternalStore(
    subscribeToDemoBookings,
    getDemoBookingsSnapshot,
    getDemoBookingsSnapshot,
  )
  const payments = useSyncExternalStore(
    subscribeToDemoPayments,
    getDemoPaymentsSnapshot,
    getDemoPaymentsSnapshot,
  )
  const [venueConfirmed, setVenueConfirmed] = useState(false)
  const [confirmationError, setConfirmationError] = useState('')
  const [failedAttempt, setFailedAttempt] = useState(false)

  const booking = bookings.find((item) => item.referenceId === bookingId)
  const payment = payments.find(
    (item) => item.bookingReference === bookingId,
  )
  const venueProposal = demoChatApi.getVenueProposal(bookingId)
  const venueAccepted = venueProposal?.status === 'Accepted'

  const breakdown = useMemo(() => {
    if (!booking) return null
    const bookingAmountPaise = booking.amount * 100
    const platformFeePaise = Math.floor((bookingAmountPaise * 10) / 100)
    return {
      bookingAmountPaise,
      platformFeePaise,
      totalPaise: bookingAmountPaise + platformFeePaise,
    }
  }, [booking])

  const confirmPayment = () => {
    if (!booking || !breakdown) return
    if (!venueConfirmed || !venueAccepted) {
      setConfirmationError(
        'Confirm that this booking uses a mutually agreed public venue.',
      )
      return
    }
    setConfirmationError('')
    if (!demoPaymentApi.create({
      bookingReference: booking.referenceId,
      ...breakdown,
    })) setConfirmationError('This demo booking is no longer eligible for payment.')
  }

  const simulateFailure = () => {
    if (!payment) return
    demoPaymentApi.markFailed(payment.transactionReference)
    setFailedAttempt(true)
  }

  const simulateFailureWithoutPayment = () => {
    if (!booking || !breakdown) return
    const created = demoPaymentApi.create({
      bookingReference: booking.referenceId,
      ...breakdown,
    })
    if (!created) {
      setConfirmationError('This demo booking is no longer eligible for payment.')
      return
    }
    demoPaymentApi.markFailed(created.transactionReference)
    setFailedAttempt(true)
  }

  const retryPayment = () => {
    if (!booking || !breakdown) return
    if (!demoPaymentApi.create({
      bookingReference: booking.referenceId,
      ...breakdown,
    })) {
      setConfirmationError('This demo booking is no longer eligible for payment.')
      return
    }
    setConfirmationError('')
    setFailedAttempt(false)
  }

  const requestRefund = () => {
    if (!payment) return
    demoPaymentApi.requestRefund(payment.transactionReference)
  }

  const downloadReceipt = (receiptPayment: DemoPayment) => {
    const link = document.createElement('a')
    const url = URL.createObjectURL(new Blob([buildDemoReceipt(receiptPayment)], { type: 'text/plain;charset=utf-8' }))
    link.href = url
    link.download = `${receiptPayment.transactionReference}.txt`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  if (!booking || booking.status !== 'Accepted') {
    return (
      <div className="grid min-h-[100svh] place-items-center bg-cream px-5 text-ink">
        <div className="max-w-md text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
            Demo checkout
          </p>
          <h1 className="mt-3 font-serif text-4xl">
            Checkout is available only for accepted bookings.
          </h1>
          <p className="mt-4 text-sm leading-7 text-ink/65">
            Pending, declined and cancelled demo bookings cannot be paid.
          </p>
          <a
            href="/girls/bookings"
            className="mt-6 inline-block border-b border-ink pb-1 text-sm font-semibold"
          >
            View demo bookings
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[100svh] bg-[#F7E7CD] text-ink">
      <header className="border-b border-ink/15 bg-cream px-5 py-4 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between">
          <a href="/" aria-label="TimeMate home" className="font-serif text-2xl italic">
            TimeMate
          </a>
          <nav aria-label="Checkout navigation" className="flex items-center gap-5">
            <a href="/girls/bookings" className="text-sm font-semibold hover:text-plum">
              Bookings
            </a>
            <a href="/girls/profile" className="text-sm font-semibold hover:text-plum">
              Profile
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[90rem] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <section className="border-b border-ink/20 pb-10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-plum">
            Demo checkout
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-6xl">
            Confirm your demo payment.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink/65">
            This is a simulated transaction. No real card, UPI credential or
            payment is collected or processed.
          </p>
        </section>

        <div className="grid gap-10 py-10 lg:grid-cols-[1fr_0.85fr]">
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Accepted booking
            </p>
            <h2 className="mt-3 font-serif text-4xl">{booking.activity}</h2>
            <p className="mt-2 text-sm text-ink/60">
              with {booking.companionName} · {booking.companionCity}
            </p>

            <dl className="mt-8 grid gap-5 border-y border-ink/20 py-6 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-ink/55">Date</dt>
                <dd className="mt-1 font-semibold">{formatDate(booking.date)}</dd>
              </div>
              <div>
                <dt className="text-ink/55">Start time</dt>
                <dd className="mt-1 font-semibold">{booking.startTime}</dd>
              </div>
              <div>
                <dt className="text-ink/55">Duration</dt>
                <dd className="mt-1 font-semibold">{booking.duration} hours</dd>
              </div>
              <div>
                <dt className="text-ink/55">Hourly price</dt>
                <dd className="mt-1 font-semibold">
                  {formatPaise(booking.amount * 100 / booking.duration)}
                </dd>
              </div>
            </dl>

            <div className="mt-8 border-b border-ink/20 pb-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
                Public meeting venue
              </p>
              {venueAccepted && venueProposal ? (
                <div className="mt-4">
                  <h3 className="font-serif text-2xl">{venueProposal.venueName}</h3>
                  <p className="mt-1 text-sm text-ink/65">{venueProposal.area}</p>
                  <p className="mt-3 text-sm font-semibold text-plum">
                    Mutually accepted public venue
                  </p>
                </div>
              ) : (
                <div className="mt-4">
                  <p className="text-sm leading-6 text-ink/65">
                    A mutually accepted public venue is required before demo
                    checkout.
                  </p>
                  <a
                    href={`/girls/messages/${booking.referenceId}`}
                    className="mt-4 inline-block border-b border-ink pb-1 text-sm font-semibold"
                  >
                    Review meeting venue
                  </a>
                </div>
              )}
            </div>

            <div className="mt-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
                Demo payment history
              </p>
              {payments.length > 0 ? (
                <div className="mt-4 border-t border-ink/20">
                  {payments.map((item) => (
                    <div key={item.transactionReference} className="border-b border-ink/20 py-5">
                      <p className="text-sm font-semibold">{item.status}</p>
                      <p className="mt-1 text-xs text-ink/55">
                        {item.transactionReference} · {formatPaise(item.totalPaise)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-ink/65">No demo transactions yet.</p>
              )}
            </div>
          </section>

          <aside className="border-t border-ink/20 pt-8 lg:sticky lg:top-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Price breakdown
            </p>
            {breakdown && (
              <dl className="mt-5 border-y border-ink/20 py-5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-ink/65">Booking amount</dt>
                  <dd className="font-semibold">
                    {formatPaise(breakdown.bookingAmountPaise)}
                  </dd>
                </div>
                <div className="mt-4 flex justify-between gap-4">
                  <dt className="text-ink/65">Platform fee · 10%</dt>
                  <dd className="font-semibold">
                    {formatPaise(breakdown.platformFeePaise)}
                  </dd>
                </div>
                <div className="mt-5 flex items-end justify-between border-t border-ink/15 pt-5">
                  <dt className="font-semibold">Total payable</dt>
                  <dd className="font-serif text-3xl">
                    {formatPaise(breakdown.totalPaise)}
                  </dd>
                </div>
              </dl>
            )}

            {!payment ? (
              <>
                <label className="mt-6 flex items-start gap-3 text-sm leading-6">
                  <input
                    type="checkbox"
                    checked={venueConfirmed}
                    onChange={(event) => {
                      setVenueConfirmed(event.target.checked)
                      setConfirmationError('')
                    }}
                    disabled={!venueAccepted}
                    className="mt-1 size-4 accent-plum"
                  />
                  <span>
                    I confirm that the meeting will use the mutually agreed
                    public venue shown above.
                  </span>
                </label>
                {confirmationError && (
                  <p className="mt-3 text-sm text-[#9A3F35]">{confirmationError}</p>
                )}
                <button
                  type="button"
                  onClick={confirmPayment}
                  disabled={!venueAccepted}
                  className="mt-6 w-full rounded-full bg-[linear-gradient(110deg,#F4D79A_0%,#E6B16C_48%,#BC7648_100%)] px-6 py-3.5 font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Confirm demo payment
                </button>
                <button
                  type="button"
                  onClick={simulateFailureWithoutPayment}
                  disabled={!venueAccepted}
                  className="mt-4 w-full text-sm font-semibold text-plum disabled:opacity-45"
                >
                  Simulate failed payment
                </button>
                {failedAttempt && (
                  <p className="mt-4 text-sm leading-6 text-[#9A3F35]">
                    Demo payment failed. No real payment was attempted.
                  </p>
                )}
              </>
            ) : (
              <div className="mt-6 border border-ink/20 p-5">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
                  Demo payment status
                </p>
                <h3 className="mt-2 font-serif text-3xl">{payment.status}</h3>
                <p className="mt-3 text-sm leading-6 text-ink/65">
                  Transaction reference: {payment.transactionReference}
                </p>

                {payment.status === 'Paid' && (
                  <div className="mt-5 flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={() => downloadReceipt(payment)}
                      className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cream"
                    >
                      Download demo receipt
                    </button>
                    <button
                      type="button"
                      onClick={requestRefund}
                      className="text-sm font-semibold text-plum"
                    >
                      Request demo refund
                    </button>
                    <button
                      type="button"
                      onClick={simulateFailure}
                      className="text-sm font-semibold text-ink/65"
                    >
                      Simulate failed payment
                    </button>
                  </div>
                )}

                {payment.status === 'Failed' && confirmationError && (
                  <p role="alert" className="mt-3 text-sm text-[#9A3F35]">{confirmationError}</p>
                )}
                {payment.status === 'Failed' && (
                  <button
                    type="button"
                    onClick={retryPayment}
                    className="mt-5 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cream"
                  >
                    Retry demo payment
                  </button>
                )}

                {payment.status === 'Refund Pending' && (
                  <p className="mt-5 text-sm leading-6 text-ink/65">
                    Refund requested. A separate provider/admin simulation
                    must complete it.
                  </p>
                )}

                {payment.status === 'Refunded' && (
                  <button
                    type="button"
                    onClick={() => downloadReceipt(payment)}
                    className="mt-5 rounded-full border border-ink/25 px-5 py-3 text-sm font-semibold"
                  >
                    Download demo receipt
                  </button>
                )}

                {payment.status === 'Refund Pending' && (
                  <a
                    href="/girls/provider/refunds"
                    className="mt-5 inline-block border-b border-ink pb-1 text-sm font-semibold"
                  >
                    Open provider/admin demo simulation
                  </a>
                )}
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  )
}
