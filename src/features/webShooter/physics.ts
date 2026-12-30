export interface Vec2 {
  x: number
  y: number
}

export interface ReleasingStrand {
  fromX: number
  fromY: number
  toX: number
  toY: number
  elapsedMs: number
  durationMs: number
}

export interface SwingPhysicsBody {
  x: number
  y: number
  vx: number
  vy: number
  ax: number
  ay: number
  smoothedAngle: number
  attached: boolean
  anchorX: number
  anchorY: number
  ropeLength: number
  /** 0 = slack, 1 = high taut load */
  tension: number
  /** 0 -> 1 strand shoot extension while latching */
  shootProgress: number
  /** 0 -> 1 smooth constraint blend on fresh/mid-air attach (prevents jumps) */
  attachBlend: number
  /** Elapsed ms since attach */
  attachedAgeMs: number
  /** Subtle transient strand retracting cleanly after release */
  releasingStrand: ReleasingStrand | null
  trail: Vec2[]
  visible: boolean
}

export const PHYSICS = {
  subSteps: 4, // fixed sub-stepping for crisp, exact pendulum constraint
  gravityAttached: 1120, // px / s^2 while swinging
  gravityFree: 690, // natural gentle hangtime when airborne
  cursorTangentForce: 6.2, // tangential pumping strength aligned with swing arc
  cursorFreeDrift: 1.4, // restrained steering while airborne
  dampingAttached: 0.9945, // controlled drag per 60Hz frame (prevents endless swings)
  dampingFree: 0.986, // smooth deceleration in free flight
  maxSpeed: 1480, // px / s cap
  shootDurationMs: 110, // crisp web launch speed
  attachBlendMs: 75, // smooth radial handoff preventing reattach jumps
  releaseFadeMs: 170, // subtle web relaxation & fade duration
  minRopeLength: 92,
  maxRopeRatio: 0.72,
  boundaryPadX: 28,
  boundaryPadTop: 76,
  boundaryPadBottom: 34,
  trailMaxPoints: 14,
} as const

export function createSwingBody(): SwingPhysicsBody {
  return {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    ax: 0,
    ay: 0,
    smoothedAngle: 0,
    attached: false,
    anchorX: 0,
    anchorY: 0,
    ropeLength: 200,
    tension: 0,
    shootProgress: 0,
    attachBlend: 0,
    attachedAgeMs: 0,
    releasingStrand: null,
    trail: [],
    visible: false,
  }
}

export function attachBodyToAnchor(
  body: SwingPhysicsBody,
  startX: number,
  startY: number,
  anchorX: number,
  anchorY: number,
  viewportW: number,
  viewportH: number,
  preserveMomentum: boolean,
): void {
  if (!preserveMomentum || !body.visible) {
    body.x = startX
    body.y = startY
    body.vx = 0
    body.vy = 0
    body.ax = 0
    body.ay = 0
    body.smoothedAngle = 0
    body.trail = [{ x: startX, y: startY }]
  }

  const dx = body.x - anchorX
  const dy = body.y - anchorY
  const dist = Math.hypot(dx, dy)
  const maxRope = Math.max(
    PHYSICS.minRopeLength + 40,
    Math.min(viewportW, viewportH) * PHYSICS.maxRopeRatio,
  )

  body.anchorX = anchorX
  body.anchorY = anchorY
  // Preserve current distance on mid-air reattach to prevent snapping jumps.
  body.ropeLength = preserveMomentum
    ? Math.max(PHYSICS.minRopeLength, Math.min(maxRope, dist))
    : Math.min(maxRope, Math.max(PHYSICS.minRopeLength, dist))

  body.attached = true
  body.shootProgress = 0
  body.attachBlend = preserveMomentum ? 0 : 1
  body.attachedAgeMs = 0
  body.tension = 0.18
  body.releasingStrand = null
  body.visible = true
}

