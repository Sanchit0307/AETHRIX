export interface Vec2 {
  x: number
  y: number
}

export interface SwingPhysicsBody {
  x: number
  y: number
  vx: number
  vy: number
  attached: boolean
  anchorX: number
  anchorY: number
  ropeLength: number
  /** 0 = slack, 1+ = taut under active radial load */
  tension: number
  /** 0 -> 1 strand shooting extension while latching */
  shootProgress: number
  /** Elapsed ms since attach for subtle latch impact ring */
  attachedAgeMs: number
  /** Remaining fade ms after release (0 = no trail strand) */
  trail: Vec2[]
  visible: boolean
}

export const PHYSICS = {
  gravityAttached: 1180, // px / s^2 while swinging
  gravityFree: 720, // slightly lighter glide after release for cinematic hangtime
  cursorForceAttached: 5.4, // steering/pumping responsiveness while holding
  dampingAttached: 0.996, // subtle air drag per 60Hz frame
  dampingFree: 0.985, // gentle slowdown during airborne glide
  ropeStiffness: 18, // subtle elastic restraint when slightly stretched
  maxSpeed: 1550, // px / s cap preventing runaway instability
  shootDurationMs: 115, // crisp web latch travel time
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
    attached: false,
    anchorX: 0,
    anchorY: 0,
    ropeLength: 200,
    tension: 0,
    shootProgress: 0,
    attachedAgeMs: 0,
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
    body.trail = [{ x: startX, y: startY }]
  }

  const dx = body.x - anchorX
  const dy = body.y - anchorY
  const dist = Math.hypot(dx, dy)
  const maxRope = Math.max(PHYSICS.minRopeLength + 40, Math.min(viewportW, viewportH) * PHYSICS.maxRopeRatio)

  body.anchorX = anchorX
  body.anchorY = anchorY
  body.ropeLength = Math.min(maxRope, Math.max(PHYSICS.minRopeLength, dist))
  body.attached = true
  body.shootProgress = 0
  body.attachedAgeMs = 0
  body.tension = 0.25
  body.visible = true
}

export function releaseBody(body: SwingPhysicsBody): void {
  if (!body.attached) return
  body.attached = false
  body.tension = 0
  // Slight tangential kick boost for exhilarating release feel without feeling cartoonish.
  const speed = Math.hypot(body.vx, body.vy)
  if (speed > 40) {
    const boost = 1.06
    body.vx = Math.max(-PHYSICS.maxSpeed, Math.min(PHYSICS.maxSpeed, body.vx * boost))
    body.vy = Math.max(-PHYSICS.maxSpeed, Math.min(PHYSICS.maxSpeed, body.vy * boost))
  }
}

/**
 * Advances the 2D swinging pendulum / ballistic body by dt seconds.
 * Safe against large frame spikes (dt clamped to <= 32ms).
 */
export function stepSwingPhysics(
  body: SwingPhysicsBody,
  dtRaw: number,
  cursorX: number,
  cursorY: number,
  viewportW: number,
  viewportH: number,
): void {
  if (!body.visible) return

  const dt = Math.min(0.032, Math.max(0.001, dtRaw))
  const frameScale = dt * 60

  if (body.attached) {
    body.attachedAgeMs += dt * 1000
    body.shootProgress = Math.min(1, body.attachedAgeMs / PHYSICS.shootDurationMs)

    // 1. Gravity
    body.vy += PHYSICS.gravityAttached * dt

    // 2. Cursor-influenced steering / pumping tension
    const toCursorX = cursorX - body.x
    const toCursorY = cursorY - body.y
    const steerGain = PHYSICS.cursorForceAttached
    body.vx += Math.max(-900, Math.min(900, toCursorX * steerGain)) * dt
    body.vy += Math.max(-680, Math.min(680, toCursorY * steerGain * 0.65)) * dt

    // 3. Integrate velocity -> position
    body.x += body.vx * dt
    body.y += body.vy * dt

    // 4. Rope / pendulum distance constraint with subtle elastic stretch
    const dx = body.x - body.anchorX
    const dy = body.y - body.anchorY
    const dist = Math.hypot(dx, dy) || 0.0001

    if (dist > body.ropeLength) {
      const nx = dx / dist
      const ny = dy / dist
      const stretch = dist - body.ropeLength

      // Pull back smoothly along rope axis (elastic feel on sudden spikes).
      const correction = Math.min(stretch, stretch * Math.min(1, PHYSICS.ropeStiffness * dt * 3.8))
      body.x -= nx * correction
      body.y -= ny * correction

      // Remove outward radial velocity while preserving tangential swing velocity!
      const radialVel = body.vx * nx + body.vy * ny
      if (radialVel > 0) {
        body.vx -= radialVel * nx
        body.vy -= radialVel * ny
      }

      // Compute physical tension [0..1] for live curvature & filament brightness.
      body.tension = Math.min(1, 0.45 + stretch * 0.03 + Math.abs(radialVel) * 0.0012)
    } else {
      // Slack when rising inside the rope circle.
      const slackRatio = dist / Math.max(body.ropeLength, 1)
      body.tension = Math.max(0, (slackRatio - 0.8) * 2.2)
    }

    const damping = Math.pow(PHYSICS.dampingAttached, frameScale)
    body.vx *= damping
    body.vy *= damping
  } else {
    // Free-flight ballistic arc preserving tangential release momentum.
    body.vy += PHYSICS.gravityFree * dt
    body.x += body.vx * dt
    body.y += body.vy * dt

    const damping = Math.pow(PHYSICS.dampingFree, frameScale)
    body.vx *= damping
    body.vy *= damping
  }

  // Clamp maximum velocity for numerical stability.
  const speed = Math.hypot(body.vx, body.vy)
  if (speed > PHYSICS.maxSpeed) {
    const scale = PHYSICS.maxSpeed / speed
    body.vx *= scale
    body.vy *= scale
  }

  // Safe viewport boundary cushions (keeps body cleanly visible).
  const minX = PHYSICS.boundaryPadX
  const maxX = Math.max(minX + 10, viewportW - PHYSICS.boundaryPadX)
  const minY = PHYSICS.boundaryPadTop
  const maxY = Math.max(minY + 10, viewportH - PHYSICS.boundaryPadBottom)

  if (body.x < minX) {
    body.x = minX
    body.vx = Math.abs(body.vx) * 0.45
  } else if (body.x > maxX) {
    body.x = maxX
    body.vx = -Math.abs(body.vx) * 0.45
  }

  if (body.y < minY) {
    body.y = minY
    body.vy = Math.abs(body.vy) * 0.35
  } else if (body.y > maxY) {
    body.y = maxY
    body.vy = -Math.abs(body.vy) * 0.32
    body.vx *= 0.88
  }

  // Maintain short motion trail for crisp arc feedback.
  body.trail.push({ x: body.x, y: body.y })
  if (body.trail.length > PHYSICS.trailMaxPoints) {
    body.trail.shift()
  }
}

/**
 * Computes a tension-responsive quadratic Bezier control point:
 * taut high-tension strands snap straight; slack strands gently sag.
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

  const maxSag = Math.min(28, Math.max(6, len * 0.085))
  const sag = maxSag * (1 - Math.min(1, Math.max(0, tension)) * 0.9)

  return {
    controlX: midX + nx * sag,
    controlY: midY + ny * sag,
  }
}
