export interface AnchorPoint {
  key: string
  x: number
  y: number
}

export interface AnchorCollectOptions {
  rightInset?: number
  isPortrait?: boolean
}

/**
 * Returns safe, non-interactive decorative anchor points around the viewport
 * frame (strictly below the fixed navbar) plus visible portrait corner ticks.
 * When `isPortrait` is set, anchors are framed inside the mobile gameplay region
 * away from the right-side scroll rail.
 */
export function collectCandidateAnchors(
  viewportW: number,
  viewportH: number,
  options?: AnchorCollectOptions,
): AnchorPoint[] {
  if (
    !Number.isFinite(viewportW) ||
    !Number.isFinite(viewportH) ||
    viewportW < 120 ||
    viewportH < 120
  ) {
    return []
  }

  const rightInset = Math.max(0, options?.rightInset ?? 0)
  const isPortrait = options?.isPortrait ?? false

  if (isPortrait) {
    const safeTop = Math.min(82, Math.max(74, Math.round(viewportH * 0.1)))
    const leftX = 20
    const rightX = Math.max(leftX + 80, viewportW - rightInset - 18)
    const midX = (leftX + rightX) * 0.5
    const upperY = Math.max(safeTop + 72, Math.round(viewportH * 0.28))
    const midY = Math.max(upperY + 90, Math.round(viewportH * 0.5))

    return [
      { key: 'm-top-left', x: leftX, y: safeTop },
      { key: 'm-top-center', x: midX, y: safeTop },
      { key: 'm-top-right', x: rightX, y: safeTop },
      { key: 'm-left-upper', x: leftX, y: upperY },
      { key: 'm-right-upper', x: rightX, y: upperY },
      { key: 'm-left-mid', x: leftX, y: midY },
      { key: 'm-right-mid', x: rightX, y: midY },
    ]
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

  const portraitCorners =
    typeof document !== 'undefined'
      ? document.querySelector<HTMLElement>('[data-portrait-corners]')
      : null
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
