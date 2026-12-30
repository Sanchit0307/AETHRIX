import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ContributionCalendar } from '@/components/dashboard/ContributionCalendar'
import { LanguageDistribution } from '@/components/dashboard/LanguageDistribution'
import { MetricCard } from '@/components/dashboard/MetricCard'
import { RecentActivityList } from '@/components/dashboard/RecentActivityList'
import { RepoCard } from '@/components/dashboard/RepoCard'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import {
  FEATURED_REPO_NAMES,
  formatRelativeTime,
  GITHUB_PROFILE_URL,
  GITHUB_USERNAME,
  loadGitHubDashboard,
} from '@/lib/github'
import { gsap } from '@/lib/gsap'
import { getRevealFromVars, getRevealToVars, MOTION } from '@/lib/motion'
import type { GitHubDashboardSnapshot } from '@/types/github'

/**
 * Section 05 — Live GitHub Developer Dashboard integrated into the cosmic aesthetic.
 * Fetches public REST API data without tokens, caches responses locally,
 * handles rate limits gracefully, and animates metrics/charts with GSAP.
 */
export function DashboardSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const isCompact = useMediaQuery('(max-width: 767px)')
  const isCoarsePointer = useMediaQuery('(pointer: coarse)')
  const reducedMotion = useReducedMotion()
  const [snapshot, setSnapshot] = useState<GitHubDashboardSnapshot | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchData = useCallback(async (forceRefresh = false, signal?: AbortSignal) => {
    if (forceRefresh) setRefreshing(true)
    else setLoading(true)

    try {
      const data = await loadGitHubDashboard({ forceRefresh, signal })
      setSnapshot(data)
    } catch (error) {
      if ((error as Error).name === 'AbortError') return
      setSnapshot((prev) =>
        prev
          ? { ...prev, restError: 'Unable to refresh GitHub data right now.' }
          : {
              fetchedAt: Date.now(),
              fromCache: false,
              rateLimited: false,
              user: null,
              totalStars: 0,
              totalForks: 0,
              mostRecentRepo: null,
              featuredRepos: FEATURED_REPO_NAMES.map((name) => ({ name, repo: null })),
              languages: [],
              totalLanguageBytes: 0,
              events: [],
              contributions: null,
              restError: 'Unable to load GitHub data right now.',
              contributionsError: 'Contribution data unavailable.',
            },
      )
    } finally {
      if (!signal?.aborted) {
        setLoading(false)
        setRefreshing(false)
      }
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    loadGitHubDashboard({ forceRefresh: false, signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setSnapshot(data)
        }
      })
      .catch((error: unknown) => {
        if ((error as Error)?.name === 'AbortError' || controller.signal.aborted) return
        setSnapshot({
          fetchedAt: Date.now(),
          fromCache: false,
          rateLimited: false,
          user: null,
          totalStars: 0,
          totalForks: 0,
          mostRecentRepo: null,
          featuredRepos: FEATURED_REPO_NAMES.map((name) => ({ name, repo: null })),
          languages: [],
          totalLanguageBytes: 0,
          events: [],
          contributions: null,
          restError: 'Unable to load GitHub data right now.',
          contributionsError: 'Contribution data unavailable.',
        })
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })
    return () => controller.abort()
  }, [])

  // Entrance reveal for section shell.
  useLayoutEffect(() => {
    const scope = sectionRef.current
    if (!scope || reducedMotion) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-dash-heading]',
        getRevealFromVars({ y: 20, isCompact }),
        getRevealToVars({
          trigger: scope,
          start: 'top 82%',
          duration: MOTION.durationBase,
          stagger: 0.08,
          isCompact,
        }),
      )
    }, scope)

    return () => ctx.revert()
  }, [isCompact, reducedMotion])

  // Animate numeric metrics, repo cards, contribution calendar, and language bars once data arrives.
  useLayoutEffect(() => {
    const scope = sectionRef.current
    if (!scope || loading || !snapshot || reducedMotion) return

    const ctx = gsap.context(() => {
      const counters = scope.querySelectorAll<HTMLElement>('[data-metric-count]')
      counters.forEach((el) => {
        const target = Number(el.dataset.metricCount)
        if (!Number.isFinite(target) || target === 0) return
        const state = { val: 0 }
        gsap.to(state, {
          val: target,
          duration: 1.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = Math.round(state.val).toLocaleString()
          },
        })
      })

      gsap.fromTo(
        '[data-dash-repo]',
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          stagger: 0.07,
          scrollTrigger: {
            trigger: '[data-dash-repos]',
            start: 'top 86%',
            once: true,
          },
        },
      )

      const langSegments = scope.querySelectorAll<HTMLElement>('[data-lang-segment]')
      if (langSegments.length > 0) {
        gsap.fromTo(
          langSegments,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.9,
            ease: 'power3.out',
            stagger: 0.04,
            scrollTrigger: {
              trigger: langSegments[0],
              start: 'top 88%',
              once: true,
            },
          },
        )
      }

      const grid = scope.querySelector<HTMLElement>('[data-contrib-grid]')
      if (grid) {
        gsap.fromTo(
          grid,
          { opacity: 0.15, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: grid,
              start: 'top 88%',
              once: true,
            },
          },
        )
      }
    }, scope)

    return () => ctx.revert()
  }, [loading, reducedMotion, snapshot])

  const enableTilt = !reducedMotion && !isCoarsePointer

  const latestYearContrib = (() => {
    const totalMap = snapshot?.contributions?.total
    if (!totalMap) return null
    const years = Object.keys(totalMap).filter((y) => /^\d{4}$/.test(y)).sort((a, b) => Number(b) - Number(a))
    if (years.length === 0) return null
    return { year: years[0], count: totalMap[years[0]] ?? 0 }
  })()

  return (
    <section
      ref={sectionRef}
      id="dashboard"
      aria-labelledby="dashboard-heading"
      className="relative z-20 px-[var(--gutter-inline)] py-20 sm:py-24 md:py-36"
    >
      <div className="mx-auto w-full max-w-[var(--content-max-width)]">
        {/* Header */}
        <div className="mb-10 flex flex-col gap-5 md:mb-12 md:flex-row md:items-end md:justify-between">
          <div>
            <p data-dash-heading className="tech-label text-starlight/75">
              05 / Live Telemetry
            </p>
            <h2
              id="dashboard-heading"
              data-dash-heading
              className="mt-3 font-display text-[clamp(1.85rem,4.4vw,3.6rem)] font-medium leading-[1.04] tracking-[-0.03em] text-frost-white"
            >
              GitHub / Developer Activity
            </h2>
          </div>

          <div data-dash-heading className="flex flex-wrap items-center gap-3 sm:gap-4">
            {snapshot && !loading && (
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-silver-grey">
                {snapshot.fromCache ? 'Cached · ' : 'Live · '}
                {formatRelativeTime(new Date(snapshot.fetchedAt).toISOString())}
              </span>
            )}
            <button
              type="button"
              disabled={loading || refreshing}
              onClick={() => void fetchData(true)}
              className="inline-flex min-h-[40px] items-center border border-silver-grey/25 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-frost-grey transition-colors hover:border-frost-white hover:text-frost-white disabled:opacity-50"
            >
              {refreshing ? 'Syncing...' : 'Refresh'}
            </button>
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-[40px] items-center border border-starlight/25 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-frost-white transition-colors hover:border-frost-white"
            >
              @{GITHUB_USERNAME} ↗
            </a>
          </div>
        </div>

        {/* Rate-limit or API error notice */}
        {snapshot?.restError && (
          <div
            role="status"
            className="mb-8 flex flex-col items-start justify-between gap-3 rounded-sm border border-starlight/20 bg-midnight/60 px-5 py-3.5 sm:flex-row sm:items-center"
          >
            <p className="text-sm text-frost-grey">{snapshot.restError}</p>
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-frost-white hover:opacity-75"
            >
              Open GitHub ↗
            </a>
          </div>
        )}

        {/* Overview metrics row */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          <MetricCard
            label="Public Repos"
            value={snapshot?.user?.public_repos ?? null}
            loading={loading}
            enableTilt={enableTilt}
          />
          <MetricCard
            label="Total Stars"
            value={snapshot ? snapshot.totalStars : null}
            loading={loading}
            enableTilt={enableTilt}
          />
          <MetricCard
            label="Total Forks"
            value={snapshot ? snapshot.totalForks : null}
            loading={loading}
            enableTilt={enableTilt}
          />
          <MetricCard
            label="Followers"
            value={snapshot?.user?.followers ?? null}
            loading={loading}
            enableTilt={enableTilt}
          />
          <MetricCard
            label={latestYearContrib ? `Contrib (${latestYearContrib.year})` : 'Contributions'}
            value={latestYearContrib?.count ?? null}
            loading={loading}
            enableTilt={enableTilt}
          />
          <MetricCard
            label="Last Updated"
            value={null}
            displayText={snapshot?.mostRecentRepo?.name ?? '—'}
            detail={
              snapshot?.mostRecentRepo
                ? formatRelativeTime(
                    snapshot.mostRecentRepo.pushed_at ||
                      snapshot.mostRecentRepo.updated_at,
                  )
                : undefined
            }
            loading={loading}
            enableTilt={enableTilt}
          />
        </div>

        {/* Contribution Graph */}
        <div className="mt-6">
          <ContributionCalendar
            data={snapshot?.contributions ?? null}
            loading={loading}
            error={snapshot?.contributionsError ?? null}
          />
        </div>

        {/* Languages & Recent Activity */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <LanguageDistribution
              languages={snapshot?.languages ?? []}
              totalBytes={snapshot?.totalLanguageBytes ?? 0}
              loading={loading}
            />
          </div>
          <div className="lg:col-span-7">
            <RecentActivityList
              events={snapshot?.events ?? []}
              loading={loading}
              error={snapshot?.restError ?? null}
            />
          </div>
        </div>

        {/* Featured Public Repositories */}
        <div className="mt-14">
          <div className="mb-6 flex items-baseline justify-between border-b border-starlight/12 pb-3">
            <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-frost-white">
              Featured Public Repositories
            </h3>
            <span className="tech-label">GitHub REST API</span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  aria-hidden="true"
                  className="surface-glass h-44 animate-pulse rounded-sm bg-starlight/8"
                />
              ))}
            </div>
          ) : (
            <div
              data-dash-repos
              className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
            >
              {(snapshot?.featuredRepos ?? []).map((entry) => (
                <RepoCard
                  key={entry.name}
                  entry={entry}
                  enableTilt={enableTilt}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
