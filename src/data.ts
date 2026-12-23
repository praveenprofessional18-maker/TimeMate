import type { Companion } from './types'

export const categories = [
  {
    title: 'Coffee & conversation',
    activity: 'Coffee & conversation',
    description: 'A relaxed chat over something warm.',
  },
  {
    title: 'Movies & shows',
    activity: 'Movies',
    description: 'Share a story on the big screen.',
  },
  {
    title: 'Shopping & errands',
    activity: 'Shopping',
    description: 'Make an ordinary task feel lighter.',
  },
  {
    title: 'Museums & galleries',
    activity: 'Museum & gallery',
    description: 'Explore art, history and fresh ideas.',
  },
]

export const companions: Companion[] = [
  {
    id: 1,
    name: 'Maya',
    initials: 'M',
    city: 'Chennai',
    activity: 'Coffee & conversation',
    duration: '2 hours',
    availabilityDates: ['2026-12-23', '2026-12-24', '2026-12-26'],
    interests: ['Books', 'Coffee', 'Local stories'],
    bio: 'A thoughtful listener who enjoys quiet cafés and unhurried conversation.',
    accent: 'from-[#A16F94] to-[#494F78]',
  },
  {
    id: 2,
    name: 'Arjun',
    initials: 'A',
    city: 'Bengaluru',
    activity: 'Movies',
    duration: '3 hours',
    availabilityDates: ['2026-12-23', '2026-12-25', '2026-12-27'],
    interests: ['Cinema', 'Food', 'Live music'],
    bio: 'An easygoing movie fan who loves discovering independent films.',
    accent: 'from-[#494F78] to-[#30232D]',
  },
  {
    id: 3,
    name: 'Lina',
    initials: 'L',
    city: 'Mumbai',
    activity: 'Shopping',
    duration: '2 hours',
    availabilityDates: ['2026-12-24', '2026-12-26', '2026-12-28'],
    interests: ['Design', 'Markets', 'Street food'],
    bio: 'A curious explorer for lively markets, thoughtful finds and good snacks.',
    accent: 'from-[#E6B16C] to-[#A16F94]',
  },
]
