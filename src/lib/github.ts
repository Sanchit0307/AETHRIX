import type {
  ActivityItem,
  ContributionDay,
  ContributionsResponse,
  FeaturedRepoEntry,
  GitHubDashboardSnapshot,
  GitHubEvent,
  GitHubRepo,
  GitHubUser,
  LanguageStat,
} from '@/types/github'

export const GITHUB_USERNAME = 'Sanchit0307'
export const GITHUB_PROFILE_URL = `https://github.com/${GITHUB_USERNAME}`

export const FEATURED_REPO_NAMES: readonly string[] = [
  'delhi-complaint-portal',
  'campus-ideas-portal',
  'Daymark-',
  'sanchit-portfolio-v2',
  'KisanSetu_V1',
] as const

const CACHE_KEY = `nexora_github_dashboard_v1_${GITHUB_USERNAME}`
const CACHE_TTL_MS = 20 * 60 * 1000 // 20 minutes to respect 60 req/hr unauthenticated limit
const MAX_REPO_PAGES = 5
const MAX_LANGUAGE_REPOS = 15

class RateLimitError extends Error {
  constructor(message = 'GitHub public API rate limit reached.') {
    super(message)
    this.name = 'RateLimitError'
  }
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    signal,
    headers: {
      Accept: 'application/vnd.github+json',
    },
  })

  if (response.status === 403 || response.status === 429) {
    const remaining = response.headers.get('x-ratelimit-remaining')
    if (remaining === '0' || response.status === 429) {
      throw new RateLimitError()
    }
  }

  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`)
  }

  return (await response.json()) as T
}

async function fetchAllPublicRepos(signal?: AbortSignal): Promise<GitHubRepo[]> {
  const collected: GitHubRepo[] = []

  for (let page = 1; page <= MAX_REPO_PAGES; page += 1) {
    const batch = await fetchJson<GitHubRepo[]>(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated&page=${page}`,
      signal,
    )
    const publicOnly = batch.filter((repo) => !repo.private)
    collected.push(...publicOnly)
    if (batch.length < 100) break
  }

  return collected
}

async function fetchLanguageDistribution(
  repos: GitHubRepo[],
  signal?: AbortSignal,
): Promise<{ languages: LanguageStat[]; totalBytes: number }> {
  const targets = repos.filter((repo) => !repo.private).slice(0, MAX_LANGUAGE_REPOS)
  const totals = new Map<string, number>()

  const results = await Promise.allSettled(
    targets.map((repo) =>
      fetchJson<Record<string, number>>(
        `https://api.github.com/repos/${repo.full_name}/languages`,
        signal,
      ),
    ),
  )

  for (const result of results) {
    if (result.status !== 'fulfilled') continue
    for (const [language, bytes] of Object.entries(result.value)) {
      if (typeof bytes === 'number' && bytes > 0) {
        totals.set(language, (totals.get(language) ?? 0) + bytes)
      }
    }
  }

  const totalBytes = Array.from(totals.values()).reduce((sum, n) => sum + n, 0)
  if (totalBytes === 0) return { languages: [], totalBytes: 0 }

  const languages: LanguageStat[] = Array.from(totals.entries())
    .map(([name, bytes]) => ({
      name,
      bytes,
      percentage: (bytes / totalBytes) * 100,
    }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 7)

  return { languages, totalBytes }
}

function mapPublicEvent(event: GitHubEvent): ActivityItem | null {
  if (!event.public) return null
  const repoName = event.repo.name
  const repoUrl = `https://github.com/${repoName}`

  switch (event.type) {
    case 'PushEvent': {
      const count = event.payload.size ?? event.payload.commits?.length ?? 0
      const branch = event.payload.ref?.replace('refs/heads/', '')
      const summary =
        count > 0
          ? `Pushed ${count} commit${count === 1 ? '' : 's'}${branch ? ` to ${branch}` : ''}`
          : `Updated ${branch || 'repository'}`
      return {
        id: event.id,
        kind: 'Push',
        repoName,
        summary,
        date: event.created_at,
        url: repoUrl,
      }
    }
    case 'PullRequestEvent': {
      const action = event.payload.action ?? 'updated'
      const title = event.payload.pull_request?.title
      return {
        id: event.id,
        kind: 'Pull Request',
        repoName,
        summary: title ? `${action}: ${title}` : `Pull request ${action}`,
        date: event.created_at,
        url: event.payload.pull_request?.html_url ?? repoUrl,
      }
    }
    case 'CreateEvent': {
      const refType = event.payload.ref_type ?? 'repository'
      const ref = event.payload.ref ? ` ${event.payload.ref}` : ''
      return {
        id: event.id,
        kind: 'Created',
        repoName,
        summary: `Created ${refType}${ref}`,
        date: event.created_at,
        url: repoUrl,
      }
    }
    case 'IssuesEvent': {
      const action = event.payload.action ?? 'updated'
      const title = event.payload.issue?.title
      return {
        id: event.id,
        kind: 'Issue',
        repoName,
        summary: title ? `${action}: ${title}` : `Issue ${action}`,
        date: event.created_at,
        url: event.payload.issue?.html_url ?? repoUrl,
      }
    }
    case 'ForkEvent':
      return {
        id: event.id,
        kind: 'Fork',
        repoName,
        summary: 'Forked public repository',
        date: event.created_at,
        url: repoUrl,
      }
    case 'WatchEvent':
      return {
        id: event.id,
        kind: 'Star',
        repoName,
        summary: 'Starred repository',
        date: event.created_at,
        url: repoUrl,
      }
    default:
      return null
  }
}

export function computeCurrentStreak(days: ContributionDay[]): number {
  if (days.length === 0) return 0

  const byDate = new Map<string, number>()
  for (const day of days) {
    byDate.set(day.date, day.count)
  }

  const formatIso = (d: Date) => d.toISOString().slice(0, 10)
  const cursor = new Date()
  cursor.setUTCHours(0, 0, 0, 0)

  // If today has 0 recorded yet, check yesterday before terminating the streak.
  if ((byDate.get(formatIso(cursor)) ?? 0) === 0) {
    cursor.setUTCDate(cursor.getUTCDate() - 1)
  }

  let streak = 0
  while (true) {
    const key = formatIso(cursor)
    if (!byDate.has(key)) break
    if ((byDate.get(key) ?? 0) > 0) {
      streak += 1
      cursor.setUTCDate(cursor.getUTCDate() - 1)
    } else {
      break
    }
  }

  return streak
}

function readCache(): GitHubDashboardSnapshot | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as GitHubDashboardSnapshot
  } catch {
    return null
  }
}

