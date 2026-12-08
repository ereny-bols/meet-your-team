// src/lib/recovery.js
// Password-recovery links from Supabase arrive as
// #access_token=...&refresh_token=...&type=recovery, which a hash router would
// otherwise swallow. main.jsx stores them here before the router boots.

export const RECOVERY_KEY = 'myt_recovery_tokens';

export function readRecoveryTokens() {
  try {
    const raw = sessionStorage.getItem(RECOVERY_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearRecoveryTokens() {
  try {
    sessionStorage.removeItem(RECOVERY_KEY);
  } catch {
    // sessionStorage can be unavailable; nothing to clear
  }
}
