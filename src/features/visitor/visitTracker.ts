const VISIT_COUNT_KEY = 'aethrix_visit_count'
const SESSION_COUNTED_KEY = 'aethrix_session_counted'
const SESSION_DISMISSED_KEY = 'aethrix_welcome_dismissed'
const RETURN_THRESHOLD = 3

export interface VisitCheckResult {
  count: number
  eligible: boolean
}

/**
 * Privacy-safe session visit counter:
 * - Stores only a numeric visit count in localStorage and session flags in sessionStorage.
 * - Increments once per new browsing session (never on page refreshes).
 * - Collects zero personal data, IPs, emails, or external analytics.
 * - Handles disabled/unavailable storage gracefully.
 */
export function registerSessionVisit(
  localStore?: Storage,
  sessionStore?: Storage,
): VisitCheckResult {
  try {
    const ls = localStore ?? window.localStorage
    const ss = sessionStore ?? window.sessionStorage

    const rawCount = Number.parseInt(ls.getItem(VISIT_COUNT_KEY) ?? '0', 10)
    let count = Number.isFinite(rawCount) && rawCount >= 0 ? rawCount : 0

    if (ss.getItem(SESSION_COUNTED_KEY) !== '1') {
      count += 1
      ls.setItem(VISIT_COUNT_KEY, String(count))
      ss.setItem(SESSION_COUNTED_KEY, '1')
    }

    const alreadyShown = ss.getItem(SESSION_DISMISSED_KEY) === '1'
    return {
      count,
      eligible: count >= RETURN_THRESHOLD && !alreadyShown,
    }
  } catch {
    return { count: 0, eligible: false }
  }
}

export function markWelcomeHandled(sessionStore?: Storage): void {
  try {
    const ss = sessionStore ?? window.sessionStorage
    ss.setItem(SESSION_DISMISSED_KEY, '1')
  } catch {
    // Ignore storage errors gracefully.
  }
}
