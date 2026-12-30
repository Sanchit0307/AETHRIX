export interface AnchorPoint {
  key: string
  x: number
  y: number
}

/**
 * Returns safe, non-interactive decorative anchor points around the viewport
 * frame (strictly below the fixed navbar) plus visible portrait corner ticks.
 */
export function collectCandidateAnchors(
  viewportW: number,
  viewportH: number,
): AnchorPoint[] {
  if (!Number.isFinite(viewportW) || !Number.isFinite(viewportH) || viewportW < 120 || viewportH < 120) {
    return []
  }

  const safeTop = Math.min(78, Math.round(viewportH * 0.11))
  const edgeInset = 24

  const candidates: AnchorPoint[] = [
    { key: 'top-left', x: edgeInset, y: safeTop },
    { key: 'top-quarter-left', x: viewportW * 0.25, y: safeTop },
    { key: 'top-center', x: viewportW * 0.5, y: safeTop },
    { key: 'top-quarter-right', x: viewportW * 0.75, y: safeTop },
    { key: 'top-right', x: viewportW - edgeInset, y: safeTop },
    { key: 'left-upper', x: edgeInset, y: viewportH * 0.3 },
    { key: 'left-mid', x: edgeInset, y: viewportH * 0.54 },
    { key: 'right-upper', x: viewportW - edgeInset, y: viewportH * 0.3 },
    { key: 'right-mid', x: viewportW - edgeInset, y: viewportH * 0.54 },
  ]

  const portraitCorners = document.querySelector<HTMLElement>(
    '[data-portrait-corners]',
  )
  if (portraitCorners) {
    const rect = portraitCorners.getBoundingClientRect()
    if (
      Number.isFinite(rect.left) &&
      Number.isFinite(rect.right) &&
      Number.isFinite(rect.top) &&
      rect.bottom > safeTop + 20 &&
      rect.top < viewportH - 40
    ) {
      candidates.push(
        { key: 'portrait-tl', x: rect.left, y: rect.top },
        { key: 'portrait-tr', x: rect.right, y: rect.top },
      )
    }
  }

  return candidates
}

/**
 * Selects the most natural anchor point relative to the cursor position,
 * favoring proximity and clean upward/diagonal swing geometry.
 */
export function findNearestAnchor(
  cursorX: number,
  cursorY: number,
  candidates: readonly AnchorPoint[],
): AnchorPoint | null {
  if (candidates.length === 0) return null

  let best: AnchorPoint | null = null
  let bestScore = Infinity

  for (const candidate of candidates) {
    if (!Number.isFinite(candidate.x) || !Number.isFinite(candidate.y)) continue
    const dx = candidate.x - cursorX
    const dy = candidate.y - cursorY
    const dist = Math.hypot(dx, dy)

    const upwardBonus = dy <= 30 ? -45 : 70
    const score = dist + upwardBonus
    if (score < bestScore) {
      bestScore = score
      best = candidate
    }
  }

  return best
}
