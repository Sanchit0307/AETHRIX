import { formatRelativeTime, GITHUB_PROFILE_URL } from '@/lib/github'
import type { ActivityItem } from '@/types/github'

interface RecentActivityListProps {
  events: ActivityItem[]
  loading: boolean
  error: string | null
}

export function RecentActivityList({
  events,
  loading,
  error,
}: RecentActivityListProps) {
  return (
    <div data-dash-card className="surface-glass flex h-full min-w-0 flex-col justify-between rounded-sm p-5 sm:p-7">
      <div>
        <div className="flex items-baseline justify-between border-b border-starlight/12 pb-4">
          <p className="tech-label text-frost-white">Recent Public Activity</p>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-silver-grey">
            Events API
          </span>
        </div>

        {loading ? (
          <div className="mt-5 space-y-3">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                aria-hidden="true"
                className="h-12 w-full animate-pulse rounded-[2px] bg-starlight/8"
              />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="mt-6 space-y-3">
            <p className="text-sm text-silver-grey">
              {error ?? 'No recent public GitHub events were returned.'}
            </p>
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-frost-white hover:opacity-75"
            >
              Visit GitHub Profile ↗
            </a>
          </div>
        ) : (
          <ul className="mt-2 divide-y divide-starlight/10">
            {events.map((event) => (
              <li key={event.id} className="py-3.5">
                <a
                  href={event.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group flex flex-col gap-1 transition-opacity hover:opacity-85 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="border border-silver-grey/25 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-starlight/90">
                        {event.kind}
                      </span>
                      <span className="truncate font-mono text-xs text-frost-white group-hover:underline">
                        {event.repoName}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-silver-grey">
                      {event.summary}
                    </p>
                  </div>
                  <time
                    dateTime={event.date}
                    className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-silver-grey/75"
                  >
                    {formatRelativeTime(event.date)}
                  </time>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.12em] text-silver-grey/65">
        Public events only · Private activity excluded
      </p>
    </div>
  )
}
