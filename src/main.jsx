import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { RECOVERY_KEY } from './lib/recovery'

// A password-recovery link lands on this site with the session tokens in the
// hash (#access_token=...&type=recovery). Capture them before the router reads
// the hash, then send the visitor to the "set a new password" page.
function captureRecoveryLink() {
  const raw = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : ''
  if (!raw.includes('access_token=')) return
  const params = new URLSearchParams(raw)
  if (params.get('type') !== 'recovery') return
  const tokens = {
    access_token: params.get('access_token'),
    refresh_token: params.get('refresh_token') || '',
  }
  try {
    sessionStorage.setItem(RECOVERY_KEY, JSON.stringify(tokens))
  } catch {
    // Private mode: the reset page will fall back to an existing session
  }
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/reset-password`)
}

captureRecoveryLink()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
