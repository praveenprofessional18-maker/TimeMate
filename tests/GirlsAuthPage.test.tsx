import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { GirlsAuthPage } from '../src/components/GirlsAuthPage'

const fillRegistration = async (
  overrides: Partial<Record<string, string>> = {},
) => {
  const user = userEvent.setup()
  render(<GirlsAuthPage mode="register" />)

  const values = {
    name: 'Aditi Rao',
    dateOfBirth: '2000-01-01',
    city: 'Chennai',
    email: 'aditi@example.com',
    password: 'demoPass123',
    confirmPassword: 'demoPass123',
    ...overrides,
  }

  await user.type(screen.getByLabelText('Full name'), values.name)
  await user.type(screen.getByLabelText('Date of birth'), values.dateOfBirth)
  await user.type(screen.getByLabelText('City'), values.city)
  await user.type(screen.getByLabelText('Email address'), values.email)
  await user.type(screen.getByLabelText('Password'), values.password)
  await user.type(
    screen.getByLabelText('Confirm password'),
    values.confirmPassword,
  )
  await user.click(
    screen.getByRole('checkbox', {
      name: /I confirm that I am 18 or older/,
    }),
  )

  return user
}

describe('Girls registration validation', () => {
  it('shows required-field errors for an empty submission', async () => {
    const user = userEvent.setup()
    render(<GirlsAuthPage mode="register" />)

    await user.click(screen.getByRole('button', { name: 'Create demo profile' }))

    expect(screen.getByText('Enter your name.')).toBeVisible()
    expect(screen.getByText('Enter your date of birth.')).toBeVisible()
    expect(screen.getByText('Enter your city.')).toBeVisible()
    expect(screen.getByText('Enter a valid email address.')).toBeVisible()
    expect(screen.getByText('Use at least 8 characters.')).toBeVisible()
    expect(screen.getByText('Confirm that you are 18 or older.')).toBeVisible()
  })

  it('rejects malformed email addresses', async () => {
    const user = await fillRegistration({ email: 'aditi@' })

    await user.click(screen.getByRole('button', { name: 'Create demo profile' }))

    expect(screen.getByText('Enter a valid email address.')).toBeVisible()
    expect(screen.queryByText('Your details were checked.')).not.toBeInTheDocument()
  })

  it('rejects a date of birth for someone under 18', async () => {
    const user = await fillRegistration({ dateOfBirth: '2010-01-01' })

    await user.click(screen.getByRole('button', { name: 'Create demo profile' }))

    expect(screen.getByText('You must be 18 or older.')).toBeVisible()
  })

  it('accepts someone whose eighteenth birthday is today', async () => {
    const today = new Date()
    const eighteenthBirthday = new Date(
      today.getFullYear() - 18,
      today.getMonth(),
      today.getDate(),
    )
    const dateOfBirth = [
      eighteenthBirthday.getFullYear(),
      String(eighteenthBirthday.getMonth() + 1).padStart(2, '0'),
      String(eighteenthBirthday.getDate()).padStart(2, '0'),
    ].join('-')
    const user = await fillRegistration({ dateOfBirth })

    await user.click(screen.getByRole('button', { name: 'Create demo profile' }))

    expect(screen.getByText('Your details were checked.')).toBeVisible()
  })

  it('rejects mismatched passwords', async () => {
    const user = await fillRegistration({ confirmPassword: 'different123' })

    await user.click(screen.getByRole('button', { name: 'Create demo profile' }))

    expect(screen.getByText('Passwords do not match.')).toBeVisible()
  })

  it('requires consent', async () => {
    const user = userEvent.setup()
    render(<GirlsAuthPage mode="register" />)

    await user.type(screen.getByLabelText('Full name'), 'Aditi Rao')
    await user.type(screen.getByLabelText('Date of birth'), '2000-01-01')
    await user.type(screen.getByLabelText('City'), 'Chennai')
    await user.type(screen.getByLabelText('Email address'), 'aditi@example.com')
    await user.type(screen.getByLabelText('Password'), 'demoPass123')
    await user.type(screen.getByLabelText('Confirm password'), 'demoPass123')
    await user.click(screen.getByRole('button', { name: 'Create demo profile' }))

    expect(screen.getByText('Confirm that you are 18 or older.')).toBeVisible()
  })

  it('completes a valid registration', async () => {
    const user = await fillRegistration()

    await user.click(screen.getByRole('button', { name: 'Create demo profile' }))

    expect(screen.getByText('Your details were checked.')).toBeVisible()
  })
})
