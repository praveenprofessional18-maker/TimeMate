import type { CustomerProfile, CustomerSettings } from './types'

const profileStorageKey = 'timemate-demo-profile'
const settingsStorageKey = 'timemate-demo-settings'

const defaultProfile: CustomerProfile = {
  fullName: 'Aditi Rao',
  dateOfBirth: '1998-07-16',
  city: 'Chennai',
  bio: 'I enjoy calm cafés, films, galleries and plans that leave room for a good conversation.',
  interests: ['Books', 'Coffee', 'Independent cinema'],
  preferredActivities: ['Coffee & conversation', 'Movies', 'Museums & galleries'],
  photo: '/images/aditi-profile.svg',
}

const defaultSettings: CustomerSettings = {
  profileVisibility: 'Visible',
  sharePublicVenueOnly: true,
  bookingNotifications: true,
  messageNotifications: true,
  marketingNotifications: false,
}

let profileCache: CustomerProfile | null = null
let settingsCache: CustomerSettings | null = null
const profileListeners = new Set<() => void>()
const settingsListeners = new Set<() => void>()

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(item => typeof item === 'string')

const isProfile = (value: unknown): value is CustomerProfile =>
  isRecord(value) && ['fullName', 'dateOfBirth', 'city', 'bio', 'photo'].every(
    key => typeof value[key] === 'string',
  ) && isStringArray(value.interests) && isStringArray(value.preferredActivities)

const isSettings = (value: unknown): value is CustomerSettings =>
  isRecord(value) && ['Visible', 'Private'].includes(String(value.profileVisibility)) &&
    ['sharePublicVenueOnly', 'bookingNotifications', 'messageNotifications', 'marketingNotifications'].every(
      key => typeof value[key] === 'boolean',
    )

const readJson = <T>(key: string, fallback: T, validate: (value: unknown) => value is T): T => {
  const stored = window.localStorage.getItem(key)
  if (!stored) return fallback
  try {
    const parsed: unknown = JSON.parse(stored)
    return validate(parsed) ? parsed : fallback
  } catch (error) {
    console.error('Unable to read safe demo settings.', error)
    return fallback
  }
}

export const getDemoProfileSnapshot = () => {
  if (!profileCache) {
    profileCache = readJson(profileStorageKey, defaultProfile, isProfile)
  }
  return profileCache
}

export const saveDemoProfile = (profile: CustomerProfile) => {
  profileCache = profile
  window.localStorage.setItem(profileStorageKey, JSON.stringify(profile))
  profileListeners.forEach((listener) => listener())
}

export const subscribeToDemoProfile = (listener: () => void) => {
  profileListeners.add(listener)
  return () => profileListeners.delete(listener)
}

export const getDemoSettingsSnapshot = () => {
  if (!settingsCache) {
    settingsCache = { ...readJson(settingsStorageKey, defaultSettings, isSettings), sharePublicVenueOnly: true }
  }
  return settingsCache
}

export const saveDemoSettings = (settings: CustomerSettings) => {
  settingsCache = { ...settings, sharePublicVenueOnly: true }
  window.localStorage.setItem(settingsStorageKey, JSON.stringify(settingsCache))
  settingsListeners.forEach((listener) => listener())
}

export const subscribeToDemoSettings = (listener: () => void) => {
  settingsListeners.add(listener)
  return () => settingsListeners.delete(listener)
}

export const clearDemoProfileData = () => {
  window.localStorage.removeItem(profileStorageKey)
  window.localStorage.removeItem(settingsStorageKey)
  profileCache = defaultProfile
  settingsCache = defaultSettings
  profileListeners.forEach((listener) => listener())
  settingsListeners.forEach((listener) => listener())
}
