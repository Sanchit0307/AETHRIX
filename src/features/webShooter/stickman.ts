import type { SwingPhysicsBody } from '@/features/webShooter/physics'

export interface StickmanPose {
  headX: number
  headY: number
  neckX: number
  neckY: number
  hipX: number
  hipY: number
  /** Active/web-shooting arm (shoulder -> elbow -> hand) */
  leadArmD: string
  handX: number
  handY: number
  /** Secondary balance arm */
  trailArmD: string
  /** Two articulated legs */
  frontLegD: string
  backLegD: string
}

/**
 * Computes a sleek, minimal articulated stickman pose (~34px tall)
 * driven strictly by live swing velocity, attachment angle, and subtle phase.
 */
export function computeStickmanPose(
  body: SwingPhysicsBody,
  timeSec: number,
): StickmanPose {
  const speed = Math.hypot(body.vx, body.vy)
  const clampedVx = Math.max(-700, Math.min(700, body.vx))
  const clampedVy = Math.max(-700, Math.min(700, body.vy))

  // Lean body naturally into the swing direction without flipping upside-down.
  const leanTarget = (clampedVx / 700) * 0.56
  const bodyAngle = body.attached
    ? leanTarget
    : leanTarget * 0.85

  const sinA = Math.sin(bodyAngle)
  const cosA = Math.cos(bodyAngle)

  const hipX = body.x
  const hipY = body.y + 6

  const torsoLen = 12.5
  const neckX = hipX + sinA * torsoLen
  const neckY = hipY - cosA * torsoLen

  const headOffset = 6.2
  const headX = neckX + sinA * headOffset
  const headY = neckY - cosA * headOffset

  const shoulderX = hipX + sinA * (torsoLen * 0.88)
  const shoulderY = hipY - cosA * (torsoLen * 0.88)

  // Lead arm reaches directly toward anchor while swinging; trails dynamically when airborne.
  let handX = shoulderX + 9
  let handY = shoulderY + 4
  let leadElbowX = shoulderX + 5
  let leadElbowY = shoulderY + 2

  if (body.attached) {
    const adx = body.anchorX - shoulderX
    const ady = body.anchorY - shoulderY
    const adist = Math.hypot(adx, ady) || 1
    const dirX = adx / adist
    const dirY = ady / adist

    const reach = 14.5
    handX = shoulderX + dirX * reach
    handY = shoulderY + dirY * reach
    leadElbowX = shoulderX + dirX * (reach * 0.52) - dirY * 1.4
    leadElbowY = shoulderY + dirY * (reach * 0.52) + dirX * 1.4
  } else {
    const spread = Math.min(1, speed / 420)
    const wave = Math.sin(timeSec * 5.2) * 1.4
    const dirSign = clampedVx >= 0 ? 1 : -1
    handX = shoulderX + dirSign * (8 + spread * 4)
    handY = shoulderY - 3 - spread * 4 + wave
    leadElbowX = shoulderX + dirSign * 4.5
    leadElbowY = shoulderY - 1 + wave * 0.5
  }

  // Trailing arm counterbalances opposite the horizontal velocity.
  const trailSign = body.attached
    ? body.anchorX >= shoulderX
      ? -1
      : 1
    : clampedVx >= 0
      ? -1
      : 1
  const trailSwing = Math.sin(timeSec * 4.2 + 0.8) * 1.8
  const trailHandX = shoulderX + trailSign * (10 + Math.min(4, speed * 0.006))
  const trailHandY = shoulderY + 7 - Math.min(6, Math.abs(clampedVx) * 0.009) + trailSwing
  const trailElbowX = shoulderX + trailSign * 5.5
  const trailElbowY = shoulderY + 3.5 + trailSwing * 0.5

  // Legs: dynamic tuck when pulling high speed into a swing, flowing split when airborne.
  const momentumLag = (-clampedVx / 700) * 8.5
  const tuck = Math.min(1, speed / 680)
  const strideWave = body.attached
    ? Math.sin(timeSec * 3.8) * 1.5
    : Math.sin(timeSec * 6.0) * 2.6

  const frontKneeX = hipX + 4.5 + momentumLag * 0.55 + strideWave * 0.4
  const frontKneeY = hipY + 7.5 - tuck * 2.8 - (clampedVy < -120 ? 1.8 : 0)
  const frontFootX = frontKneeX - 2.2 + momentumLag * 0.65
  const frontFootY = frontKneeY + 7.2 - tuck * 1.6

  const backKneeX = hipX - 4.2 + momentumLag * 0.48 - strideWave * 0.4
  const backKneeY = hipY + 8.5 - tuck * 1.6
  const backFootX = backKneeX - 3.6 + momentumLag * 0.85
  const backFootY = backKneeY + 7.5 - tuck * 1.2

  const fmt = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`

  return {
    headX,
    headY,
    neckX,
    neckY,
    hipX,
    hipY,
    leadArmD: `M ${fmt(shoulderX, shoulderY)} L ${fmt(leadElbowX, leadElbowY)} L ${fmt(handX, handY)}`,
    handX,
    handY,
    trailArmD: `M ${fmt(shoulderX, shoulderY)} L ${fmt(trailElbowX, trailElbowY)} L ${fmt(trailHandX, trailHandY)}`,
    frontLegD: `M ${fmt(hipX, hipY)} L ${fmt(frontKneeX, frontKneeY)} L ${fmt(frontFootX, frontFootY)}`,
    backLegD: `M ${fmt(hipX, hipY)} L ${fmt(backKneeX, backKneeY)} L ${fmt(backFootX, backFootY)}`,
  }
}
