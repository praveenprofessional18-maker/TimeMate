import { useState, useSyncExternalStore } from 'react'
import {
  demoChatApi,
  getDemoChatSnapshot,
  subscribeToDemoChat,
} from '../chatApi'
import {
  demoSafetyApi,
  getDemoSafetySnapshot,
  subscribeToDemoSafety,
} from '../safetyApi'

export function GirlsSafetyPage() {
  const chatStore = useSyncExternalStore(
    subscribeToDemoChat,
    getDemoChatSnapshot,
    getDemoChatSnapshot,
  )
  const safetyStore = useSyncExternalStore(
    subscribeToDemoSafety,
    getDemoSafetySnapshot,
    getDemoSafetySnapshot,
  )
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [reportDetails, setReportDetails] = useState('')
  const [reportSaved, setReportSaved] = useState(false)
  const [disputeOpen, setDisputeOpen] = useState(false)
  const [disputeReason, setDisputeReason] = useState('')
  const [disputeDetails, setDisputeDetails] = useState('')
  const [disputeSaved, setDisputeSaved] = useState(false)

  const submitReport = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!reportReason) return
    demoSafetyApi.createReport({
      bookingReference: 'TM-DEMO-2401',
      companionName: 'Karan',
      reason: reportReason,
      details: reportDetails.trim(),
    })
    demoChatApi.blockConversation('TM-DEMO-2401', 'Karan')
    setReportSaved(true)
    setReportOpen(false)
  }

  const submitDispute = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!disputeReason) return
    demoSafetyApi.createDispute({
      bookingReference: 'TM-DEMO-2401',
      reason: disputeReason,
      details: disputeDetails.trim(),
    })
    setDisputeSaved(true)
    setDisputeOpen(false)
  }

  const blocked = chatStore.blocked.includes('TM-DEMO-2401')

  return (
    <div className="min-h-[100svh] bg-[#F7E7CD] text-ink">
      <header className="border-b border-ink/15 bg-cream px-5 py-4 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between">
          <a href="/" aria-label="TimeMate home" className="font-serif text-2xl italic">
            TimeMate
          </a>
          <nav aria-label="Safety navigation" className="flex items-center gap-5">
            <a href="/girls/dashboard" className="text-sm font-semibold hover:text-plum">
              Dashboard
            </a>
            <a href="/girls/reviews" className="text-sm font-semibold hover:text-plum">
              Reviews
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[90rem] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <section className="border-b border-ink/20 pb-10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-plum">
            Customer safety
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-6xl">
            Keep every plan clear and public.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink/65">
            This page provides demo-only safety tools. Reports, blocks and
            disputes are stored locally and are not sent to a real team.
          </p>
        </section>

        <div className="grid gap-12 py-10 lg:grid-cols-[0.7fr_1.3fr]">
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Public meeting rule
            </p>
            <h2 className="mt-3 font-serif text-3xl">Meet in a public place.</h2>
          </section>
          <div className="border-t border-ink/20 pt-6">
            <p className="text-base leading-7 text-ink/65">
              Every TimeMate meeting must use a mutually agreed public venue.
              Never share a home address or live GPS location in chat. Use the
              venue proposal interface to agree on a public place.
            </p>
            <a
              href="/girls/messages/TM-DEMO-2401"
              className="mt-5 inline-block border-b border-ink pb-1 text-sm font-semibold"
            >
              Review public venue proposal
            </a>
          </div>
        </div>

        <div className="grid gap-12 border-t border-ink/20 py-10 lg:grid-cols-[0.7fr_1.3fr]">
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Community guidelines
            </p>
            <h2 className="mt-3 font-serif text-3xl">Respect is non-negotiable.</h2>
          </section>
          <div className="border-t border-ink/20">
            {[
              'Keep every experience time-based and non-sexual.',
              'Agree to activities, boundaries and public venues before meeting.',
              'Do not ask for private addresses, live GPS or identity documents.',
              'Leave any situation that feels unsafe and contact local emergency help.',
            ].map((rule) => (
              <p key={rule} className="border-b border-ink/20 py-5 text-sm leading-6">
                {rule}
              </p>
            ))}
          </div>
        </div>

        <div className="grid gap-12 border-t border-ink/20 py-10 lg:grid-cols-[0.7fr_1.3fr]">
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Report and block
            </p>
            <h2 className="mt-3 font-serif text-3xl">Take control of a conversation.</h2>
          </section>
          <div className="border-t border-ink/20 pt-6">
            <button
              type="button"
              onClick={() => setReportOpen((current) => !current)}
              className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream"
            >
              Report Karan · Demo
            </button>
            {blocked && (
              <p className="mt-4 text-sm font-semibold text-plum">
                Karan is blocked in this demo.
              </p>
            )}
            {reportSaved && (
              <p className="mt-4 text-sm text-ink/65">
                Demo report saved locally. No real report was sent.
              </p>
            )}
            {reportOpen && (
              <form onSubmit={submitReport} className="mt-6 border-y border-ink/20 py-6">
                <label>
                  <span className="text-sm font-semibold">Reason</span>
                  <select
                    value={reportReason}
                    onChange={(event) => setReportReason(event.target.value)}
                    className="mt-2 h-12 w-full border border-ink/20 bg-transparent px-3"
                  >
                    <option value="">Choose reason</option>
                    <option>Unsafe meeting request</option>
                    <option>Inappropriate behavior</option>
                    <option>Misleading profile information</option>
                  </select>
                </label>
                <label className="mt-5 block">
                  <span className="text-sm font-semibold">Details</span>
                  <textarea
                    value={reportDetails}
                    onChange={(event) => setReportDetails(event.target.value)}
                    rows={4}
                    className="mt-2 w-full border border-ink/20 bg-transparent p-3"
                  />
                </label>
                <button type="submit" className="mt-5 text-sm font-semibold text-plum">
                  Save demo report and block
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="grid gap-12 border-t border-ink/20 py-10 lg:grid-cols-[0.7fr_1.3fr]">
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Booking dispute
            </p>
            <h2 className="mt-3 font-serif text-3xl">Raise a demo dispute.</h2>
          </section>
          <div className="border-t border-ink/20 pt-6">
            <button
              type="button"
              onClick={() => setDisputeOpen((current) => !current)}
              className="text-sm font-semibold"
            >
              Start booking dispute
            </button>
            {disputeSaved && (
              <p className="mt-4 text-sm text-ink/65">
                Demo dispute submitted locally. No real support team was contacted.
              </p>
            )}
            {disputeOpen && (
              <form onSubmit={submitDispute} className="mt-6 border-y border-ink/20 py-6">
                <label>
                  <span className="text-sm font-semibold">Dispute reason</span>
                  <select
                    value={disputeReason}
                    onChange={(event) => setDisputeReason(event.target.value)}
                    className="mt-2 h-12 w-full border border-ink/20 bg-transparent px-3"
                  >
                    <option value="">Choose reason</option>
                    <option>Booking amount</option>
                    <option>Cancelled plan</option>
                    <option>Safety concern</option>
                  </select>
                </label>
                <label className="mt-5 block">
                  <span className="text-sm font-semibold">Details</span>
                  <textarea
                    value={disputeDetails}
                    onChange={(event) => setDisputeDetails(event.target.value)}
                    rows={4}
                    className="mt-2 w-full border border-ink/20 bg-transparent p-3"
                  />
                </label>
                <button type="submit" className="mt-5 text-sm font-semibold text-plum">
                  Submit demo dispute
                </button>
              </form>
            )}
          </div>
        </div>

        <section className="border-t border-ink/20 py-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
            Emergency assistance
          </p>
          <h2 className="mt-3 font-serif text-3xl">If you feel unsafe, act immediately.</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-ink/65">
            Leave the public place, move toward people and call your local
            emergency number. TimeMate cannot provide emergency response.
            In India, call 112 for emergency assistance.
          </p>
        </section>

        {safetyStore.reports.length > 0 || safetyStore.disputes.length > 0 ? (
          <section className="border-t border-ink/20 py-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Demo safety history
            </p>
            <h2 className="mt-3 font-serif text-3xl">Saved locally</h2>
            <div className="mt-6 border-t border-ink/20">
              {safetyStore.reports.map((report) => (
                <p key={report.id} className="border-b border-ink/20 py-4 text-sm">
                  Report · {report.reason} · {report.companionName}
                </p>
              ))}
              {safetyStore.disputes.map((dispute) => (
                <p key={dispute.id} className="border-b border-ink/20 py-4 text-sm">
                  Dispute · {dispute.reason} · {dispute.status}
                </p>
              ))}
            </div>
          </section>
        ) : null}
      </main>
    </div>
  )
}