function writeCache(snapshot: GitHubDashboardSnapshot): void {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(snapshot))
  } catch {
    // Ignore storage quota errors gracefully.
  }
}

export async function loadGitHubDashboard(
  options: { forceRefresh?: boolean; signal?: AbortSignal } = {},
): Promise<GitHubDashboardSnapshot> {
  const { forceRefresh = false, signal } = options
  const cached = typeof window !== 'undefined' ? readCache() : null

  if (!forceRefresh && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return { ...cached, fromCache: true }
  }

  let user: GitHubUser | null = null
  let repos: GitHubRepo[] = []
  let events: ActivityItem[] = []
  let languages: LanguageStat[] = []
  let totalLanguageBytes = 0
  let contributions: ContributionsResponse | null = null
  let restError: string | null = null
  let contributionsError: string | null = null
  let rateLimited = false

  const [userRes, reposRes, eventsRes, contribRes] = await Promise.allSettled([
    fetchJson<GitHubUser>(`https://api.github.com/users/${GITHUB_USERNAME}`, signal),
    fetchAllPublicRepos(signal),
    fetchJson<GitHubEvent[]>(
      `https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=30`,
      signal,
    ),
    fetchJson<ContributionsResponse>(
      `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}`,
      signal,
    ),
  ])

  if (userRes.status === 'fulfilled') {
    user = userRes.value
  } else if (userRes.reason instanceof RateLimitError) {
    rateLimited = true
    restError = userRes.reason.message
  } else if (userRes.reason?.name !== 'AbortError') {
    restError = 'Unable to load GitHub profile data right now.'
  }

  if (reposRes.status === 'fulfilled') {
    repos = reposRes.value.filter((repo) => !repo.private)
  } else if (reposRes.reason instanceof RateLimitError) {
    rateLimited = true
    restError = reposRes.reason.message
  } else if (!restError && reposRes.reason?.name !== 'AbortError') {
    restError = 'Unable to load public repository list right now.'
  }

  if (eventsRes.status === 'fulfilled') {
    events = eventsRes.value
      .map(mapPublicEvent)
      .filter((item): item is ActivityItem => item !== null)
      .slice(0, 8)
  } else if (eventsRes.reason instanceof RateLimitError) {
    rateLimited = true
  }

  if (contribRes.status === 'fulfilled') {
    contributions = contribRes.value
  } else if (contribRes.reason?.name !== 'AbortError') {
    contributionsError = 'Contribution graph service is currently unavailable.'
  }

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError')
  }

  if (repos.length > 0 && !rateLimited) {
    const langData = await fetchLanguageDistribution(repos, signal)
    languages = langData.languages
    totalLanguageBytes = langData.totalBytes
  }

  // If GitHub REST rate-limited us and we have cached data, return stale cache with notice.
  if (rateLimited && !user && repos.length === 0 && cached) {
    return {
      ...cached,
      fromCache: true,
      rateLimited: true,
      restError: 'GitHub API rate limit reached. Showing last cached public snapshot.',
      contributions: contributions ?? cached.contributions,
    }
  }

  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0)
  const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0)

  const sortedByPush = [...repos].sort(
    (a, b) => new Date(b.pushed_at || b.updated_at).getTime() - new Date(a.pushed_at || a.updated_at).getTime(),
  )
  const mostRecentRepo = sortedByPush[0] ?? null

  const featuredRepos: FeaturedRepoEntry[] = FEATURED_REPO_NAMES.map((name) => {
    const found =
      repos.find((repo) => repo.name.toLowerCase() === name.toLowerCase()) ?? null
    return { name, repo: found }
  })

  const snapshot: GitHubDashboardSnapshot = {
    fetchedAt: Date.now(),
    fromCache: false,
    rateLimited,
    user,
    totalStars,
    totalForks,
    mostRecentRepo,
    featuredRepos,
    languages,
    totalLanguageBytes,
    events,
    contributions,
    restError,
    contributionsError,
  }

  if (user || repos.length > 0 || contributions) {
    writeCache(snapshot)
  }

  return snapshot
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function formatRelativeTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (diffSeconds < 60) return 'just now'
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`
  if (diffSeconds < 2592000) return `${Math.floor(diffSeconds / 86400)}d ago`
  return formatShortDate(iso)
}
