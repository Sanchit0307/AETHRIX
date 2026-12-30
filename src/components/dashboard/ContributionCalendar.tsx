import { useMemo, useState } from 'react'
import { computeCurrentStreak, formatShortDate, GITHUB_PROFILE_URL } from '@/lib/github'
import type { ContributionDay, ContributionsResponse } from '@/types/github'

interface ContributionCalendarProps {
  data: ContributionsResponse | null
  loading: boolean
  error: string | null
}

const CURRENT_UTC_YEAR = String(new Date().getUTCFullYear())

const LEVEL_COLORS: Record<ContributionDay['level'], string> = {
  0: 'rgba(142, 154, 176, 0.10)',
  1: 'rgba(142, 154, 176, 0.30)',
  2: 'rgba(183, 208, 248, 0.50)',
  3: 'rgba(220, 232, 255, 0.76)',
  4: '#F5F6F7',
}

interface CalendarWeek {
  days: Array<ContributionDay | null>
}

function buildWeeks(days: ContributionDay[]): CalendarWeek[] {
  if (days.length === 0) return []
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date))
  const firstDate = new Date(`${sorted[0].date}T00:00:00Z`)
  const leadingBlanks = firstDate.getUTCDay()

  const padded: Array<ContributionDay | null> = [
    ...Array.from<null>({ length: leadingBlanks }).fill(null),
    ...sorted,
  ]

  const weeks: CalendarWeek[] = []
  for (let i = 0; i < padded.length; i += 7) {
    const slice = padded.slice(i, i + 7)
    while (slice.length < 7) slice.push(null)
    weeks.push({ days: slice })
  }
  return weeks
}

export function ContributionCalendar({
  data,
  loading,
  error,
}: ContributionCalendarProps) {
  const years = useMemo(() => {
    if (!data?.total) return []
    return Object.keys(data.total)
      .filter((y) => /^\d{4}$/.test(y))
      .sort((a, b) => Number(b) - Number(a))
  }, [data])

  const [selectedYear, setSelectedYear] = useState<string>('')
  const activeYear = years.includes(selectedYear) ? selectedYear : (years[0] ?? '')
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null)

  const yearDays = useMemo(() => {
    if (!data || !activeYear) return []
    return data.contributions.filter((d) => d.date.startsWith(`${activeYear}-`))
  }, [data, activeYear])

  const weeks = useMemo(() => buildWeeks(yearDays), [yearDays])
  const yearTotal = activeYear && data ? (data.total[activeYear] ?? 0) : null
  const isCurrentYear = activeYear === CURRENT_UTC_YEAR

  const streak = useMemo(() => {
    if (!data || !isCurrentYear) return null
    return computeCurrentStreak(data.contributions)
  }, [data, isCurrentYear])

  return (
    <div data-dash-card className="surface-glass rounded-sm p-6 sm:p-7">
      <div className="flex flex-col gap-4 border-b border-starlight/12 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="tech-label text-frost-white">Contribution Activity</p>
          <p className="mt-1.5 text-sm text-silver-grey">
            {loading
              ? 'Loading contribution history...'
              : yearTotal !== null
                ? `${yearTotal.toLocaleString()} public contributions in ${activeYear}`
                : 'Daily contribution calendar'}
            {streak !== null && !loading && (
              <span className="ml-3 font-mono text-[11px] uppercase tracking-[0.12em] text-starlight">
                · Current streak: {streak}d
              </span>
            )}
          </p>
        </div>

        {years.length > 0 && (
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Contribution year">
            {years.map((year) => {
              const active = year === activeYear
              return (
                <button
                  key={year}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedYear(year)
                    setHoveredDay(null)
                  }}
                  className={`border px-3 py-1 font-mono text-[11px] tracking-[0.12em] transition-colors duration-150 ${
                    active
                      ? 'border-frost-white bg-frost-white/10 text-frost-white'
                      : 'border-silver-grey/25 text-silver-grey hover:border-starlight/50 hover:text-frost-white'
                  }`}
                >
                  {year}
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="mt-6">
        {loading ? (
          <div
            aria-hidden="true"
            className="h-32 w-full animate-pulse rounded-[2px] bg-starlight/8"
          />
        ) : error || !data || weeks.length === 0 ? (
          <div className="flex flex-col items-start justify-between gap-4 border border-starlight/10 bg-void/40 p-5 sm:flex-row sm:items-center">
            <p className="text-sm text-silver-grey">
              {error ?? 'No contribution calendar data is available right now.'}
            </p>
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-frost-white hover:opacity-75"
            >
              View on GitHub ↗
            </a>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto pb-2">
              <div
                data-contrib-grid
                className="inline-grid grid-flow-col gap-[3px]"
                onMouseLeave={() => setHoveredDay(null)}
              >
                {weeks.map((week, wIdx) => (
                  <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                    {week.days.map((day, dIdx) => {
                      if (!day) {
                        return (
                          <span
                            key={`empty-${wIdx}-${dIdx}`}
                            className="h-[11px] w-[11px] rounded-[2px]"
                          />
                        )
                      }
                      return (
                        <button
                          key={day.date}
                          type="button"
                          aria-label={`${day.count} contribution${day.count === 1 ? '' : 's'} on ${formatShortDate(day.date)}`}
                          onMouseEnter={() => setHoveredDay(day)}
                          onFocus={() => setHoveredDay(day)}
                          onBlur={() => setHoveredDay(null)}
                          className="h-[11px] w-[11px] rounded-[2px] transition-transform duration-100 hover:scale-125 focus-visible:scale-125 focus-visible:outline-1 focus-visible:outline-frost-white"
                          style={{ backgroundColor: LEVEL_COLORS[day.level] }}
                        />
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3 border-t border-starlight/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="min-h-[1.25rem] font-mono text-[11px] text-frost-grey">
                {hoveredDay
                  ? `${hoveredDay.count} contribution${hoveredDay.count === 1 ? '' : 's'} · ${formatShortDate(hoveredDay.date)}`
                  : 'Hover or focus a day cell to inspect daily count.'}
              </p>

              <div className="flex items-center gap-2">
                <span className="tech-label">Less</span>
                {([0, 1, 2, 3, 4] as const).map((lvl) => (
                  <span
                    key={lvl}
                    aria-hidden="true"
                    className="h-[10px] w-[10px] rounded-[2px]"
                    style={{ backgroundColor: LEVEL_COLORS[lvl] }}
                  />
                ))}
                <span className="tech-label">More</span>
              </div>
            </div>
          </>
        )}
      </div>

      <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-silver-grey/65">
        Source: third-party public contribution feed (github-contributions-api.jogruber.de)
      </p>
    </div>
  )
}
