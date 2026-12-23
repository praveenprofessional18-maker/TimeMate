import { localDateKey } from '../calendar'
import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  getDemoProfileSnapshot,
  saveDemoProfile,
  subscribeToDemoProfile,
} from '../profileApi'
import type { CustomerProfile } from '../types'

const activityOptions = [
  'Coffee & conversation',
  'Movies',
  'Shopping & errands',
  'Museums & galleries',
  'Walk & city exploring',
]

const calculateAge = (dateOfBirth: string) => {
  const birthDate = new Date(`${dateOfBirth}T00:00:00`)
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  if (
    today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() &&
      today.getDate() < birthDate.getDate())
  ) {
    age -= 1
  }
  return age
}

export function GirlsProfilePage() {
  const profile = useSyncExternalStore(
    subscribeToDemoProfile,
    getDemoProfileSnapshot,
    getDemoProfileSnapshot,
  )
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<CustomerProfile>(profile)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!editing) setDraft(profile)
  }, [editing, profile])

  const beginEditing = () => {
    setDraft(profile)
    setErrors({})
    setEditing(true)
  }

  const cancelEditing = () => {
    setDraft(profile)
    setErrors({})
    setEditing(false)
  }

  const saveProfile = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (!draft.fullName.trim()) nextErrors.fullName = 'Enter your full name.'
    if (!draft.dateOfBirth) nextErrors.dateOfBirth = 'Enter your date of birth.'
    if (draft.dateOfBirth && calculateAge(draft.dateOfBirth) < 18) {
      nextErrors.dateOfBirth = 'Profile age must be 18 or older.'
    }
    if (!draft.city.trim()) nextErrors.city = 'Enter your city.'
    if (!draft.bio.trim()) nextErrors.bio = 'Add a short bio.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    saveDemoProfile({
      ...draft,
      fullName: draft.fullName.trim(),
      city: draft.city.trim(),
      bio: draft.bio.trim(),
    })
    setEditing(false)
  }

  const toggleActivity = (activity: string) => {
    setDraft((current) => ({
      ...current,
      preferredActivities: current.preferredActivities.includes(activity)
        ? current.preferredActivities.filter((item) => item !== activity)
        : [...current.preferredActivities, activity],
    }))
  }

  const age = calculateAge(profile.dateOfBirth)

  return (
    <div className="min-h-[100svh] bg-[#F7E7CD] text-ink">
      <header className="border-b border-ink/15 bg-cream px-5 py-4 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between">
          <a href="/" aria-label="TimeMate home" className="font-serif text-2xl italic">
            TimeMate
          </a>
          <nav aria-label="Profile navigation" className="flex items-center gap-5">
            <a href="/girls/dashboard" className="text-sm font-semibold hover:text-plum">
              Dashboard
            </a>
            <a href="/girls/settings" className="text-sm font-semibold hover:text-plum">
              Settings
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[90rem] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <section className="border-b border-ink/20 pb-10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-plum">
            Customer profile
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-6xl">
            Your TimeMate profile.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink/65">
            This is a demo profile. Changes are saved only in this browser and
            are not sent to a backend.
          </p>
        </section>

        {editing ? (
          <form onSubmit={saveProfile} className="py-10">
            <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
              <div>
                <img
                  src={profile.photo}
                  alt={`Demo profile photo for ${profile.fullName}`}
                  className="aspect-[4/5] w-full max-w-sm object-cover"
                />
                <p className="mt-4 text-sm leading-6 text-ink/65">
                  Demo profile photo. Photo uploads are not connected to a backend.
                </p>
              </div>

              <div>
                <label className="block">
                  <span className="text-sm font-semibold">Full name</span>
                  <input
                    value={draft.fullName}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, fullName: event.target.value }))
                    }
                    className="mt-2 h-12 w-full border-b border-ink/25 bg-transparent px-0"
                  />
                  {errors.fullName && (
                    <span className="mt-2 block text-sm text-[#9A3F35]">{errors.fullName}</span>
                  )}
                </label>

                <div className="mt-7 grid gap-6 sm:grid-cols-2">
                  <label>
                    <span className="text-sm font-semibold">Date of birth</span>
                    <input
                      type="date"
                      value={draft.dateOfBirth}
                      max={localDateKey()}
                      onChange={(event) =>
                        setDraft((current) => ({
                          ...current,
                          dateOfBirth: event.target.value,
                        }))
                      }
                      className="mt-2 h-12 w-full border-b border-ink/25 bg-transparent px-0"
                    />
                    {errors.dateOfBirth && (
                      <span className="mt-2 block text-sm text-[#9A3F35]">
                        {errors.dateOfBirth}
                      </span>
                    )}
                  </label>
                  <label>
                    <span className="text-sm font-semibold">City</span>
                    <input
                      value={draft.city}
                      onChange={(event) =>
                        setDraft((current) => ({ ...current, city: event.target.value }))
                      }
                      className="mt-2 h-12 w-full border-b border-ink/25 bg-transparent px-0"
                    />
                    {errors.city && (
                      <span className="mt-2 block text-sm text-[#9A3F35]">{errors.city}</span>
                    )}
                  </label>
                </div>

                <label className="mt-7 block">
                  <span className="text-sm font-semibold">Bio</span>
                  <textarea
                    value={draft.bio}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, bio: event.target.value }))
                    }
                    rows={4}
                    className="mt-2 w-full border border-ink/25 bg-transparent p-3"
                  />
                  {errors.bio && (
                    <span className="mt-2 block text-sm text-[#9A3F35]">{errors.bio}</span>
                  )}
                </label>

                <label className="mt-7 block">
                  <span className="text-sm font-semibold">Interests</span>
                  <input
                    value={draft.interests.join(', ')}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        interests: event.target.value.split(',').map((item) => item.trim()),
                      }))
                    }
                    className="mt-2 h-12 w-full border-b border-ink/25 bg-transparent px-0"
                  />
                  <span className="mt-2 block text-sm text-ink/55">
                    Separate interests with commas.
                  </span>
                </label>

                <fieldset className="mt-7">
                  <legend className="text-sm font-semibold">Preferred activities</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {activityOptions.map((activity) => (
                      <button
                        key={activity}
                        type="button"
                        aria-pressed={draft.preferredActivities.includes(activity)}
                        onClick={() => toggleActivity(activity)}
                        className={`border px-4 py-2 text-sm ${
                          draft.preferredActivities.includes(activity)
                            ? 'border-plum bg-plum text-cream'
                            : 'border-ink/20'
                        }`}
                      >
                        {activity}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="submit"
                    className="rounded-full bg-ink px-6 py-3 font-semibold text-cream"
                  >
                    Save demo changes
                  </button>
                  <button
                    type="button"
                    onClick={cancelEditing}
                    className="rounded-full border border-ink/25 px-6 py-3 font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <section className="grid gap-10 py-10 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <img
                src={profile.photo}
                alt={`Demo profile photo for ${profile.fullName}`}
                className="aspect-[4/5] w-full max-w-sm object-cover"
              />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
                {profile.city} · Demo customer
              </p>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl">{profile.fullName}</h2>
              <p className="mt-3 text-sm text-ink/60">
                {age} years old · Born {new Date(`${profile.dateOfBirth}T00:00:00`).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
              <p className="mt-6 max-w-2xl text-base leading-7 text-ink/65">{profile.bio}</p>

              <div className="mt-8 border-t border-ink/20 pt-6">
                <h3 className="font-serif text-2xl">Interests</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {profile.interests.map((interest) => (
                    <span key={interest} className="border border-ink/20 px-3 py-1.5 text-sm">
                      {interest}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8 border-t border-ink/20 pt-6">
                <h3 className="font-serif text-2xl">Preferred activities</h3>
                <ul className="mt-4 border-b border-ink/20">
                  {profile.preferredActivities.map((activity) => (
                    <li key={activity} className="border-t border-ink/20 py-3 text-sm">
                      {activity}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={beginEditing}
                className="mt-8 rounded-full bg-ink px-6 py-3 font-semibold text-cream"
              >
                Edit profile
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
