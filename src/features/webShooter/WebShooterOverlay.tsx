import { useEffect, useRef, useState } from 'react'
import { webShooterController } from '@/features/webShooter/controller'
import { GameModeIntroModal } from '@/features/webShooter/GameModeIntroModal'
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
  status: 'inactive',
  interactionState: 'idle',
  hudMessage: null,
  hudVisible: false,
}

const MAX_ANCHOR_SLOTS = 12
const SVG_NS = 'http://www.w3.org/2000/svg'

/**
 * Isolated Game Mode overlay:
 * - Uses the single shared webShooterController singleton.
 * - Captures pointer input while active (pointer-events-auto, z-[45]) so underlying
 *   clicks/selection/drags are locked, while wheel events still scroll vertically.
 * - Renders a minimal articulated SVG stickman (replaces the ball completely)
 *   with live tension-curved dual-filament web shooting from its outstretched hand.
 */
export function WebShooterOverlay() {
  const [snapshot, setSnapshot] = useState<WebShooterSnapshot>(INITIAL_SNAPSHOT)
  const reducedMotion = useReducedMotion()

  const anchorLayerRef = useRef<SVGGElement>(null)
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

  useEffect(() => {
    const unsubscribe = webShooterController.subscribe(setSnapshot)
    const unmount = webShooterController.mount()

    return () => {
      unsubscribe()
      unmount()
    }
  }, [])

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
        ring.setAttribute('stroke-width', '0.9')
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
      const { body, anchors, targetAnchor, activeAnchorKey, pointer, timeSec } = frame

      // 1. Subtle safe perimeter anchor markers + locked reticle highlight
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
          isActiveAnchor ? '9' : isTarget ? '11' : '4.8',
        )
        node.ring.setAttribute(
          'stroke',
          isActiveAnchor || isTarget ? '#F5F6F7' : '#DCE8FF',
        )
        node.ring.style.opacity = isActiveAnchor
          ? '0.88'
          : isTarget
            ? '0.68'
            : '0.24'

        node.dot.setAttribute('cx', anchor.x.toFixed(1))
        node.dot.setAttribute('cy', anchor.y.toFixed(1))
        node.dot.setAttribute('r', isActiveAnchor || isTarget ? '2.2' : '1.4')
        node.dot.style.opacity = isActiveAnchor
          ? '0.95'
          : isTarget
            ? '0.85'
            : '0.38'
      }

      // 2. Articulated stickman pose driven by physics velocity & web attachment
      let handX = body.x
      let handY = body.y
      const stickGroup = stickGroupRef.current

      if (body.visible && stickGroup) {
        const pose = computeStickmanPose(body, timeSec)
        handX = pose.handX
        handY = pose.handY

        stickGroup.style.opacity = '1'
        stickHeadRef.current?.setAttribute('cx', pose.headX.toFixed(1))
        stickHeadRef.current?.setAttribute('cy', pose.headY.toFixed(1))
        stickSpineRef.current?.setAttribute('x1', pose.neckX.toFixed(1))
        stickSpineRef.current?.setAttribute('y1', pose.neckY.toFixed(1))
        stickSpineRef.current?.setAttribute('x2', pose.hipX.toFixed(1))
        stickSpineRef.current?.setAttribute('y2', pose.hipY.toFixed(1))
        stickLeadArmRef.current?.setAttribute('d', pose.leadArmD)
        stickTrailArmRef.current?.setAttribute('d', pose.trailArmD)
        stickFrontLegRef.current?.setAttribute('d', pose.frontLegD)
        stickBackLegRef.current?.setAttribute('d', pose.backLegD)
      } else if (stickGroup) {
        stickGroup.style.opacity = '0'
      }

      // 3. Whisper-subtle aiming line before latching
      if (aimLineRef.current) {
        if (!body.attached && targetAnchor && pointer.tracked && !reducedMotion) {
          const startX = body.visible ? handX : pointer.x
          const startY = body.visible ? handY : pointer.y
          aimLineRef.current.setAttribute('x1', startX.toFixed(1))
          aimLineRef.current.setAttribute('y1', startY.toFixed(1))
          aimLineRef.current.setAttribute('x2', targetAnchor.x.toFixed(1))
          aimLineRef.current.setAttribute('y2', targetAnchor.y.toFixed(1))
          aimLineRef.current.style.opacity = '0.2'
        } else {
          aimLineRef.current.style.opacity = '0'
        }
      }

      // 4. Tension-curved dual-filament web strand originating from stickman's hand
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
        const offset = (1 - body.tension * 0.55) * 2.6
        const nx = (-dy / len) * offset
        const ny = (dx / len) * offset
        const silkD = `M ${handX.toFixed(1)} ${handY.toFixed(1)} Q ${(controlX + nx).toFixed(1)} ${(controlY + ny).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`

        glow.setAttribute('d', mainD)
        main.setAttribute('d', mainD)
        core.setAttribute('d', mainD)
        silk.setAttribute('d', silkD)

        const strandOpacity = 0.78 + body.tension * 0.2
        glow.style.opacity = (0.14 + body.tension * 0.08).toFixed(3)
        main.style.opacity = strandOpacity.toFixed(3)
        main.setAttribute('stroke-width', (1.15 + body.tension * 0.45).toFixed(2))
        core.style.opacity = (0.75 + body.tension * 0.25).toFixed(3)
        silk.style.opacity = '0.38'

        if (body.shootProgress >= 1) {
          dot.setAttribute('cx', body.anchorX.toFixed(1))
          dot.setAttribute('cy', body.anchorY.toFixed(1))
          dot.style.opacity = '0.95'

          const impactElapsed = Math.max(0, body.attachedAgeMs - 115)
          const ir = Math.min(1, impactElapsed / 280)
          const eased = 1 - Math.pow(1 - ir, 3)
          impact.setAttribute('cx', body.anchorX.toFixed(1))
          impact.setAttribute('cy', body.anchorY.toFixed(1))
          impact.setAttribute('r', (3 + eased * 14).toFixed(2))
          impact.style.opacity = (0.58 * (1 - eased)).toFixed(3)
        } else {
          dot.style.opacity = '0'
          impact.style.opacity = '0'
        }
      } else {
        if (glow) glow.style.opacity = '0'
        if (main) main.style.opacity = '0'
        if (core) core.style.opacity = '0'
        if (silk) silk.style.opacity = '0'
        if (dot) dot.style.opacity = '0'
        if (impact) impact.style.opacity = '0'
      }

      // 5. Short subtle arc trail behind the swinging stickman
      if (trailPathRef.current) {
        if (body.visible && body.trail.length > 1) {
          let d = `M ${body.trail[0].x.toFixed(1)} ${body.trail[0].y.toFixed(1)}`
          for (let i = 1; i < body.trail.length; i += 1) {
            d += ` L ${body.trail[i].x.toFixed(1)} ${body.trail[i].y.toFixed(1)}`
          }
          trailPathRef.current.setAttribute('d', d)
          const speed = Math.hypot(body.vx, body.vy)
          const trailAlpha = Math.min(0.36, (speed / 780) * 0.34)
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
          {/* Isolated full-viewport gameplay layer: locks clicks/selection, allows smooth wheel scroll */}
          <div
            aria-hidden="true"
            data-web-shooter-layer="armed"
            className="pointer-events-auto fixed inset-0 z-[45] cursor-crosshair select-none overflow-hidden"
          >
            <svg
              data-web-shooter-svg
              className="h-full w-full"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <filter
                  id="web-shooter-glow"
                  x="-30%"
                  y="-30%"
                  width="160%"
                  height="160%"
                >
                  <feGaussianBlur stdDeviation="1.3" />
                </filter>
              </defs>

              <g ref={anchorLayerRef} data-web-shooter-anchors />

              <line
                ref={aimLineRef}
                stroke="#DCE8FF"
                strokeWidth="0.75"
                strokeDasharray="3 5"
                opacity="0"
              />

              <path
                ref={trailPathRef}
                fill="none"
                stroke="#DCE8FF"
                strokeWidth="1.0"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0"
              />

              <g data-web-shooter-strands>
                <path
                  ref={glowPathRef}
                  fill="none"
                  stroke="#DCE8FF"
                  strokeWidth="3.0"
                  strokeLinecap="round"
                  opacity="0"
                  filter="url(#web-shooter-glow)"
                />
                <path
                  ref={silkPathRef}
                  fill="none"
                  stroke="#DCE8FF"
                  strokeWidth="0.45"
                  strokeLinecap="round"
                  opacity="0"
                />
                <path
                  ref={mainPathRef}
                  fill="none"
                  stroke="#DCE8FF"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  opacity="0"
                />
                <path
                  ref={corePathRef}
                  fill="none"
                  stroke="#F5F6F7"
                  strokeWidth="0.55"
                  strokeLinecap="round"
                  opacity="0"
                />
                <circle
                  ref={impactRingRef}
                  fill="none"
                  stroke="#DCE8FF"
                  strokeWidth="0.9"
                  r="3"
                  opacity="0"
                />
                <circle ref={anchorDotRef} fill="#F5F6F7" r="2.2" opacity="0" />
              </g>

              {/* Minimal articulated stickman silhouette */}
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
                  stroke="#DCE8FF"
                  strokeWidth="1.65"
                  opacity="0.82"
                />
                <path
                  ref={stickTrailArmRef}
                  stroke="#DCE8FF"
                  strokeWidth="1.5"
                  opacity="0.82"
                />
                <line
                  ref={stickSpineRef}
                  stroke="#F5F6F7"
                  strokeWidth="2.0"
                />
                <path
                  ref={stickFrontLegRef}
                  stroke="#F5F6F7"
                  strokeWidth="1.8"
                />
                <path
                  ref={stickLeadArmRef}
                  stroke="#F5F6F7"
                  strokeWidth="1.75"
                />
                <circle
                  ref={stickHeadRef}
                  r="4.1"
                  fill="#0A1120"
                  stroke="#F5F6F7"
                  strokeWidth="1.65"
                />
              </g>
            </svg>
          </div>

          {/* Minimal non-intrusive Exit Game control */}
          <button
            type="button"
            data-game-exit
            onClick={() => webShooterController.deactivate()}
            className="surface-glass pointer-events-auto fixed right-[var(--gutter-inline)] top-4 z-50 inline-flex min-h-[34px] items-center gap-2 rounded-sm border-starlight/30 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-frost-white transition-colors hover:border-frost-white"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-frost-white"
            />
            Exit Game · Esc
          </button>
        </>
      )}

      {/* Minimal HUD activation / deactivation status pill */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={`pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 ${
          reducedMotion ? '' : 'transition-opacity duration-300 ease-out'
        } ${snapshot.hudVisible ? 'opacity-100' : 'opacity-0'}`}
      >
        {snapshot.hudMessage && (
          <div className="surface-glass flex items-center gap-2.5 rounded-sm border-starlight/25 px-4 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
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
