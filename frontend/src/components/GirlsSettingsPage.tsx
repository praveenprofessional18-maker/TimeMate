import { logout } from '../api/auth'
import { useState, useSyncExternalStore } from 'react'
import { demoChatApi } from '../chatApi'
import {
  clearDemoProfileData,
  getDemoSettingsSnapshot,
  saveDemoSettings,
  subscribeToDemoSettings,
} from '../profileApi'
import type { CustomerSettings } from '../types'

export function GirlsSettingsPage() {
  const settings = useSyncExternalStore(
    subscribeToDemoSettings,
    getDemoSettingsSnapshot,
    getDemoSettingsSnapshot,
  )
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteComplete, setDeleteComplete] = useState(false)
  const [blockedIds, setBlockedIds] = useState(demoChatApi.listBlockedConversations())

  const updateSetting = <K extends keyof CustomerSettings>(
    key: K,
    value: CustomerSettings[K],
  ) => {
    saveDemoSettings({ ...settings, [key]: value })
  }

  const submitPassword = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const current = String(form.get('currentPassword') ?? '')
    const next = String(form.get('newPassword') ?? '')
    const confirm = String(form.get('confirmPassword') ?? '')
    if (current.length < 8 || next.length < 8 || confirm !== next) {
      setPasswordMessage('Complete the demo fields with matching passwords of at least 8 characters.')
      return
    }
    setPasswordMessage('Demo password check complete. No password was stored or sent.')
    event.currentTarget.reset()
  }

  const deleteDemoAccount = () => {
    clearDemoProfileData()
    setDeleteComplete(true)
  }

  const unblock = (referenceId: string) => {
    demoChatApi.unblockConversation(referenceId)
    setBlockedIds(demoChatApi.listBlockedConversations())
  }

  const blockedCompanions = blockedIds

  return (
    <div className="min-h-[100svh] bg-[#F7E7CD] text-ink">
      <header className="border-b border-ink/15 bg-cream px-5 py-4 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between">
          <a href="/" aria-label="TimeMate home" className="font-serif text-2xl italic">
            TimeMate
          </a>
          <nav aria-label="Settings navigation" className="flex items-center gap-5">
            <a href="/girls/profile" className="text-sm font-semibold hover:text-plum">
              Profile
            </a>
            <a href="/girls/dashboard" className="text-sm font-semibold hover:text-plum">
              Dashboard
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[90rem] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <section className="border-b border-ink/20 pb-10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-plum">
            Customer settings
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-6xl">
            Account and privacy.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink/65">
            Demo settings are saved only in this browser. No password,
            identity document or private contact information is stored.
          </p>
        </section>

        <div className="grid gap-12 py-10 lg:grid-cols-[0.7fr_1.3fr]">
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Account settings
            </p>
            <h2 className="mt-3 font-serif text-3xl">Demo account</h2>
            <p className="mt-3 text-sm leading-6 text-ink/65">
              Real account operations remain disconnected until backend
              authentication is implemented.
            </p>
          </section>
          <div className="border-t border-ink/20">
            <div className="border-b border-ink/20 py-6">
              <p className="text-sm font-semibold">Account status</p>
              <p className="mt-2 text-sm text-ink/65">Demo profile · No real authentication</p>
            </div>
            <button
              type="button"
              onClick={() => setPasswordOpen((current) => !current)}
              className="w-full border-b border-ink/20 py-6 text-left"
            >
              <span className="block text-sm font-semibold">Change password</span>
              <span className="mt-1 block text-sm text-ink/65">
                Demo interface only; no password is stored.
              </span>
            </button>
            {passwordOpen && (
              <form onSubmit={submitPassword} className="border-b border-ink/20 py-6">
                <div className="grid gap-5 sm:grid-cols-3">
                  {[
                    ['currentPassword', 'Current password'],
                    ['newPassword', 'New password'],
                    ['confirmPassword', 'Confirm new password'],
                  ].map(([name, label]) => (
                    <label key={name}>
                      <span className="text-sm font-semibold">{label}</span>
                      <input
                        name={name}
                        type="password"
                        autoComplete="new-password"
                        className="mt-2 h-11 w-full border-b border-ink/25 bg-transparent"
                      />
                    </label>
                  ))}
                </div>
                <button type="submit" className="mt-5 text-sm font-semibold text-plum">
                  Check demo password fields
                </button>
                {passwordMessage && (
                  <p className="mt-3 text-sm leading-6 text-ink/65">{passwordMessage}</p>
                )}
              </form>
            )}
          </div>
        </div>

        <div className="grid gap-12 border-t border-ink/20 py-10 lg:grid-cols-[0.7fr_1.3fr]">
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Privacy settings
            </p>
            <h2 className="mt-3 font-serif text-3xl">Keep plans considered.</h2>
          </section>
          <div className="border-t border-ink/20">
            <label className="flex items-center justify-between border-b border-ink/20 py-6">
              <span>
                <span className="block text-sm font-semibold">Profile visibility</span>
                <span className="mt-1 block text-sm text-ink/65">
                  Control whether this demo profile is visible.
                </span>
              </span>
              <select
                value={settings.profileVisibility}
                onChange={(event) =>
                  updateSetting(
                    'profileVisibility',
                    event.target.value as CustomerSettings['profileVisibility'],
                  )
                }
                className="ml-5 border border-ink/20 bg-transparent px-3 py-2"
              >
                <option>Visible</option>
                <option>Private</option>
              </select>
            </label>
            <label className="flex items-center justify-between border-b border-ink/20 py-6">
              <span>
                <span className="block text-sm font-semibold">Public venues only</span>
                <span className="mt-1 block text-sm text-ink/65">
                  Keep meeting proposals limited to public places.
                </span>
              </span>
              <input
                type="checkbox"
                checked={settings.sharePublicVenueOnly}
                onChange={(event) =>
                  updateSetting('sharePublicVenueOnly', event.target.checked)
                }
                className="size-5 accent-plum"
              />
            </label>
          </div>
        </div>

        <div className="grid gap-12 border-t border-ink/20 py-10 lg:grid-cols-[0.7fr_1.3fr]">
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Notification preferences
            </p>
            <h2 className="mt-3 font-serif text-3xl">Choose what you hear.</h2>
          </section>
          <div className="border-t border-ink/20">
            {[
              ['bookingNotifications', 'Booking updates'],
              ['messageNotifications', 'New message updates'],
              ['marketingNotifications', 'TimeMate news'],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center justify-between border-b border-ink/20 py-6">
                <span className="text-sm font-semibold">{label}</span>
                <input
                  type="checkbox"
                  checked={settings[key as keyof CustomerSettings] as boolean}
                  onChange={(event) =>
                    updateSetting(
                      key as keyof CustomerSettings,
                      event.target.checked,
                    )
                  }
                  className="size-5 accent-plum"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="grid gap-12 border-t border-ink/20 py-10 lg:grid-cols-[0.7fr_1.3fr]">
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Blocked companions
            </p>
            <h2 className="mt-3 font-serif text-3xl">Your safety choices.</h2>
          </section>
          <div className="border-t border-ink/20">
            {blockedCompanions.length > 0 ? (
              blockedCompanions.map((companion) => (
                <div key={companion.referenceId} className="flex items-center justify-between border-b border-ink/20 py-5">
                  <span className="text-sm font-semibold">{companion.companionName}</span>
                  <button
                    type="button"
                    onClick={() => unblock(companion.referenceId)}
                    className="text-sm font-semibold text-plum"
                  >
                    Unblock demo companion
                  </button>
                </div>
              ))
            ) : (
              <p className="border-b border-ink/20 py-6 text-sm text-ink/65">
                No demo companions are currently blocked.
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-12 border-t border-ink/20 py-10 lg:grid-cols-[0.7fr_1.3fr]">
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
              Account actions
            </p>
            <h2 className="mt-3 font-serif text-3xl">Leave or delete.</h2>
          </section>
          <div className="border-t border-ink/20">
            <a
              href="/girls/login"
              onClick={(event) => {
                event.preventDefault()
                logout()
                  .catch(console.error)
                  .finally(() => window.location.assign('/girls/login'))
              }}
              className="block border-b border-ink/20 py-6 text-sm font-semibold"
            >
              Logout
            </a>
            <button
              type="button"
              onClick={() => setDeleteOpen((current) => !current)}
              className="block w-full border-b border-ink/20 py-6 text-left text-sm font-semibold text-[#9A3F35]"
            >
              Delete demo account data
            </button>
            {deleteOpen && !deleteComplete && (
              <div className="border-b border-ink/20 py-6">
                <p className="text-sm leading-6 text-ink/65">
                  This clears demo profile and settings data from this browser.
                  It does not delete a real account or backend data.
                </p>
                <button
                  type="button"
                  onClick={deleteDemoAccount}
                  className="mt-4 rounded-full bg-[#9A3F35] px-5 py-3 text-sm font-semibold text-cream"
                >
                  Confirm demo deletion
                </button>
              </div>
            )}
            {deleteComplete && (
              <p className="border-b border-ink/20 py-6 text-sm text-ink/65">
                Demo profile and settings data were cleared. No real account was deleted.
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
