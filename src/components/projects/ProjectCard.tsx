import { useRef } from 'react'
import type { ProjectEntry } from '@/data/projects'

interface ProjectCardProps {
  project: ProjectEntry
  enableTilt: boolean
}

/**
 * Cinematic project card with decoupled inner 3D perspective tilt,
 * mouse-tracked lighting sheen, subtle image parallax depth, and
 * aspect-ratio-preserving screenshot framing.
 */
export function ProjectCard({ project, enableTilt }: ProjectCardProps) {
  const innerRef = useRef<HTMLDivElement>(null)
  const mediaRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!enableTilt || event.pointerType === 'touch') return
    const inner = innerRef.current
    if (!inner) return

    const rect = inner.getBoundingClientRect()
    const nx = (event.clientX - rect.left) / Math.max(rect.width, 1)
    const ny = (event.clientY - rect.top) / Math.max(rect.height, 1)
    const rx = (0.5 - ny) * 6.5
    const ry = (nx - 0.5) * 8.5

    inner.style.transition = 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)'
    inner.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.015, 1.015, 1)`

    if (mediaRef.current) {
      const tx = (0.5 - nx) * 14
      const ty = (0.5 - ny) * 10
      mediaRef.current.style.transition = 'transform 140ms ease-out'
      mediaRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(1.02)`
    }

    if (glowRef.current) {
      glowRef.current.style.opacity = '1'
      glowRef.current.style.background = `radial-gradient(460px circle at ${(nx * 100).toFixed(1)}% ${(ny * 100).toFixed(1)}%, rgba(220, 232, 255, 0.11), transparent 62%)`
    }
  }

  const handlePointerLeave = () => {
    const inner = innerRef.current
    if (inner) {
      inner.style.transition = 'transform 620ms cubic-bezier(0.22, 1.15, 0.36, 1)'
      inner.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
    }
    if (mediaRef.current) {
      mediaRef.current.style.transition = 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)'
      mediaRef.current.style.transform = 'translate3d(0px, 0px, 0) scale(1)'
    }
    if (glowRef.current) {
      glowRef.current.style.opacity = '0'
    }
  }

  return (
    <article
      data-project-card
      className="group w-full md:w-[min(86vw,58rem)] md:shrink-0 will-change-transform"
    >
      <div
        ref={innerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="surface-glass relative flex w-full flex-col overflow-hidden rounded-sm transition-colors duration-300 hover:border-starlight/30 md:grid md:grid-cols-12 md:[transform-style:preserve-3d]"
      >
        {/* Dynamic mouse-responsive specular sheen */}
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300"
        />

        {/* Visual showcase frame (real screenshot or editorial plate) */}
        <div
          data-project-media
          className="relative flex w-full items-center justify-center overflow-hidden border-b border-starlight/10 bg-gradient-to-br from-midnight via-void to-graphite md:col-span-7 md:border-b-0 md:border-r"
        >
          {project.image ? (
            <div className="flex aspect-[16/10] w-full items-center justify-center p-4 sm:p-6 md:min-h-[26rem]">
              <div
                ref={mediaRef}
                className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[2px] border border-starlight/15 bg-void/80 shadow-[0_20px_50px_rgba(0,0,0,0.55)] will-change-transform"
              >
                <img
                  src={project.image}
                  alt={project.imageAlt ?? `${project.title} screenshot`}
                  loading="lazy"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            </div>
          ) : (
            <div
              data-project-plate
              className="flex aspect-[16/10] w-full flex-col justify-between p-6 md:aspect-auto md:min-h-[26rem] md:p-8 will-change-transform"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="tech-label text-frost-white">{project.index}</span>
                <span className="tech-label text-silver-grey">
                  {project.subtitle ?? 'Project Plate'}
                </span>
              </div>

              <div>
                <p className="font-display text-[clamp(2rem,4vw,3.1rem)] font-medium leading-[0.98] tracking-[-0.03em] text-frost-white/95">
                  {project.title}
                </p>
                <p className="tech-label mt-3 text-starlight/60">
                  Preview image pending
                </p>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-14 -right-14 h-48 w-48 rounded-full border border-starlight/12 transition-transform duration-700 group-hover:scale-110"
              />
            </div>
          )}
        </div>

        {/* Coordinated project metadata, verified stack, and links */}
        <div
          data-project-copy
          className="relative z-10 flex flex-col justify-between p-6 md:col-span-5 md:p-8 will-change-transform"
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="tech-label text-silver-grey">
                Project {project.index}
              </span>
              {project.subtitle && (
                <span className="tech-label text-starlight/65">
                  {project.subtitle}
                </span>
              )}
            </div>

            <h3 className="mt-3 font-display text-2xl font-medium leading-[1.1] tracking-[-0.025em] text-frost-white md:text-[1.75rem]">
              {project.title}
            </h3>

            <p className="mt-4 text-[0.9375rem] leading-[1.68] text-frost-grey/85">
              {project.description}
            </p>
          </div>

          <div className="mt-8 border-t border-starlight/12 pt-5">
            <ul className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <li
                  key={tech}
                  className="border border-silver-grey/25 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-silver-grey"
                >
                  {tech}
                </li>
              ))}
            </ul>

            {(project.liveUrl || project.githubUrl) && (
              <div className="mt-5 flex flex-wrap items-center gap-5 sm:mt-6 sm:gap-6">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex min-h-[40px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-frost-white transition-opacity duration-150 hover:opacity-75"
                  >
                    Live Site
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex min-h-[40px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-silver-grey transition-colors duration-150 hover:text-frost-white"
                  >
                    GitHub
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
