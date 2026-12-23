import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import {
  demoChatApi,
  getDemoChatSnapshot,
  subscribeToDemoChat,
} from '../chatApi'
import {
  getDemoBookingsSnapshot,
  subscribeToDemoBookings,
} from '../bookingApi'

type GirlsMessagesPageProps = {
  bookingReference?: string
}

const formatTime = (timestamp: string) =>
  new Date(timestamp).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  })

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

export function GirlsMessagesPage({ bookingReference }: GirlsMessagesPageProps) {
  const [messageText, setMessageText] = useState('')
  const [messageError, setMessageError] = useState('')
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [changeOpen, setChangeOpen] = useState(false)
  const [changeRequest, setChangeRequest] = useState('')
  const [changeError, setChangeError] = useState('')
  const chatStore = useSyncExternalStore(
    subscribeToDemoChat,
    getDemoChatSnapshot,
    getDemoChatSnapshot,
  )
  const bookings = useSyncExternalStore(
    subscribeToDemoBookings,
    getDemoBookingsSnapshot,
    getDemoBookingsSnapshot,
  )

  const acceptedBookings = useMemo(
    () => bookings.filter((booking) => booking.status === 'Accepted'),
    [bookings],
  )
  const selectedBooking = acceptedBookings.find(
    (booking) => booking.referenceId === bookingReference,
  )

  useEffect(() => {
    if (selectedBooking) demoChatApi.markRead(selectedBooking.referenceId)
  }, [selectedBooking])

  const messages = bookingReference
    ? chatStore.messages.filter(
        (message) => message.bookingReference === bookingReference,
      )
    : []
  const venueProposal = bookingReference
    ? chatStore.venueProposals.find(
        (proposal) => proposal.bookingReference === bookingReference,
      )
    : null
  const isReported = bookingReference
    ? chatStore.reported.some((entry) =>
        entry.startsWith(`${bookingReference}:`),
      )
    : false
  const isBlocked = bookingReference
    ? chatStore.blocked.includes(bookingReference)
    : false

  const sendMessage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = messageText.trim()
    if (!text) {
      setMessageError('Write a message before sending.')
      return
    }
    if (!selectedBooking) return
    if (!demoChatApi.sendCustomerMessage(selectedBooking.referenceId, text)) {
      setMessageError('Chat is unavailable or the message exceeds 1000 characters.')
      return
    }
    setMessageText('')
    setMessageError('')
  }

  const submitVenueChange = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const requestedChange = changeRequest.trim()
    if (!requestedChange) {
      setChangeError('Suggest a public venue or area.')
      return
    }
    if (!selectedBooking) return
    if (!demoChatApi.requestVenueChange(selectedBooking.referenceId, requestedChange)) {
      setChangeError('Venue change unavailable. Enter up to 200 characters for a public place.')
      return
    }
    setChangeRequest('')
    setChangeOpen(false)
    setChangeError('')
  }

  const submitReport = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedBooking || !reportReason) return
    demoChatApi.reportConversation(selectedBooking.referenceId, reportReason)
    setReportOpen(false)
  }

  const blockConversation = () => {
    if (!selectedBooking) return
    demoChatApi.blockConversation(
      selectedBooking.referenceId,
      selectedBooking.companionName,
    )
  }

  const conversationList = (
    <aside className="border-b border-ink/20 lg:border-b-0 lg:border-r">
      <div className="px-5 py-6 sm:px-8 lg:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
          Accepted demo bookings
        </p>
        <h2 className="mt-2 font-serif text-3xl">Conversations</h2>
      </div>
      {acceptedBookings.length > 0 ? (
        <div className="border-t border-ink/20">
          {acceptedBookings.map((booking) => {
            const unreadCount = chatStore.messages.filter(
              (message) =>
                message.bookingReference === booking.referenceId &&
                message.sender === 'system' &&
                !message.read,
            ).length
            return (
              <a
                key={booking.referenceId}
                href={`/girls/messages/${booking.referenceId}`}
                className={`block border-b border-ink/20 px-5 py-5 transition hover:bg-white/35 sm:px-8 lg:px-6 ${
                  booking.referenceId === bookingReference ? 'bg-white/45' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-serif text-xl">{booking.companionName}</p>
                    <p className="mt-1 text-sm text-ink/60">{booking.activity}</p>
                    <p className="mt-2 text-xs text-ink/55">
                      {formatDate(booking.date)} · {booking.startTime}
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <span className="grid size-6 place-items-center rounded-full bg-plum text-xs font-bold text-cream">
                      {unreadCount}
                    </span>
                  )}
                </div>
              </a>
            )
          })}
        </div>
      ) : (
        <div className="border-t border-ink/20 px-5 py-8 sm:px-8 lg:px-6">
          <h3 className="font-serif text-xl">No accepted demo bookings.</h3>
          <p className="mt-2 text-sm leading-6 text-ink/65">
            Chat becomes available only after a booking has been accepted.
          </p>
          <a
            href="/girls/bookings"
            className="mt-5 inline-block border-b border-ink pb-1 text-sm font-semibold"
          >
            View demo bookings
          </a>
        </div>
      )}
    </aside>
  )

  if (!bookingReference) {
    return (
      <div className="min-h-[100svh] bg-[#F7E7CD] text-ink">
        <MessagesHeader />
        <main className="mx-auto grid max-w-[90rem] min-h-[calc(100svh-81px)] lg:grid-cols-[22rem_1fr]">
          {conversationList}
          <section className="grid place-items-center px-5 py-16 sm:px-8">
            <div className="max-w-md text-center">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
                Booking conversations
              </p>
              <h1 className="mt-3 font-serif text-4xl">
                {acceptedBookings.length > 0
                  ? 'Choose a conversation.'
                  : 'No eligible conversations.'}
              </h1>
              <p className="mt-4 text-sm leading-7 text-ink/65">
                Chat is available only for accepted demo bookings. Pending,
                declined and cancelled requests cannot use messaging.
              </p>
            </div>
          </section>
        </main>
      </div>
    )
  }

  if (!selectedBooking) {
    return (
      <div className="min-h-[100svh] bg-[#F7E7CD] text-ink">
        <MessagesHeader />
        <main className="mx-auto grid max-w-[90rem] min-h-[calc(100svh-81px)] lg:grid-cols-[22rem_1fr]">
          {conversationList}
          <section className="grid place-items-center px-5 py-16 sm:px-8">
            <div className="max-w-md text-center">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
                Chat unavailable
              </p>
              <h1 className="mt-3 font-serif text-4xl">
                This booking is not eligible for chat.
              </h1>
              <p className="mt-4 text-sm leading-7 text-ink/65">
                Only accepted demo bookings can use this conversation.
              </p>
              <a
                href="/girls/bookings"
                className="mt-6 inline-block border-b border-ink pb-1 text-sm font-semibold"
              >
                View demo bookings
              </a>
            </div>
          </section>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-[100svh] bg-[#F7E7CD] text-ink">
      <MessagesHeader />
      <main className="mx-auto grid max-w-[90rem] min-h-[calc(100svh-81px)] lg:grid-cols-[22rem_1fr]">
        {conversationList}
        <section className="grid min-w-0 lg:grid-cols-[1fr_22rem]">
          <div className="flex min-h-[calc(100svh-81px)] flex-col border-b border-ink/20 lg:border-b-0 lg:border-r">
            <div className="border-b border-ink/20 px-5 py-6 sm:px-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
                Accepted demo booking
              </p>
              <h1 className="mt-2 font-serif text-3xl">
                {selectedBooking.companionName}
              </h1>
              <p className="mt-1 text-sm text-ink/60">
                {selectedBooking.activity} · {formatDate(selectedBooking.date)} · {selectedBooking.startTime}
              </p>
            </div>

            <div className="flex-1 px-5 py-6 sm:px-8">
              {messages.length === 0 ? (
                <div className="border-y border-ink/20 py-8">
                  <h2 className="font-serif text-2xl">No messages yet.</h2>
                  <p className="mt-2 text-sm leading-6 text-ink/65">
                    This is a demo conversation. You can add a customer message,
                    but no companion reply will be generated.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {messages.map((message) => (
                    <article
                      key={message.id}
                      className={`max-w-lg border border-ink/15 p-4 ${
                        message.sender === 'customer' ? 'ml-auto bg-cream' : 'bg-white/35'
                      }`}
                    >
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-plum">
                        {message.sender === 'customer' ? 'You · Demo customer' : 'TimeMate system'}
                      </p>
                      <p className="mt-2 text-sm leading-6">{message.text}</p>
                      <time className="mt-3 block text-xs text-ink/55" dateTime={message.timestamp}>
                        {formatTime(message.timestamp)}
                      </time>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {isBlocked ? (
              <div className="border-t border-ink/20 px-5 py-5 text-sm text-ink/65 sm:px-8">
                This demo conversation is blocked. No further messages can be sent.
              </div>
            ) : (
              <form onSubmit={sendMessage} className="border-t border-ink/20 px-5 py-5 sm:px-8">
                <label>
                  <span className="text-sm font-semibold">Message</span>
                  <textarea
                    value={messageText}
                    onChange={(event) => {
                      setMessageText(event.target.value)
                      setMessageError('')
                    }}
                    rows={3}
                    placeholder="Write a demo message"
                    className="mt-2 w-full border border-ink/20 bg-transparent p-3 text-sm outline-none focus:border-plum"
                  />
                </label>
                {messageError && (
                  <p className="mt-2 text-sm text-[#9A3F35]">{messageError}</p>
                )}
                <button
                  type="submit"
                  className="mt-4 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream"
                >
                  Send demo message
                </button>
              </form>
            )}
          </div>

          <aside className="px-5 py-6 sm:px-8 lg:px-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Meeting venue
            </p>
            <h2 className="mt-2 font-serif text-2xl">Agree on a public place.</h2>
            <p className="mt-3 text-sm leading-6 text-ink/65">
              Public venue name and general area only. Home addresses and live
              GPS location are never shown.
            </p>

            {venueProposal ? (
              <div className="mt-6 border-y border-ink/20 py-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/55">
                  Demo venue proposal · {venueProposal.status}
                </p>
                <h3 className="mt-3 font-serif text-xl">{venueProposal.venueName}</h3>
                <p className="mt-1 text-sm text-ink/65">{venueProposal.area}</p>
                {venueProposal.requestedChange && (
                  <p className="mt-3 text-sm text-ink/65">
                    Requested change: {venueProposal.requestedChange}
                  </p>
                )}

                {venueProposal.status === 'Proposed' && (
                  <div className="mt-5 flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        demoChatApi.acceptVenueProposal(selectedBooking.referenceId)
                      }
                      className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-cream"
                    >
                      Accept public venue
                    </button>
                    <button
                      type="button"
                      onClick={() => setChangeOpen((current) => !current)}
                      className="border-b border-ink pb-1 text-sm font-semibold"
                    >
                      Request venue change
                    </button>
                  </div>
                )}

                {changeOpen && (
                  <form onSubmit={submitVenueChange} className="mt-5">
                    <label>
                      <span className="text-sm font-semibold">Suggested public venue or area</span>
                      <input
                        value={changeRequest}
                        onChange={(event) => {
                          setChangeRequest(event.target.value)
                          setChangeError('')
                        }}
                        className="mt-2 h-11 w-full border border-ink/20 bg-transparent px-3 text-sm"
                      />
                    </label>
                    {changeError && (
                      <p className="mt-2 text-sm text-[#9A3F35]">{changeError}</p>
                    )}
                    <button type="submit" className="mt-3 text-sm font-semibold text-plum">
                      Save change request
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <p className="mt-5 border-y border-ink/20 py-5 text-sm text-ink/65">
                No venue proposal exists for this demo booking.
              </p>
            )}

            <div className="mt-8 border-t border-ink/20 pt-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
                Safety
              </p>
              <button
                type="button"
                onClick={() => setReportOpen((current) => !current)}
                className="mt-4 block text-sm font-semibold"
              >
                Report demo conversation
              </button>
              <button
                type="button"
                onClick={blockConversation}
                className="mt-4 block text-sm font-semibold text-plum"
              >
                Block demo companion
              </button>
              {isReported && (
                <p className="mt-4 text-sm text-ink/65">
                  Demo report saved locally. No real report was sent.
                </p>
              )}
              {isBlocked && (
                <p className="mt-4 text-sm text-ink/65">
                  Demo companion blocked locally.
                </p>
              )}
              {reportOpen && (
                <form onSubmit={submitReport} className="mt-5">
                  <label>
                    <span className="text-sm font-semibold">Report reason</span>
                    <select
                      value={reportReason}
                      onChange={(event) => setReportReason(event.target.value)}
                      className="mt-2 h-11 w-full border border-ink/20 bg-transparent px-3 text-sm"
                    >
                      <option value="">Choose reason</option>
                      <option>Inappropriate behavior</option>
                      <option>Unsafe meeting request</option>
                      <option>Spam or misleading information</option>
                    </select>
                  </label>
                  <button type="submit" className="mt-3 text-sm font-semibold text-plum">
                    Save demo report
                  </button>
                </form>
              )}
            </div>
          </aside>
        </section>
      </main>
    </div>
  )
}

function MessagesHeader() {
  return (
    <header className="border-b border-ink/15 bg-cream px-5 py-4 sm:px-8 lg:px-12">
      <div className="mx-auto flex max-w-[90rem] items-center justify-between">
        <a href="/" aria-label="TimeMate home" className="font-serif text-2xl italic">
          TimeMate
        </a>
        <nav aria-label="Messages navigation" className="flex items-center gap-5">
          <a href="/girls/dashboard" className="text-sm font-semibold hover:text-plum">
            Dashboard
          </a>
          <a href="/girls/bookings" className="text-sm font-semibold hover:text-plum">
            Bookings
          </a>
          <a href="/girls/profile" className="text-sm font-semibold hover:text-plum">
            Profile
          </a>
        </nav>
      </div>
    </header>
  )
}
