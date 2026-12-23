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

const readJson = <T>(key: string, fallback: T): T => {
  const stored = window.localStorage.getItem(key)
  if (!stored) return fallback
  try {
    return JSON.parse(stored) as T
  } catch (error) {
    console.error('Unable to read safe demo settings.', error)
    return fallback
  }
}

export const getDemoProfileSnapshot = () => {
  if (!profileCache) {
    profileCache = readJson(profileStorageKey, defaultProfile)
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
    settingsCache = { ...readJson(settingsStorageKey, defaultSettings), sharePublicVenueOnly: true }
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
