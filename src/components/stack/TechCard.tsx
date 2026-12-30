import { useRef, useState } from 'react'
import type { TechItem } from '@/data/techStack'

interface TechCardProps {
  item: TechItem
  enableTilt: boolean
  reducedMotion: boolean
}

/**
 * Tactile 3D physical frosted-glass technology card:
 * - Mouse-responsive rotateX / rotateY tilt with dynamic edge lighting sheen.
 * - Subtle elastic micro-stretch on hover.
 * - Click / tap / keyboard flip (rotateY 180deg) revealing short description.
 * - Smooth spring-like return transition after pointer leave.
 */
export function TechCard({ item, enableTilt, reducedMotion }: TechCardProps) {
  const [flipped, setFlipped] = useState(false)
  const tiltRef = useRef<HTMLDivElement>(null)
  const sheenRef = useRef<HTMLDivElement>(null)

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!enableTilt || event.pointerType === 'touch') return
    const tiltEl = tiltRef.current
    if (!tiltEl) return

    const rect = event.currentTarget.getBoundingClientRect()
    const nx = (event.clientX - rect.left) / Math.max(rect.width, 1)
    const ny = (event.clientY - rect.top) / Math.max(rect.height, 1)

    const rx = (0.5 - ny) * 14
    const ry = (nx - 0.5) * 16

    tiltEl.style.transition = 'transform 110ms cubic-bezier(0.22, 1, 0.36, 1)'
    tiltEl.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.032, 1.042, 1)`

    if (sheenRef.current) {
      sheenRef.current.style.opacity = '1'
      sheenRef.current.style.background = `radial-gradient(220px circle at ${(nx * 100).toFixed(1)}% ${(ny * 100).toFixed(1)}%, rgba(220, 232, 255, 0.16), transparent 65%)`
    }
  }

  const handlePointerLeave = () => {
    const tiltEl = tiltRef.current
    if (tiltEl) {
      tiltEl.style.transition =
        'transform 540ms cubic-bezier(0.22, 1.18, 0.36, 1)'
      tiltEl.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0'
    }
  }

  const flipTransition = reducedMotion
    ? 'none'
    : 'transform 620ms cubic-bezier(0.22, 1.12, 0.36, 1)'

  return (
    <div data-stack-card className="h-[11.5rem] w-full [perspective:1000px] sm:h-[12.25rem]">
      <button
        type="button"
        aria-pressed={flipped}
        aria-label={`${item.name} — ${flipped ? 'show icon' : 'flip for description'}`}
        onClick={() => setFlipped((prev) => !prev)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="group relative h-full w-full cursor-pointer text-left focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-frost-white"
      >
        <div
          ref={tiltRef}
          className="relative h-full w-full [transform-style:preserve-3d] will-change-transform"
        >
          <div
            className="relative h-full w-full [transform-style:preserve-3d]"
            style={{
              transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              transition: flipTransition,
            }}
          >
            {/* Front Face */}
            <div className="surface-glass absolute inset-0 flex flex-col justify-between overflow-hidden rounded-sm p-3.5 shadow-[0_18px_40px_rgba(0,0,0,0.45)] transition-colors duration-300 group-hover:border-starlight/35 sm:p-5 [backface-visibility:hidden]">
              <div
                ref={sheenRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
              />

              <div className="relative z-10 flex items-center justify-between">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className="text-frost-white transition-transform duration-300 group-hover:scale-105 sm:h-7 sm:w-7"
                >
                  <path d={item.iconPath} />
                </svg>
                <span
                  aria-hidden="true"
                  className="font-mono text-[10px] uppercase tracking-[0.14em] text-silver-grey/60 transition-colors duration-200 group-hover:text-starlight"
                >
                  ↻
                </span>
              </div>

              <div className="relative z-10">
                <p className="font-display text-[1rem] font-medium leading-tight tracking-[-0.02em] text-frost-white sm:text-lg">
                  {item.name}
                </p>
                <p className="tech-label mt-1 text-[10px] text-silver-grey/75 sm:text-[0.6875rem]">
                  {enableTilt ? 'Hover · Click to flip' : 'Tap to flip'}
                </p>
              </div>
            </div>

            {/* Back Face */}
            <div className="surface-glass absolute inset-0 flex flex-col justify-between overflow-hidden rounded-sm border-starlight/30 bg-midnight/85 p-3.5 shadow-[0_18px_40px_rgba(0,0,0,0.5)] sm:p-5 [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-frost-white sm:text-[0.6875rem]">
                  {item.name}
                </span>
                <span aria-hidden="true" className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-silver-grey">
                  Back
                </span>
              </div>
              <p className="text-[0.76rem] leading-[1.48] text-frost-grey/90 sm:text-[0.84rem] sm:leading-[1.58]">
                {item.description}
              </p>
            </div>
          </div>
        </div>
      </button>
    </div>
  )
}
