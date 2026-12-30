export interface GitHubUser {
  login: string
  name: string | null
  html_url: string
  avatar_url: string
  public_repos: number
  followers: number
  following: number
}

export interface GitHubRepo {
  id: number
  name: string
  full_name: string
  private: boolean
  fork: boolean
  html_url: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  updated_at: string
  pushed_at: string
}

export interface GitHubEvent {
  id: string
  type: string
  public: boolean
  repo: {
    name: string
    url: string
  }
  created_at: string
  payload: {
    action?: string
    ref?: string
    ref_type?: string
    size?: number
    commits?: Array<{ message?: string }>
    pull_request?: { html_url?: string; title?: string; number?: number }
    issue?: { html_url?: string; title?: string; number?: number }
  }
}

export interface LanguageStat {
  name: string
  bytes: number
  percentage: number
}

export interface ContributionDay {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

export interface ContributionsResponse {
  total: Record<string, number>
  contributions: ContributionDay[]
}

export interface ActivityItem {
  id: string
  kind: string
  repoName: string
  summary: string
  date: string
  url: string
}

export interface FeaturedRepoEntry {
  name: string
  repo: GitHubRepo | null
}

export interface GitHubDashboardSnapshot {
  fetchedAt: number
  fromCache: boolean
  rateLimited: boolean
  user: GitHubUser | null
  totalStars: number
  totalForks: number
  mostRecentRepo: GitHubRepo | null
  featuredRepos: FeaturedRepoEntry[]
  languages: LanguageStat[]
  totalLanguageBytes: number
  events: ActivityItem[]
  contributions: ContributionsResponse | null
  restError: string | null
  contributionsError: string | null
}
