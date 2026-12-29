import { useState } from 'react'
import { login, registerCustomer } from '../api/auth'
import { isApiEnabled } from '../api/client'

type GirlsAuthPageProps = {
  mode: 'register' | 'login'
}

type FieldErrors = Partial<Record<string, string>>

const inputClass =
  'mt-2 h-12 w-full border-b border-ink/25 bg-transparent px-0 text-base text-ink outline-none transition focus:border-plum'

const isAtLeastEighteen = (dateOfBirth: string) => {
  const birthDate = new Date(`${dateOfBirth}T00:00:00`)
  if (Number.isNaN(birthDate.getTime())) return false

  const today = new Date()
  const eighteenthBirthday = new Date(
    birthDate.getFullYear() + 18,
    birthDate.getMonth(),
    birthDate.getDate(),
  )

  return eighteenthBirthday <= today
}

export function GirlsAuthPage({ mode }: GirlsAuthPageProps) {
  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})

  const [serverError, setServerError] = useState('')
  const [pending, setPending] = useState(false)

  const isRegister = mode === 'register'
  const minPassword = isApiEnabled ? 10 : 8

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const nextErrors: FieldErrors = {}

    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')

    if (!email || !email.includes('@')) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (password.length < minPassword) {
      nextErrors.password = `Use at least ${minPassword} characters.`
    }

    if (isRegister) {
      const name = String(form.get('name') ?? '').trim()
      const dateOfBirth = String(form.get('dateOfBirth') ?? '')
      const city = String(form.get('city') ?? '').trim()
      const confirmPassword = String(form.get('confirmPassword') ?? '')
      if (!name) nextErrors.name = 'Enter your name.'
      if (!dateOfBirth) {
        nextErrors.dateOfBirth = 'Enter your date of birth.'
      } else if (!isAtLeastEighteen(dateOfBirth)) {
        nextErrors.dateOfBirth = 'You must be 18 or older.'
      }
      if (!city) nextErrors.city = 'Enter your city.'
      if (confirmPassword !== password) {
        nextErrors.confirmPassword = 'Passwords do not match.'
      }
      if (!form.get('consent')) {
        nextErrors.consent = 'Confirm that you are 18 or older.'
      }
    }

    setErrors(nextErrors)
    const bio = String(form.get('bio') ?? '').trim()
    if (isRegister && isApiEnabled && !bio) nextErrors.bio = 'Write a short bio.'

    setErrors({ ...nextErrors })
    if (Object.keys(nextErrors).length > 0) return
    if (!isApiEnabled) {
      setSubmitted(true)
      return
    }

    setServerError('')
    setPending(true)
    const action = isRegister
      ? registerCustomer({
          email,
          password,
          bio,
          full_name: String(form.get('name')).trim(),
          date_of_birth: String(form.get('dateOfBirth')),
          city: String(form.get('city')).trim(),
        })
      : login({ email, password })
    action
      .then(() => window.location.assign('/girls/live'))
      .catch((error: Error) => setServerError(error.message))
      .finally(() => setPending(false))
  }

  return (
    <div className="min-h-[100svh] bg-cream text-ink">
      <header className="border-b border-ink/15 px-5 py-5 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between">
          <a
            href="/"
            aria-label="TimeMate home"
            className="font-serif text-2xl italic text-ink"
          >
            TimeMate
          </a>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
            Girls Module
          </span>
        </div>
      </header>

      <main className="mx-auto grid min-h-[calc(100svh-81px)] max-w-[90rem] lg:grid-cols-[0.9fr_1.1fr]">
        <section className="relative hidden overflow-hidden bg-ink px-12 py-16 text-cream lg:flex lg:flex-col lg:justify-between">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(90deg,rgba(48,35,45,.92)_0%,rgba(48,35,45,.72)_52%,rgba(48,35,45,.28)_100%)]"
          />
          <div
            aria-hidden="true"
            className="hero-background absolute inset-0 opacity-70"
          />
          <div className="relative z-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">
              Customer registration
            </p>
            <h1 className="mt-5 max-w-xl font-serif text-5xl leading-tight">
              Find good company for moments that matter.
            </h1>
          </div>
          <p className="relative z-10 max-w-md text-sm leading-7 text-cream/70">
            TimeMate customers browse companions for respectful, public,
            time-based experiences.
            {!isApiEnabled &&
              ' This demo page does not create an account or send your information anywhere.'}
          </p>
        </section>

        <section className="flex items-center px-5 py-14 sm:px-8 lg:px-16">
          <div className="w-full max-w-xl">
            {submitted ? (
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
                  Demo complete
                </p>
                <h1 className="mt-4 font-serif text-4xl sm:text-5xl">
                  {isRegister ? 'Your details were checked.' : 'Your login was checked.'}
                </h1>
                <p className="mt-5 max-w-lg text-base leading-7 text-ink/65">
                  This frontend demo does not create an account or authenticate
                  credentials. You can return to TimeMate or try the other Girls
                  Module page.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a
                    href="/"
                    className="inline-flex items-center justify-center rounded-full bg-ink px-6 py-3 font-semibold text-cream"
                  >
                    Return to TimeMate
                  </a>
                  <a
                    href={isRegister ? '/girls/login' : '/girls/register'}
                    className="inline-flex items-center justify-center rounded-full border border-ink/25 px-6 py-3 font-semibold"
                  >
                    {isRegister ? 'Go to login' : 'Create a profile'}
                  </a>
                </div>
              </div>
            ) : (
              <>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">
                  {isRegister ? 'Create your customer profile' : 'Welcome back'}
                </p>
                <h1 className="mt-4 font-serif text-4xl sm:text-5xl">
                  {isRegister ? 'Tell us about yourself.' : 'Sign in to your profile.'}
                </h1>
                <p className="mt-4 max-w-lg text-sm leading-6 text-ink/65">
                  {isRegister
                    ? 'Use this demo form to explore the Girls Module registration flow.'
                    : 'Use this demo form to explore the Girls Module login flow.'}
                  {!isApiEnabled && ' No details are stored or sent.'}
                </p>

                <form className="mt-10" onSubmit={submit} noValidate>
                  {isRegister && (
                    <>
                      <label className="block">
                        <span className="text-sm font-semibold">Full name</span>
                        <input
                          name="name"
                          autoComplete="name"
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? 'name-error' : undefined}
                          className={inputClass}
                        />
                        {errors.name && (
                          <span id="name-error" className="mt-2 block text-sm text-[#9A3F35]">
                            {errors.name}
                          </span>
                        )}
                      </label>

                      <label className="mt-7 block">
                        <span className="text-sm font-semibold">Date of birth</span>
                        <input
                          name="dateOfBirth"
                          type="date"
                          autoComplete="bday"
                          max={new Date().toISOString().slice(0, 10)}
                          aria-invalid={Boolean(errors.dateOfBirth)}
                          aria-describedby={
                            errors.dateOfBirth ? 'date-of-birth-error' : undefined
                          }
                          className={inputClass}
                        />
                        {errors.dateOfBirth && (
                          <span
                            id="date-of-birth-error"
                            className="mt-2 block text-sm text-[#9A3F35]"
                          >
                            {errors.dateOfBirth}
                          </span>
                        )}
                      </label>

                      <label className="mt-7 block">
                        <span className="text-sm font-semibold">City</span>
                        <input
                          name="city"
                          autoComplete="address-level2"
                          aria-invalid={Boolean(errors.city)}
                          aria-describedby={errors.city ? 'city-error' : undefined}
                          className={inputClass}
                        />
                        {errors.city && (
                          <span id="city-error" className="mt-2 block text-sm text-[#9A3F35]">
                            {errors.city}
                          </span>
                        )}
                      </label>
                    </>
                  )}

                  {isRegister && isApiEnabled && (
                    <label className="mt-7 block">
                      <span className="text-sm font-semibold">Short bio</span>
                      <input name="bio" maxLength={1000} className={inputClass} />
                      {errors.bio && (
                        <span className="mt-2 block text-sm text-[#9A3F35]">{errors.bio}</span>
                      )}
                    </label>
                  )}

                  <label className="mt-7 block">
                    <span className="text-sm font-semibold">Email address</span>
                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      className={inputClass}
                    />
                    {errors.email && (
                      <span id="email-error" className="mt-2 block text-sm text-[#9A3F35]">
                        {errors.email}
                      </span>
                    )}
                  </label>

                  <label className="mt-7 block">
                    <span className="text-sm font-semibold">Password</span>
                    <input
                      name="password"
                      type="password"
                      autoComplete={isRegister ? 'new-password' : 'current-password'}
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={errors.password ? 'password-error' : undefined}
                      className={inputClass}
                    />
                    {errors.password && (
                      <span id="password-error" className="mt-2 block text-sm text-[#9A3F35]">
                        {errors.password}
                      </span>
                    )}
                  </label>

                  {isRegister && (
                    <>
                      <label className="mt-7 block">
                        <span className="text-sm font-semibold">Confirm password</span>
                        <input
                          name="confirmPassword"
                          type="password"
                          autoComplete="new-password"
                          aria-invalid={Boolean(errors.confirmPassword)}
                          aria-describedby={
                            errors.confirmPassword ? 'confirm-password-error' : undefined
                          }
                          className={inputClass}
                        />
                        {errors.confirmPassword && (
                          <span
                            id="confirm-password-error"
                            className="mt-2 block text-sm text-[#9A3F35]"
                          >
                            {errors.confirmPassword}
                          </span>
                        )}
                      </label>

                      <label className="mt-8 flex items-start gap-3 text-sm leading-6">
                        <input
                          name="consent"
                          type="checkbox"
                          aria-invalid={Boolean(errors.consent)}
                          aria-describedby={errors.consent ? 'consent-error' : undefined}
                          className="mt-1 size-4 accent-plum"
                        />
                        <span>I confirm that I am 18 or older and agree to respectful, non-sexual companionship.</span>
                      </label>
                      {errors.consent && (
                        <span id="consent-error" className="mt-2 block text-sm text-[#9A3F35]">
                          {errors.consent}
                        </span>
                      )}
                    </>
                  )}

                  {serverError && (
                    <p role="alert" className="mt-7 text-sm text-[#9A3F35]">
                      {serverError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={pending}
                    className="mt-9 w-full rounded-full bg-[linear-gradient(110deg,#F4D79A_0%,#E6B16C_48%,#BC7648_100%)] px-6 py-3.5 font-semibold text-ink transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum"
                  >
                    {pending
                      ? 'Please wait…'
                      : isApiEnabled
                        ? isRegister ? 'Create account' : 'Sign in'
                        : isRegister ? 'Create demo profile' : 'Continue to demo'}
                  </button>
                </form>

                <p className="mt-7 text-sm text-ink/65">
                  {isRegister ? 'Already have a profile?' : 'New to the Girls Module?'}
                  {' '}
                  <a
                    href={isRegister ? '/girls/login' : '/girls/register'}
                    className="font-semibold text-plum underline decoration-plum/35 underline-offset-4"
                  >
                    {isRegister ? 'Sign in' : 'Create a profile'}
                  </a>
                </p>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