export function releaseBody(
  body: SwingPhysicsBody,
  handX?: number,
  handY?: number,
): void {
  if (!body.attached) return
  body.releasingStrand = {
    fromX: handX ?? body.x,
    fromY: handY ?? body.y,
    toX: body.anchorX,
    toY: body.anchorY,
    elapsedMs: 0,
    durationMs: PHYSICS.releaseFadeMs,
  }
  body.attached = false
  body.tension = 0
  body.attachBlend = 0

  // Preserve full tangential momentum cleanly with a restrained release glide.
  const speed = Math.hypot(body.vx, body.vy)
  if (speed > 30) {
    const scale = Math.min(PHYSICS.maxSpeed / speed, 1.04)
    body.vx *= scale
    body.vy *= scale
  }
}

/**
 * Advances the 2D pendulum / ballistic simulation using fixed sub-steps
 * so rope constraints remain exact even during fast swings and frame drops.
 */
export function stepSwingPhysics(
  body: SwingPhysicsBody,
  dtRaw: number,
  cursorX: number,
  cursorY: number,
  viewportW: number,
  viewportH: number,
): void {
  // Always tick release fade smoothly even if idle.
  if (body.releasingStrand) {
    body.releasingStrand.elapsedMs += Math.min(0.032, Math.max(0.001, dtRaw)) * 1000
    if (body.releasingStrand.elapsedMs >= body.releasingStrand.durationMs) {
      body.releasingStrand = null
    }
  }

  if (!body.visible || viewportW < 120 || viewportH < 120) return

  const dt = Math.min(0.032, Math.max(0.001, dtRaw))
  const subDt = dt / PHYSICS.subSteps
  const prevVx = body.vx
  const prevVy = body.vy

  let maxSubTension = 0

  for (let step = 0; step < PHYSICS.subSteps; step += 1) {
    const frameScale = subDt * 60

    if (body.attached) {
      body.attachedAgeMs += subDt * 1000
      body.shootProgress = Math.min(1, body.attachedAgeMs / PHYSICS.shootDurationMs)
      body.attachBlend = Math.min(
        1,
        body.attachBlend + (subDt * 1000) / PHYSICS.attachBlendMs,
      )

      // Gravity
      body.vy += PHYSICS.gravityAttached * subDt

      // Compute rope unit vectors for tangential cursor pumping
      const rx = body.x - body.anchorX
      const ry = body.y - body.anchorY
      const rDist = Math.hypot(rx, ry) || 0.0001
      const rnx = rx / rDist
      const rny = ry / rDist
      // Tangent perpendicular to rope
      const tx = -rny
      const ty = rnx

      const toCursorX = cursorX - body.x
      const toCursorY = cursorY - body.y
      const tangentInput = toCursorX * tx + toCursorY * ty
      const clampedTangent = Math.max(-720, Math.min(720, tangentInput))
      const accelT = clampedTangent * PHYSICS.cursorTangentForce
      body.vx += tx * accelT * subDt
      body.vy += ty * accelT * subDt

      // Integrate velocity
      body.x += body.vx * subDt
      body.y += body.vy * subDt

      // Exact pendulum rope projection blended softly on mid-air reattach
      const dx = body.x - body.anchorX
      const dy = body.y - body.anchorY
      const dist = Math.hypot(dx, dy) || 0.0001

      if (dist >= body.ropeLength) {
        const nx = dx / dist
        const ny = dy / dist
        const stretch = dist - body.ropeLength
        const blend = body.attachBlend

        body.x -= nx * stretch * blend
        body.y -= ny * stretch * blend

        const radialVel = body.vx * nx + body.vy * ny
        if (radialVel > 0) {
          body.vx -= radialVel * nx * blend
          body.vy -= radialVel * ny * blend
        }

        const speedSq = body.vx * body.vx + body.vy * body.vy
        const centripetal = speedSq / Math.max(body.ropeLength, 1)
        const gravTension = Math.max(0, ny) * PHYSICS.gravityAttached
        const rawTension = (centripetal + gravTension) / 2100
        maxSubTension = Math.max(maxSubTension, Math.min(1, rawTension + stretch * 0.04))
      } else {
        const slackRatio = dist / Math.max(body.ropeLength, 1)
        maxSubTension = Math.max(maxSubTension, Math.max(0, (slackRatio - 0.86) * 2.1))
      }

      const damp = Math.pow(PHYSICS.dampingAttached, frameScale)
      body.vx *= damp
      body.vy *= damp
    } else {
      // Airborne ballistic arc with very subtle cursor steering
      body.vy += PHYSICS.gravityFree * subDt
      const steerX = Math.max(-420, Math.min(420, (cursorX - body.x) * PHYSICS.cursorFreeDrift))
      body.vx += steerX * subDt * 0.25

      body.x += body.vx * subDt
      body.y += body.vy * subDt

      const damp = Math.pow(PHYSICS.dampingFree, frameScale)
      body.vx *= damp
      body.vy *= damp
    }

    // Velocity cap for guaranteed stability
    const speed = Math.hypot(body.vx, body.vy)
    if (speed > PHYSICS.maxSpeed) {
      const k = PHYSICS.maxSpeed / speed
      body.vx *= k
      body.vy *= k
    }

    // Cushioned viewport bounds
    const minX = PHYSICS.boundaryPadX
    const maxX = Math.max(minX + 10, viewportW - PHYSICS.boundaryPadX)
    const minY = PHYSICS.boundaryPadTop
    const maxY = Math.max(minY + 10, viewportH - PHYSICS.boundaryPadBottom)

    if (body.x < minX) {
      body.x = minX
      body.vx = Math.abs(body.vx) * 0.42
    } else if (body.x > maxX) {
      body.x = maxX
      body.vx = -Math.abs(body.vx) * 0.42
    }

    if (body.y < minY) {
      body.y = minY
      body.vy = Math.abs(body.vy) * 0.34
    } else if (body.y > maxY) {
      body.y = maxY
      body.vy = -Math.abs(body.vy) * 0.28
      body.vx *= 0.9
    }
  }

  // Smooth tension readout avoiding jitter
  const tensionLerp = 1 - Math.exp(-14 * dt)
  body.tension += (maxSubTension - body.tension) * tensionLerp

  // Compute true smoothed acceleration for organic body & leg response
  const rawAx = (body.vx - prevVx) / dt
  const rawAy = (body.vy - prevVy) / dt
  const accelLerp = 1 - Math.exp(-10 * dt)
  body.ax += (Math.max(-2400, Math.min(2400, rawAx)) - body.ax) * accelLerp
  body.ay += (Math.max(-2400, Math.min(2400, rawAy)) - body.ay) * accelLerp

  // Smoothly align body tilt with swing velocity + subtle rope centripetal lean
  let targetAngle = Math.max(-0.62, Math.min(0.62, (body.vx / 680) * 0.56))
  if (body.attached) {
    const rdx = body.x - body.anchorX
    const rdy = body.y - body.anchorY
    const ropeLean = Math.atan2(rdx, Math.max(rdy, 80)) * 0.48
    targetAngle = Math.max(-0.68, Math.min(0.68, targetAngle * 0.58 + ropeLean * 0.42))
  }
  const angleLerp = 1 - Math.exp(-11 * dt)
  body.smoothedAngle += (targetAngle - body.smoothedAngle) * angleLerp

  body.trail.push({ x: body.x, y: body.y })
  if (body.trail.length > PHYSICS.trailMaxPoints) {
    body.trail.shift()
  }
}

/**
 * Computes a tension-responsive quadratic Bezier control point:
 * high-tension strands snap crisp and taut; slack strands gently sag.
 */
export function computeTensionCurve(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  tension: number,
): { controlX: number; controlY: number } {
  const dx = toX - fromX
  const dy = toY - fromY
  const len = Math.hypot(dx, dy) || 1

  const midX = (fromX + toX) * 0.5
  const midY = (fromY + toY) * 0.5

  let nx = -dy / len
  let ny = dx / len
  if (ny < 0) {
    nx = -nx
    ny = -ny
  }

  const maxSag = Math.min(26, Math.max(5, len * 0.08))
  const sag = maxSag * (1 - Math.min(1, Math.max(0, tension)) * 0.94)

  return {
    controlX: midX + nx * sag,
    controlY: midY + ny * sag,
  }
}
