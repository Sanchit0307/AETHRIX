import { useEffect, useRef, useState } from 'react'
import {
  getStickmanScale,
  webShooterController,
} from '@/features/webShooter/controller'
import { GameModeIntroModal } from '@/features/webShooter/GameModeIntroModal'
import { getMobileScrollRailWidth } from '@/features/webShooter/inputMode'
import { computeTensionCurve } from '@/features/webShooter/physics'
import { computeStickmanPose } from '@/features/webShooter/stickman'
import type {
  WebShooterFrameState,
  WebShooterSnapshot,
} from '@/features/webShooter/types'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const INITIAL_SNAPSHOT: WebShooterSnapshot = {
  active: false,
  introOpen: false,
  inputMode: 'desktop',
  status: 'inactive',
  interactionState: 'idle',
  hudMessage: null,
  hudVisible: false,
}

const MAX_ANCHOR_SLOTS = 12
const SVG_NS = 'http://www.w3.org/2000/svg'

/**
 * Refined Game Mode visual overlay:
 * - Thin, precise white-silver SVG stickman with front/back limb depth separation.
 * - Ultra-fine dual-filament tension web with subtle depth halo (no neon/thick ropes).
 * - Crisp architectural anchor lock ticks and restrained latch/release transitions.
 * - Subtle edge frame + minimal Exit pill identifying active Game Mode without large HUD.
 */
