import type { SwingPhysicsBody } from '@/features/webShooter/physics'

export interface StickmanPose {
  headX: number
  headY: number
  neckX: number
  neckY: number
  hipX: number
  hipY: number
  leadArmD: string
  handX: number
  handY: number
  trailArmD: string
  frontLegD: string
  backLegD: string
}

/**
 * Refined minimal editorial stickman (~36px tall, ~1:7.5 human silhouette).
 * Driven cleanly by existing physics state — zero cartoonish proportions.
 */
export function computeStickmanPose(
  body: SwingPhysicsBody,
  timeSec: number,
  scale = 1,
): StickmanPose {
  const s = Number.isFinite(scale) && scale > 0.4 ? scale : 1
  const speed = Math.hypot(body.vx, body.vy)
  const clampedVx = Math.max(-720, Math.min(720, body.vx))
  const clampedVy = Math.max(-720, Math.min(720, body.vy))
  const accelLagX = Math.max(-5.5, Math.min(5.5, -body.ax * 0.0022)) * s

  const bodyAngle = body.smoothedAngle
  const sinA = Math.sin(bodyAngle)
  const cosA = Math.cos(bodyAngle)

  const hipX = body.x
  const hipY = body.y + 6.5 * s

  const torsoLen = 13.5 * s
  const neckX = hipX + sinA * torsoLen
  const neckY = hipY - cosA * torsoLen

  // Proportional slender head offset above collar
  const headOffset = 5.4 * s
  const headX = neckX + sinA * headOffset
  const headY = neckY - cosA * headOffset

  const shoulderX = hipX + sinA * (torsoLen * 0.9)
  const shoulderY = hipY - cosA * (torsoLen * 0.9)

  // Slight perpendicular shoulder width for graceful silhouette separation
  const shOffX = cosA * 1.4 * s
  const shOffY = sinA * 1.4 * s

  let handX = shoulderX + 8.5 * s
  let handY = shoulderY + 4 * s
  let leadElbowX = shoulderX + 4.5 * s
  let leadElbowY = shoulderY + 1.8 * s

  if (body.attached) {
    const adx = body.anchorX - (shoulderX + shOffX)
    const ady = body.anchorY - (shoulderY + shOffY)
    const adist = Math.hypot(adx, ady) || 1
    const dirX = adx / adist
    const dirY = ady / adist

    const reach = (14.4 + body.tension * 1.1) * s
    const elbowBend = (1 - body.tension) * 2.0 * s
    handX = shoulderX + shOffX + dirX * reach
    handY = shoulderY + shOffY + dirY * reach
    leadElbowX = shoulderX + shOffX + dirX * (reach * 0.5) - dirY * elbowBend
    leadElbowY = shoulderY + shOffY + dirY * (reach * 0.5) + dirX * elbowBend
  } else {
    const spread = Math.min(1, speed / 420)
    const driftWave = Math.sin(timeSec * 4.5) * 1.1 * s
    const dirSign = clampedVx >= 0 ? 1 : -1
    handX = shoulderX + shOffX + dirSign * (7.2 + spread * 4.2) * s + accelLagX * 0.35
    handY = shoulderY + shOffY - (2.2 + spread * 4.0) * s + driftWave
    leadElbowX = shoulderX + shOffX + dirSign * 4.0 * s
    leadElbowY = shoulderY + shOffY - 0.6 * s + driftWave * 0.4
  }

  // Secondary arm balances naturally opposite velocity & anchor pull
  const trailSign = body.attached
    ? body.anchorX >= shoulderX
      ? -1
      : 1
    : clampedVx >= 0
      ? -1
      : 1
  const trailWave = Math.sin(timeSec * 3.6 + 0.9) * 1.2 * s
  const trailStartX = shoulderX - shOffX
  const trailStartY = shoulderY - shOffY
  const trailHandX =
    trailStartX + trailSign * (9.2 + Math.min(4.0, speed * 0.005)) * s + accelLagX * 0.45
  const trailHandY =
    trailStartY + (6.4 - Math.min(5.2, Math.abs(clampedVx) * 0.008)) * s + trailWave
  const trailElbowX = trailStartX + trailSign * 5.0 * s + accelLagX * 0.22
  const trailElbowY = trailStartY + 3.0 * s + trailWave * 0.4

  // Refined leg length (~16px split articulated) with subtle acceleration response
  const velLag = ((-clampedVx / 720) * 7.8) * s + accelLagX * 0.65
  const tuck = Math.min(1, speed / 680) * (body.attached ? 0.52 + body.tension * 0.42 : 0.62)
  const strideWave = (body.attached
    ? Math.sin(timeSec * 3.2) * 1.0
    : Math.sin(timeSec * 5.2) * 1.9) * s
  const upwardLift = (clampedVy < -100 ? Math.min(2.8, (-clampedVy - 100) * 0.0075) : 0) * s

  const frontKneeX = hipX + 3.8 * s + velLag * 0.5 + strideWave * 0.3
  const frontKneeY = hipY + (8.0 - tuck * 2.8) * s - upwardLift
  const frontFootX = frontKneeX - 1.5 * s + velLag * 0.65
  const frontFootY = frontKneeY + (7.6 - tuck * 1.6) * s

  const backKneeX = hipX - 3.6 * s + velLag * 0.42 - strideWave * 0.3
  const backKneeY = hipY + (8.8 - tuck * 1.5) * s
  const backFootX = backKneeX - 2.9 * s + velLag * 0.8
  const backFootY = backKneeY + (7.8 - tuck * 1.2) * s

  const fmt = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`

  return {
    headX,
    headY,
    neckX,
    neckY,
    hipX,
    hipY,
    leadArmD: `M ${fmt(shoulderX + shOffX, shoulderY + shOffY)} L ${fmt(leadElbowX, leadElbowY)} L ${fmt(handX, handY)}`,
    handX,
    handY,
    trailArmD: `M ${fmt(trailStartX, trailStartY)} L ${fmt(trailElbowX, trailElbowY)} L ${fmt(trailHandX, trailHandY)}`,
    frontLegD: `M ${fmt(hipX, hipY)} L ${fmt(frontKneeX, frontKneeY)} L ${fmt(frontFootX, frontFootY)}`,
    backLegD: `M ${fmt(hipX, hipY)} L ${fmt(backKneeX, backKneeY)} L ${fmt(backFootX, backFootY)}`,
  }
}
