import { useRef } from 'react'

interface MetricCardProps {
  label: string
  value: number | null
  displayText?: string
  detail?: string
  loading?: boolean
  enableTilt: boolean
}

export function MetricCard({
  label,
  value,
  displayText,
  detail,
  loading = false,
  enableTilt,
}: MetricCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!enableTilt || event.pointerType === 'touch') return
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = (event.clientX - rect.left) / Math.max(rect.width, 1)
    const ny = (event.clientY - rect.top) / Math.max(rect.height, 1)
    const rx = (0.5 - ny) * 8
    const ry = (nx - 0.5) * 10
    el.style.transition = 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)'
    el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
  }

  const handlePointerLeave = () => {
    const el = cardRef.current
    if (!el) return
    el.style.transition = 'transform 520ms cubic-bezier(0.22, 1.15, 0.36, 1)'
    el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)'
  }

  return (
    <div
      ref={cardRef}
      data-dash-card
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="surface-glass flex min-w-0 flex-col justify-between rounded-sm p-4 transition-colors duration-300 hover:border-starlight/30 sm:p-5 will-change-transform"
    >
      <p className="tech-label">{label}</p>

      {loading ? (
        <div
          aria-hidden="true"
          className="mt-4 h-9 w-20 animate-pulse rounded-[2px] bg-starlight/10"
        />
      ) : displayText !== undefined ? (
        <p className="mt-4 truncate font-display text-xl font-medium tracking-[-0.02em] text-frost-white sm:text-2xl">
          {displayText}
        </p>
      ) : (
        <p
          data-metric-count={value ?? undefined}
          className="mt-3 font-display text-3xl font-medium leading-none tracking-[-0.03em] text-frost-white tabular-nums sm:text-4xl"
        >
          {value !== null ? value.toLocaleString() : '—'}
        </p>
      )}

      {detail && (
        <p className="mt-2 truncate font-mono text-[10px] uppercase tracking-[0.12em] text-silver-grey/80">
          {detail}
        </p>
      )}
    </div>
  )
}
