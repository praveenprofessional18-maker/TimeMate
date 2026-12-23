import { demoBookingApi } from './bookingApi'
import type {
  DemoChatMessage,
  MeetingVenueProposal,
} from './types'

export type ChatApi = {
  listMessages: (bookingReference: string) => DemoChatMessage[]
  sendCustomerMessage: (bookingReference: string, text: string) => DemoChatMessage | null
  markRead: (bookingReference: string) => void
  getVenueProposal: (bookingReference: string) => MeetingVenueProposal | null
  acceptVenueProposal: (bookingReference: string) => MeetingVenueProposal | null
  requestVenueChange: (
    bookingReference: string,
    requestedChange: string,
  ) => MeetingVenueProposal | null
  reportConversation: (bookingReference: string, reason: string) => void
  blockConversation: (bookingReference: string, companionName: string) => void
  unblockConversation: (bookingReference: string) => void
  listBlockedConversations: () => Array<{
    referenceId: string
    companionName: string
  }>
}

export type BoysChatApi = {
  listMessages: (bookingReference: string) => DemoChatMessage[]
  sendCompanionMessage: (bookingReference: string, text: string) => DemoChatMessage
  respondToVenueChange: (
    bookingReference: string,
    status: 'Accepted' | 'Declined',
  ) => MeetingVenueProposal | null
}

type ChatStore = {
  messages: DemoChatMessage[]
  venueProposals: MeetingVenueProposal[]
  reported: string[]
  blocked: string[]
  blockedCompanionNames: Record<string, string>
}

const storageKey = 'timemate-demo-chat'

const seedStore = (): ChatStore => ({
  messages: [
    {
      id: 'TM-SYSTEM-2401',
      bookingReference: 'TM-DEMO-2401',
      sender: 'system',
      kind: 'venue-proposal',
      text: 'A demo public venue proposal is ready for your review.',
      timestamp: new Date().toISOString(),
      read: false,
    },
  ],
  venueProposals: [
    {
      bookingReference: 'TM-DEMO-2401',
      venueName: 'The Reading Room Cafe',
      area: 'Nungambakkam, Chennai',
      status: 'Proposed',
    },
  ],
  reported: [],
  blocked: [],
  blockedCompanionNames: {},
})

let storeCache: ChatStore | null = null
const listeners = new Set<() => void>()

const readStore = (): ChatStore => {
  if (storeCache) return storeCache
  const stored = window.localStorage.getItem(storageKey)
  if (!stored) {
    storeCache = seedStore()
    window.localStorage.setItem(storageKey, JSON.stringify(storeCache))
    return storeCache
  }

  try {
    const parsed = JSON.parse(stored) as ChatStore
    if (
      !Array.isArray(parsed.messages) ||
      !Array.isArray(parsed.venueProposals) ||
      !Array.isArray(parsed.reported) ||
      !Array.isArray(parsed.blocked)
    ) {
      throw new Error('Stored demo chat has an invalid shape.')
    }
    storeCache = parsed
  } catch (error) {
    console.error('Unable to read demo chat.', error)
    storeCache = seedStore()
    window.localStorage.setItem(storageKey, JSON.stringify(storeCache))
  }
  return storeCache
}

const saveStore = (store: ChatStore) => {
  storeCache = store
  window.localStorage.setItem(storageKey, JSON.stringify(store))
  listeners.forEach((listener) => listener())
}

export const demoChatApi: ChatApi = {
  listMessages: (bookingReference) =>
    readStore().messages.filter(
      (message) => message.bookingReference === bookingReference,
    ),
  sendCustomerMessage: (bookingReference, text) => {
    const cleaned = text.trim()
    if (!cleaned || cleaned.length > 1000 ||
        readStore().blocked.includes(bookingReference) ||
        !demoBookingApi.list().some(item => item.referenceId === bookingReference && item.status === 'Accepted')) {
      return null
    }
    const message: DemoChatMessage = {
      id: `TM-MESSAGE-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      bookingReference,
      sender: 'customer',
      kind: 'text',
      text: cleaned,
      timestamp: new Date().toISOString(),
      read: true,
    }
    saveStore({
      ...readStore(),
      messages: [...readStore().messages, message],
    })
    return message
  },
  markRead: (bookingReference) => {
    const store = readStore()
    saveStore({
      ...store,
      messages: store.messages.map((message) =>
        message.bookingReference === bookingReference
          ? { ...message, read: true }
          : message,
      ),
    })
  },
  getVenueProposal: (bookingReference) =>
    readStore().venueProposals.find(
      (proposal) => proposal.bookingReference === bookingReference,
    ) ?? null,
  acceptVenueProposal: (bookingReference) => {
    const store = readStore()
    const proposal = store.venueProposals.find(
      (item) => item.bookingReference === bookingReference,
    )
    if (!proposal || proposal.status !== 'Proposed' ||
        store.blocked.includes(bookingReference) ||
        !demoBookingApi.list().some(item => item.referenceId === bookingReference && item.status === 'Accepted')) return null
    const updated = {
      ...proposal,
      status: 'Accepted' as const,
      requestedChange: undefined,
    }
    saveStore({
      ...store,
      venueProposals: store.venueProposals.map((item) =>
        item.bookingReference === bookingReference ? updated : item,
      ),
    })
    return updated
  },
  requestVenueChange: (bookingReference, requestedChange) => {
    const store = readStore()
    const proposal = store.venueProposals.find(
      (item) => item.bookingReference === bookingReference,
    )
    const cleaned = requestedChange.trim()
    if (!proposal || proposal.status !== 'Proposed' || !cleaned || cleaned.length > 200 ||
        store.blocked.includes(bookingReference) ||
        !demoBookingApi.list().some(item => item.referenceId === bookingReference && item.status === 'Accepted')) return null
    const updated = {
      ...proposal,
      status: 'Change requested' as const,
      requestedChange: cleaned,
    }
    saveStore({
      ...store,
      venueProposals: store.venueProposals.map((item) =>
        item.bookingReference === bookingReference ? updated : item,
      ),
    })
    return updated
  },
  reportConversation: (bookingReference, reason) => {
    const store = readStore()
    saveStore({
      ...store,
      reported: [...store.reported, `${bookingReference}:${reason}`],
    })
  },
  blockConversation: (bookingReference, companionName) => {
    const store = readStore()
    saveStore({
      ...store,
      blocked: [...new Set([...store.blocked, bookingReference])],
      blockedCompanionNames: {
        ...(store.blockedCompanionNames ?? {}),
        [bookingReference]: companionName,
      },
    })
  },
  unblockConversation: (bookingReference) => {
    const store = readStore()
    saveStore({
      ...store,
      blocked: store.blocked.filter((id) => id !== bookingReference),
      blockedCompanionNames: Object.fromEntries(
        Object.entries(store.blockedCompanionNames ?? {}).filter(
          ([id]) => id !== bookingReference,
        ),
      ),
    })
  },
  listBlockedConversations: () =>
    readStore().blocked.map((referenceId) => ({
      referenceId,
      companionName:
        readStore().blockedCompanionNames?.[referenceId] ?? 'Demo companion',
    })),
}

export const subscribeToDemoChat = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getDemoChatSnapshot = () => readStore()
