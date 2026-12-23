import { useSyncExternalStore } from 'react'
import {
  demoPaymentApi,
  getDemoPaymentsSnapshot,
  subscribeToDemoPayments,
} from '../paymentApi'

export function ProviderRefundPage() {
  const payments = useSyncExternalStore(
    subscribeToDemoPayments,
    getDemoPaymentsSnapshot,
    getDemoPaymentsSnapshot,
  )
  const pending = payments.filter((payment) => payment.status === 'Refund Pending')

  return (
    <div className="min-h-[100svh] bg-ink text-cream">
      <header className="border-b border-white/15 px-5 py-4 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between">
          <span className="font-serif text-2xl italic">TimeMate</span>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-gold">
            Provider/admin demo
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-[90rem] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <section className="border-b border-white/20 pb-10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">
            Separate refund simulation
          </p>
          <h1 className="mt-3 font-serif text-4xl sm:text-6xl">
            Provider refund review.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-cream/65">
            This separate interface simulates provider/admin refund completion.
            Customers cannot approve their own refunds.
          </p>
        </section>
        <section className="py-10">
          {pending.length > 0 ? (
            <div className="border-t border-white/20">
              {pending.map((payment) => (
                <article key={payment.transactionReference} className="border-b border-white/20 py-6">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold">
                    Refund Pending · Demo
                  </p>
                  <h2 className="mt-2 font-serif text-2xl">
                    {payment.transactionReference}
                  </h2>
                  <p className="mt-2 text-sm text-cream/65">
                    Booking {payment.bookingReference} · ₹{(payment.totalPaise / 100).toLocaleString('en-IN')}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      demoPaymentApi.completeRefundByProvider(
                        payment.transactionReference,
                      )
                    }
                    className="mt-5 rounded-full bg-gold px-5 py-3 text-sm font-semibold text-ink"
                  >
                    Complete demo refund
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="border-y border-white/20 py-8">
              <h2 className="font-serif text-2xl">No pending demo refunds.</h2>
              <p className="mt-2 text-sm text-cream/65">
                Customer refund requests will appear here.
              </p>
            </div>
          )}
          <a
            href="/girls/checkout/TM-DEMO-2401"
            className="mt-8 inline-block border-b border-cream pb-1 text-sm font-semibold"
          >
            Return to demo checkout
          </a>
        </section>
      </main>
    </div>
  )
}
