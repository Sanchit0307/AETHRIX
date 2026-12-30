import { useRef } from 'react'
import { formatShortDate } from '@/lib/github'
import type { FeaturedRepoEntry } from '@/types/github'

interface RepoCardProps {
  entry: FeaturedRepoEntry
  enableTilt: boolean
}

export function RepoCard({ entry, enableTilt }: RepoCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const { name, repo } = entry

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!enableTilt || event.pointerType === 'touch') return
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = (event.clientX - rect.left) / Math.max(rect.width, 1)
    const ny = (event.clientY - rect.top) / Math.max(rect.height, 1)
    const rx = (0.5 - ny) * 6.5
    const ry = (nx - 0.5) * 8.5
    el.style.transition = 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)'
    el.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
  }

  const handlePointerLeave = () => {
    const el = cardRef.current
    if (!el) return
    el.style.transition = 'transform 540ms cubic-bezier(0.22, 1.15, 0.36, 1)'
    el.style.transform = 'perspective(950px) rotateX(0deg) rotateY(0deg)'
  }

  if (!repo) {
    return (
      <article
        data-dash-repo
        className="surface-glass flex flex-col justify-between rounded-sm p-5"
      >
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-silver-grey/70">
            Unavailable
          </p>
          <h4 className="mt-2 font-display text-lg font-medium text-frost-white">
            {name}
          </h4>
          <p className="mt-2 text-sm leading-[1.6] text-silver-grey">
            Live metadata could not be retrieved from GitHub right now.
          </p>
        </div>
        <a
          href={`https://github.com/Sanchit0307/${name}`}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-frost-grey hover:text-frost-white"
        >
          View Repository <span aria-hidden="true">↗</span>
        </a>
      </article>
    )
  }

  return (
    <article
      ref={cardRef}
      data-dash-repo
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="surface-glass group flex flex-col justify-between rounded-sm p-5 transition-colors duration-300 hover:border-starlight/35 will-change-transform"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <h4 className="font-display text-lg font-medium tracking-[-0.02em] text-frost-white break-words">
            {repo.name}
          </h4>
          {repo.language && (
            <span className="shrink-0 border border-silver-grey/25 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-starlight/85">
              {repo.language}
            </span>
          )}
        </div>

        <p className="mt-3 text-sm leading-[1.62] text-frost-grey/80">
          {repo.description || 'No description provided on GitHub.'}
        </p>
      </div>

      <div className="mt-6 border-t border-starlight/10 pt-4">
        <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-silver-grey tabular-nums">
          <span>★ {repo.stargazers_count}</span>
          <span>⑂ {repo.forks_count}</span>
          <span className="ml-auto text-[10px] uppercase tracking-[0.1em]">
            {formatShortDate(repo.pushed_at || repo.updated_at)}
          </span>
        </div>

        <a
          href={repo.html_url}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-frost-white transition-opacity duration-150 hover:opacity-75"
        >
          View Repository
          <span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            ↗
          </span>
        </a>
      </div>
    </article>
  )
}
