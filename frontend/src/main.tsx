import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { GirlsAuthPage } from './components/GirlsAuthPage'
import { GirlsDashboard } from './components/GirlsDashboard'
import { GirlsCompanionPage } from './components/GirlsCompanionPage'
import { GirlsBookingsPage } from './components/GirlsBookingsPage'
import { GirlsMessagesPage } from './components/GirlsMessagesPage'
import { GirlsProfilePage } from './components/GirlsProfilePage'
import { GirlsSettingsPage } from './components/GirlsSettingsPage'
import { GirlsCheckoutPage } from './components/GirlsCheckoutPage'
import { GirlsReviewsPage } from './components/GirlsReviewsPage'
import { GirlsSafetyPage } from './components/GirlsSafetyPage'
import { ProviderRefundPage } from './components/ProviderRefundPage'
import { LiveCompanionsPage } from './components/LiveCompanionsPage'
import { LiveBookingsPage } from './components/LiveBookingsPage'
import './index.css'

const pathname = window.location.pathname.replace(/\/+$/, '')
const girlsAuthMode =
  pathname === '/girls/register'
    ? 'register'
    : pathname === '/girls/login'
      ? 'login'
      : null
const isGirlsDashboard = pathname === '/girls/dashboard'
const companionRoute = pathname.match(/^\/girls\/companions\/(\d+)$/)
const isGirlsBookings = pathname === '/girls/bookings'
const messagesRoute = pathname.match(/^\/girls\/messages(?:\/(.+))?$/)
const isGirlsProfile = pathname === '/girls/profile'
const isGirlsSettings = pathname === '/girls/settings'
const checkoutRoute = pathname.match(/^\/girls\/checkout\/(.+)$/)
const isGirlsReviews = pathname === '/girls/reviews'
const isGirlsSafety = pathname === '/girls/safety'
const isProviderRefunds = pathname === '/girls/provider/refunds'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {pathname === '/girls/live' ? (
      <LiveCompanionsPage />
    ) : pathname === '/girls/live/bookings' ? (
      <LiveBookingsPage />
    ) : isProviderRefunds ? (
      <ProviderRefundPage />
    ) : isGirlsReviews ? (
      <GirlsReviewsPage />
    ) : isGirlsSafety ? (
      <GirlsSafetyPage />
    ) : checkoutRoute ? (
      <GirlsCheckoutPage bookingId={checkoutRoute[1]} />
    ) : isGirlsProfile ? (
      <GirlsProfilePage />
    ) : isGirlsSettings ? (
      <GirlsSettingsPage />
    ) : messagesRoute ? (
      <GirlsMessagesPage bookingReference={messagesRoute[1]} />
    ) : isGirlsBookings ? (
      <GirlsBookingsPage />
    ) : companionRoute ? (
      <GirlsCompanionPage companionId={Number(companionRoute[1])} />
    ) : isGirlsDashboard ? (
      <GirlsDashboard />
    ) : girlsAuthMode ? (
      <GirlsAuthPage mode={girlsAuthMode} />
    ) : (
      <App />
    )}
  </StrictMode>,
)
