import type {
  DemoDispute,
  DemoSafetyReport,
} from './types'

export type SafetyApi = {
  listReports: () => DemoSafetyReport[]
  createReport: (
    input: Omit<DemoSafetyReport, 'id' | 'createdAt'>,
  ) => DemoSafetyReport
  listDisputes: () => DemoDispute[]
  createDispute: (
    input: Omit<DemoDispute, 'id' | 'status' | 'createdAt'>,
  ) => DemoDispute
}

const storageKey = 'timemate-demo-safety'
type SafetyStore = {
  reports: DemoSafetyReport[]
  disputes: DemoDispute[]
}

let safetyCache: SafetyStore | null = null
const listeners = new Set<() => void>()

const readSafety = (): SafetyStore => {
  if (safetyCache) return safetyCache
  const stored = window.localStorage.getItem(storageKey)
  if (!stored) {
    safetyCache = { reports: [], disputes: [] }
    return safetyCache
  }

  try {
    const parsed = JSON.parse(stored) as SafetyStore
    if (!Array.isArray(parsed.reports) || !Array.isArray(parsed.disputes)) {
      throw new Error('Stored demo safety data is invalid.')
    }
    safetyCache = parsed
  } catch (error) {
    console.error('Unable to read demo safety data.', error)
    safetyCache = { reports: [], disputes: [] }
  }
  return safetyCache
}

const saveSafety = (store: SafetyStore) => {
  safetyCache = store
  window.localStorage.setItem(storageKey, JSON.stringify(store))
  listeners.forEach((listener) => listener())
}

export const demoSafetyApi: SafetyApi = {
  listReports: () => readSafety().reports,
  createReport: (input) => {
    const report: DemoSafetyReport = {
      ...input,
      id: `REPORT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    }
    saveSafety({ ...readSafety(), reports: [...readSafety().reports, report] })
    return report
  },
  listDisputes: () => readSafety().disputes,
  createDispute: (input) => {
    const dispute: DemoDispute = {
      ...input,
      id: `DISPUTE-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      status: 'Submitted',
      createdAt: new Date().toISOString(),
    }
    saveSafety({
      ...readSafety(),
      disputes: [...readSafety().disputes, dispute],
    })
    return dispute
  },
}

export const subscribeToDemoSafety = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getDemoSafetySnapshot = () => readSafety()