export function WebShooterOverlay() {
  const [snapshot, setSnapshot] = useState<WebShooterSnapshot>(INITIAL_SNAPSHOT)
  const [scrollRailWidth, setScrollRailWidth] = useState<number>(() =>
    typeof window === 'undefined' ? 56 : getMobileScrollRailWidth(window.innerWidth),
  )
  const reducedMotion = useReducedMotion()

  const playZoneRef = useRef<HTMLDivElement>(null)
  const anchorLayerRef = useRef<SVGGElement>(null)
  const activeLockCrossRef = useRef<SVGGElement>(null)
  const glowPathRef = useRef<SVGPathElement>(null)
  const mainPathRef = useRef<SVGPathElement>(null)
  const corePathRef = useRef<SVGPathElement>(null)
  const silkPathRef = useRef<SVGPathElement>(null)
  const trailPathRef = useRef<SVGPathElement>(null)
  const impactRingRef = useRef<SVGCircleElement>(null)
  const anchorDotRef = useRef<SVGCircleElement>(null)
  const aimLineRef = useRef<SVGLineElement>(null)

  const stickGroupRef = useRef<SVGGElement>(null)
  const stickHeadRef = useRef<SVGCircleElement>(null)
  const stickSpineRef = useRef<SVGLineElement>(null)
  const stickLeadArmRef = useRef<SVGPathElement>(null)
  const stickTrailArmRef = useRef<SVGPathElement>(null)
  const stickFrontLegRef = useRef<SVGPathElement>(null)
  const stickBackLegRef = useRef<SVGPathElement>(null)
  const stickHandDotRef = useRef<SVGCircleElement>(null)

  useEffect(() => {
    const unsubscribe = webShooterController.subscribe(setSnapshot)
    const unmount = webShooterController.mount()

    return () => {
      unsubscribe()
      unmount()
    }
  }, [])

  useEffect(() => {
    if (!snapshot.active || snapshot.inputMode !== 'mobile') {
      webShooterController.setMobilePlayZone(null)
      return
    }

    webShooterController.setMobilePlayZone(playZoneRef.current)
    const updateRail = () => {
      setScrollRailWidth(getMobileScrollRailWidth(window.innerWidth))
    }
    window.addEventListener('resize', updateRail, { passive: true })
    window.addEventListener('orientationchange', updateRail)

    return () => {
      window.removeEventListener('resize', updateRail)
      window.removeEventListener('orientationchange', updateRail)
      webShooterController.setMobilePlayZone(null)
    }
  }, [snapshot.active, snapshot.inputMode])

  useEffect(() => {
    if (!snapshot.active) {
      webShooterController.setFrameListener(null)
      return
    }

    const anchorGroup = anchorLayerRef.current
    const anchorNodes: Array<{ ring: SVGCircleElement; dot: SVGCircleElement }> = []

    if (anchorGroup) {
      anchorGroup.innerHTML = ''
      for (let i = 0; i < MAX_ANCHOR_SLOTS; i += 1) {
        const ring = document.createElementNS(SVG_NS, 'circle')
        ring.setAttribute('fill', 'none')
        ring.setAttribute('stroke', '#DCE8FF')
        ring.setAttribute('stroke-width', '0.75')
        ring.style.opacity = '0'

        const dot = document.createElementNS(SVG_NS, 'circle')
        dot.setAttribute('fill', '#F5F6F7')
        dot.style.opacity = '0'

        anchorGroup.appendChild(ring)
        anchorGroup.appendChild(dot)
        anchorNodes.push({ ring, dot })
      }
    }

    const handleFrame = (frame: WebShooterFrameState) => {
      const { body, anchors, targetAnchor, activeAnchorKey, pointer, inputMode, timeSec } = frame
      const stickScale = getStickmanScale(window.innerWidth, inputMode)

      // 1. Subtle architectural anchor markers + locked reticle
      for (let i = 0; i < anchorNodes.length; i += 1) {
        const node = anchorNodes[i]
        const anchor = anchors[i]
        if (!anchor) {
          node.ring.style.opacity = '0'
          node.dot.style.opacity = '0'
          continue
        }

        const isActiveAnchor = activeAnchorKey === anchor.key
        const isTarget = !activeAnchorKey && targetAnchor?.key === anchor.key

        node.ring.setAttribute('cx', anchor.x.toFixed(1))
        node.ring.setAttribute('cy', anchor.y.toFixed(1))
        node.ring.setAttribute(
          'r',
          isActiveAnchor ? '7.5' : isTarget ? '9.5' : '4.2',
        )
        node.ring.setAttribute(
          'stroke',
          isActiveAnchor || isTarget ? '#F5F6F7' : '#DCE8FF',
        )
        node.ring.style.opacity = isActiveAnchor
          ? '0.78'
          : isTarget
            ? '0.58'
            : '0.2'

        node.dot.setAttribute('cx', anchor.x.toFixed(1))
        node.dot.setAttribute('cy', anchor.y.toFixed(1))
        node.dot.setAttribute('r', isActiveAnchor || isTarget ? '1.8' : '1.1')
        node.dot.style.opacity = isActiveAnchor
          ? '0.92'
          : isTarget
            ? '0.76'
            : '0.32'
      }

      // Fine crosshair ticks on the actively latched anchor only
      if (activeLockCrossRef.current) {
        if (body.attached) {
          activeLockCrossRef.current.setAttribute(
            'transform',
            `translate(${body.anchorX.toFixed(1)} ${body.anchorY.toFixed(1)})`,
          )
          activeLockCrossRef.current.style.opacity =
            body.shootProgress >= 1 ? '0.55' : '0'
        } else {
          activeLockCrossRef.current.style.opacity = '0'
        }
      }

      // 2. Refined minimal stickman silhouette with front/back limb depth
      let handX = body.x
      let handY = body.y
      const stickGroup = stickGroupRef.current

      if (body.visible && stickGroup) {
        const pose = computeStickmanPose(body, timeSec, stickScale)
        handX = pose.handX
        handY = pose.handY

        stickGroup.style.opacity = '1'
        stickHeadRef.current?.setAttribute('cx', pose.headX.toFixed(1))
        stickHeadRef.current?.setAttribute('cy', pose.headY.toFixed(1))
        stickHeadRef.current?.setAttribute('r', (3.2 * stickScale).toFixed(2))
        stickSpineRef.current?.setAttribute('x1', pose.neckX.toFixed(1))
        stickSpineRef.current?.setAttribute('y1', pose.neckY.toFixed(1))
        stickSpineRef.current?.setAttribute('x2', pose.hipX.toFixed(1))
        stickSpineRef.current?.setAttribute('y2', pose.hipY.toFixed(1))
        stickLeadArmRef.current?.setAttribute('d', pose.leadArmD)
        stickTrailArmRef.current?.setAttribute('d', pose.trailArmD)
        stickFrontLegRef.current?.setAttribute('d', pose.frontLegD)
        stickBackLegRef.current?.setAttribute('d', pose.backLegD)
        if (stickHandDotRef.current) {
          stickHandDotRef.current.setAttribute('cx', pose.handX.toFixed(1))
          stickHandDotRef.current.setAttribute('cy', pose.handY.toFixed(1))
          stickHandDotRef.current.style.opacity = body.attached ? '0.92' : '0'
        }
      } else if (stickGroup) {
        stickGroup.style.opacity = '0'
      }

      // 3. Whisper-subtle dashed aim guide before latching
      if (aimLineRef.current) {
        if (!body.attached && targetAnchor && pointer.tracked && !reducedMotion) {
          const startX = body.visible ? handX : pointer.x
          const startY = body.visible ? handY : pointer.y
          aimLineRef.current.setAttribute('x1', startX.toFixed(1))
          aimLineRef.current.setAttribute('y1', startY.toFixed(1))
          aimLineRef.current.setAttribute('x2', targetAnchor.x.toFixed(1))
          aimLineRef.current.setAttribute('y2', targetAnchor.y.toFixed(1))
          aimLineRef.current.style.opacity = '0.16'
        } else {
          aimLineRef.current.style.opacity = '0'
        }
      }

      // 4. Thin silver-white dual-filament strand with subtle depth & tension
      const glow = glowPathRef.current
      const main = mainPathRef.current
      const core = corePathRef.current
      const silk = silkPathRef.current
      const impact = impactRingRef.current
      const dot = anchorDotRef.current

      if (body.attached && glow && main && core && silk && impact && dot) {
        const p = 1 - Math.pow(1 - body.shootProgress, 4)
        const tipX = handX + (body.anchorX - handX) * p
        const tipY = handY + (body.anchorY - handY) * p

        const { controlX, controlY } = computeTensionCurve(
          handX,
          handY,
          tipX,
          tipY,
          body.tension,
        )

        const mainD = `M ${handX.toFixed(1)} ${handY.toFixed(1)} Q ${controlX.toFixed(1)} ${controlY.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`

        const dx = tipX - handX
        const dy = tipY - handY
        const len = Math.hypot(dx, dy) || 1
        const offset = (1 - body.tension * 0.65) * 2.1
        const nx = (-dy / len) * offset
        const ny = (dx / len) * offset
        const silkD = `M ${handX.toFixed(1)} ${handY.toFixed(1)} Q ${(controlX + nx).toFixed(1)} ${(controlY + ny).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`

        glow.setAttribute('d', mainD)
        main.setAttribute('d', mainD)
        core.setAttribute('d', mainD)
        silk.setAttribute('d', silkD)

        glow.style.opacity = (0.08 + body.tension * 0.06).toFixed(3)
        main.style.opacity = (0.72 + body.tension * 0.22).toFixed(3)
        main.setAttribute('stroke-width', (0.95 + body.tension * 0.25).toFixed(2))
        core.style.opacity = (0.68 + body.tension * 0.28).toFixed(3)
        silk.style.opacity = (0.28 * (1 - body.tension * 0.25)).toFixed(3)

        if (body.shootProgress >= 1) {
          dot.setAttribute('cx', body.anchorX.toFixed(1))
          dot.setAttribute('cy', body.anchorY.toFixed(1))
          dot.style.opacity = '0.9'

          const impactElapsed = Math.max(0, body.attachedAgeMs - 110)
          const ir = Math.min(1, impactElapsed / 260)
          const eased = 1 - Math.pow(1 - ir, 3)
          impact.setAttribute('cx', body.anchorX.toFixed(1))
          impact.setAttribute('cy', body.anchorY.toFixed(1))
          impact.setAttribute('r', (2 + eased * 11).toFixed(2))
          impact.style.opacity = (0.44 * (1 - eased)).toFixed(3)
        } else {
          dot.style.opacity = '0'
          impact.style.opacity = '0'
        }
      } else if (body.releasingStrand && glow && main && core && silk && impact && dot) {
        const rel = body.releasingStrand
        const r = Math.min(1, rel.elapsedMs / rel.durationMs)
        const eased = 1 - Math.pow(1 - r, 3)

        const tailX = rel.fromX + (rel.toX - rel.fromX) * (eased * 0.52)
        const tailY = rel.fromY + (rel.toY - rel.fromY) * (eased * 0.52)
        const { controlX, controlY } = computeTensionCurve(
          tailX,
          tailY,
          rel.toX,
          rel.toY,
          0.08 * (1 - eased),
        )
        const d = `M ${tailX.toFixed(1)} ${tailY.toFixed(1)} Q ${controlX.toFixed(1)} ${controlY.toFixed(1)} ${rel.toX.toFixed(1)} ${rel.toY.toFixed(1)}`
        const alpha = 1 - eased

        glow.setAttribute('d', d)
        main.setAttribute('d', d)
        core.setAttribute('d', d)
        glow.style.opacity = (0.08 * alpha).toFixed(3)
        main.style.opacity = (0.64 * alpha).toFixed(3)
        core.style.opacity = (0.48 * alpha).toFixed(3)
        silk.style.opacity = '0'
        dot.style.opacity = (0.55 * alpha).toFixed(3)
        impact.style.opacity = '0'
      } else {
        if (glow) glow.style.opacity = '0'
        if (main) main.style.opacity = '0'
        if (core) core.style.opacity = '0'
        if (silk) silk.style.opacity = '0'
        if (dot) dot.style.opacity = '0'
        if (impact) impact.style.opacity = '0'
      }

      // 5. Restrained kinetic motion trail behind swinging stickman
      if (trailPathRef.current) {
        if (body.visible && body.trail.length > 1) {
          let d = `M ${body.trail[0].x.toFixed(1)} ${body.trail[0].y.toFixed(1)}`
          for (let i = 1; i < body.trail.length; i += 1) {
            d += ` L ${body.trail[i].x.toFixed(1)} ${body.trail[i].y.toFixed(1)}`
          }
          trailPathRef.current.setAttribute('d', d)
          const speed = Math.hypot(body.vx, body.vy)
          const trailAlpha = Math.min(0.28, (speed / 820) * 0.28)
          trailPathRef.current.style.opacity = trailAlpha.toFixed(3)
        } else {
          trailPathRef.current.style.opacity = '0'
        }
      }
    }

    webShooterController.setFrameListener(handleFrame)

    return () => {
      webShooterController.setFrameListener(null)
      if (anchorGroup) anchorGroup.innerHTML = ''
    }
  }, [reducedMotion, snapshot.active])

  return (
    <>
      {snapshot.introOpen && <GameModeIntroModal />}

      {snapshot.active && (
        <>
          {/* Whisper-subtle atmospheric dim + 1px perimeter border isolating Game Mode visually.
              On mobile, the SVG layer itself is pointer-events-none so the separated Play Zone
              and right-edge Scroll Rail govern touch input cleanly. */}
          <div
            aria-hidden="true"
            data-web-shooter-layer="armed"
            className={`fixed inset-0 z-[45] overflow-hidden bg-void/14 ${
              snapshot.inputMode === 'mobile'
                ? 'pointer-events-none'
                : 'pointer-events-auto cursor-crosshair select-none'
            }`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 border border-starlight/[0.08]"
            />

            <svg
              data-web-shooter-svg
              className="h-full w-full"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <filter
                  id="web-shooter-glow"
                  x="-25%"
                  y="-25%"
                  width="150%"
                  height="150%"
                >
                  <feGaussianBlur stdDeviation="1.0" />
                </filter>
              </defs>

              <g ref={anchorLayerRef} data-web-shooter-anchors />

              {/* Fine architectural crosshair ticks on latched anchor */}
              <g
                ref={activeLockCrossRef}
                stroke="#F5F6F7"
                strokeWidth="0.7"
                opacity="0"
              >
                <line x1="-13" y1="0" x2="-9.5" y2="0" />
                <line x1="9.5" y1="0" x2="13" y2="0" />
                <line x1="0" y1="-13" x2="0" y2="-9.5" />
                <line x1="0" y1="9.5" x2="0" y2="13" />
              </g>

              <line
                ref={aimLineRef}
                stroke="#DCE8FF"
                strokeWidth="0.65"
                strokeDasharray="2.5 5"
                opacity="0"
              />

              <path
                ref={trailPathRef}
                fill="none"
                stroke="#DCE8FF"
                strokeWidth="0.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0"
              />

              <g data-web-shooter-strands>
                <path
                  ref={glowPathRef}
                  fill="none"
                  stroke="#DCE8FF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  opacity="0"
                  filter="url(#web-shooter-glow)"
                />
                <path
                  ref={silkPathRef}
                  fill="none"
                  stroke="#DCE8FF"
                  strokeWidth="0.3"
                  strokeLinecap="round"
                  opacity="0"
                />
                <path
                  ref={mainPathRef}
                  fill="none"
                  stroke="#DCE8FF"
                  strokeWidth="0.95"
                  strokeLinecap="round"
                  opacity="0"
                />
                <path
                  ref={corePathRef}
                  fill="none"
                  stroke="#F5F6F7"
                  strokeWidth="0.42"
                  strokeLinecap="round"
                  opacity="0"
                />
                <circle
                  ref={impactRingRef}
                  fill="none"
                  stroke="#DCE8FF"
                  strokeWidth="0.7"
                  r="2"
                  opacity="0"
                />
                <circle ref={anchorDotRef} fill="#F5F6F7" r="1.8" opacity="0" />
              </g>

              {/* Minimal refined editorial stickman silhouette */}
              <g
                ref={stickGroupRef}
                data-web-shooter-stickman
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0"
              >
                <path
                  ref={stickBackLegRef}
                  stroke="#B7D0F8"
                  strokeWidth="1.05"
                  opacity="0.62"
                />
                <path
                  ref={stickTrailArmRef}
                  stroke="#B7D0F8"
                  strokeWidth="1.0"
                  opacity="0.62"
                />
                <line
                  ref={stickSpineRef}
                  stroke="#F5F6F7"
                  strokeWidth="1.45"
                />
                <path
                  ref={stickFrontLegRef}
                  stroke="#F5F6F7"
                  strokeWidth="1.2"
                />
                <path
                  ref={stickLeadArmRef}
                  stroke="#F5F6F7"
                  strokeWidth="1.2"
                />
                <circle
                  ref={stickHandDotRef}
                  r="1.2"
                  fill="#F5F6F7"
                  opacity="0"
                />
                <circle
                  ref={stickHeadRef}
                  r="3.2"
                  fill="#04060B"
                  stroke="#F5F6F7"
                  strokeWidth="1.25"
                />
              </g>
            </svg>
          </div>

          {/* Mobile-only hybrid touch separation:
              - Left/main play zone captures touch-and-hold / drag strictly (touch-action: none).
              - Right-edge scroll rail stays pointer-events-none for native vertical scrolling. */}
          {snapshot.inputMode === 'mobile' && (
            <>
              <div
                ref={playZoneRef}
                data-web-shooter-play-zone
                aria-label="Web swinging touch area"
                style={{ right: `${scrollRailWidth}px` }}
                className="pointer-events-auto fixed bottom-0 left-0 top-16 z-[46]"
              />

              <div
                aria-hidden="true"
                data-web-shooter-scroll-rail
                style={{ width: `${scrollRailWidth}px` }}
                className="pointer-events-none fixed bottom-0 right-0 top-16 z-[46] flex flex-col items-center justify-center border-l border-starlight/16 bg-void/22"
              >
                <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-silver-grey/65 [writing-mode:vertical-rl]">
                  Scroll
                </span>
                <svg
                  width="10"
                  height="22"
                  viewBox="0 0 10 22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mt-2.5 text-silver-grey/50"
                >
                  <path d="M2 5l3-3 3 3" />
                  <path d="M5 3v16" />
                  <path d="M2 17l3 3 3-3" />
                </svg>
              </div>
            </>
          )}

          {/* Unobtrusive active state & Exit control (touch-friendly on mobile, Esc pill on desktop) */}
          {snapshot.inputMode === 'mobile' ? (
            <>
              <div
                aria-hidden="true"
                className="surface-glass pointer-events-none fixed left-[var(--gutter-inline)] top-3.5 z-50 inline-flex min-h-[36px] items-center gap-2 rounded-sm border-starlight/20 bg-void/78 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-frost-grey"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-frost-white" />
                <span>Game Mode</span>
              </div>

              <button
                type="button"
                data-game-exit
                aria-label="Exit Game Mode"
                onClick={() => webShooterController.deactivate()}
                className="surface-glass pointer-events-auto fixed right-[var(--gutter-inline)] top-2.5 z-50 inline-flex min-h-[44px] min-w-[74px] items-center justify-center rounded-sm border-frost-white/45 bg-void/85 px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-frost-white transition-colors active:bg-frost-white active:text-void"
              >
                Exit
              </button>
            </>
          ) : (
            <button
              type="button"
              data-game-exit
              onClick={() => webShooterController.deactivate()}
              className="surface-glass pointer-events-auto fixed right-[var(--gutter-inline)] top-4 z-50 inline-flex min-h-[32px] items-center gap-2 rounded-sm border-starlight/25 bg-void/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-frost-grey transition-colors hover:border-frost-white hover:text-frost-white"
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-frost-white"
              />
              <span>Game Mode</span>
              <span aria-hidden="true" className="text-silver-grey/50">
                ·
              </span>
              <span className="text-silver-grey">Esc</span>
            </button>
          )}
        </>
      )}

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={`pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 ${
          reducedMotion ? '' : 'transition-opacity duration-300 ease-out'
        } ${snapshot.hudVisible ? 'opacity-100' : 'opacity-0'}`}
      >
        {snapshot.hudMessage && (
          <div className="surface-glass flex items-center gap-2.5 rounded-sm border-starlight/22 px-4 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                snapshot.active ? 'bg-frost-white' : 'bg-silver-grey/60'
              }`}
            />
            <span className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.2em] text-frost-white">
              {snapshot.hudMessage}
            </span>
          </div>
        )}
      </div>
    </>
  )
}
