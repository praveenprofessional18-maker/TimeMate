import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { GirlsAuthPage } from './components/GirlsAuthPage'
import { GirlsDashboard } from './components/GirlsDashboard'
import { GirlsCompanionPage } from './components/GirlsCompanionPage'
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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {companionRoute ? (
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
