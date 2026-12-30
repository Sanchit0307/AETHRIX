export type WebShooterInputMode = 'desktop' | 'mobile' | 'unsupported'

export interface InputCapabilities {
  supportsPointerEvents: boolean
  hasFinePointer: boolean
  hasCoarsePointer: boolean
  primaryCoarse: boolean
  canHover: boolean
  isPortrait: boolean
}

export interface MobileTouchCallbacks {
  onAttachStart: (pointerId: number, x: number, y: number) => void
  onDragMove: (pointerId: number, x: number, y: number) => void
  onRelease: (pointerId?: number) => void
  onCancel: () => void
}

export interface MobileTouchHandler {
  attach: (element: HTMLElement) => void
  detach: () => void
  releaseActiveCapture: () => void
}

export function detectInputCapabilities(): InputCapabilities {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return {
      supportsPointerEvents: false,
      hasFinePointer: false,
      hasCoarsePointer: false,
      primaryCoarse: false,
      canHover: false,
      isPortrait: false,
    }
  }

  return {
    supportsPointerEvents: 'PointerEvent' in window,
    hasFinePointer: window.matchMedia('(any-pointer: fine)').matches,
    hasCoarsePointer:
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(any-pointer: coarse)').matches,
    primaryCoarse: window.matchMedia('(pointer: coarse)').matches,
    canHover: window.matchMedia('(hover: hover)').matches,
    isPortrait: window.innerHeight >= window.innerWidth,
  }
}

/**
 * Capability-based input mode selection (no user-agent sniffing):
 * - Hybrid laptops / touch-enabled desktops report fine pointer availability
 *   and keep full desktop mouse + keyboard gameplay.
 * - Mobile / tablet touch-primary devices use the dedicated hybrid touch mode.
 */
export function resolveWebShooterInputMode(
  caps: InputCapabilities = detectInputCapabilities(),
): WebShooterInputMode {
  if (!caps.supportsPointerEvents) {
    return 'unsupported'
  }
  if (caps.primaryCoarse) {
    return 'mobile'
  }
  if (caps.hasFinePointer) {
    return 'desktop'
  }
  if (caps.hasCoarsePointer) {
    return 'mobile'
  }
  return 'unsupported'
}

/**
 * Width of the right-side scroll rail on portrait mobile viewports.
 * Leaves ~84-86% of screen width for swinging while preserving native scroll.
 */
export function getMobileScrollRailWidth(viewportW: number): number {
  if (!Number.isFinite(viewportW) || viewportW <= 0) return 56
  return viewportW <= 380 ? 54 : 60
}

/**
 * Dedicated touch/pointer input handler bound strictly to the mobile gameplay
 * region (never globally to window/document). Safely manages pointer capture,
 * single-finger locking, and interrupted gesture cleanup.
 */
export function createMobileTouchHandler(
  callbacks: MobileTouchCallbacks,
): MobileTouchHandler {
  let targetEl: HTMLElement | null = null
  let activePointerId: number | null = null

  const releaseCaptureSafely = (pointerId: number) => {
    if (!targetEl) return
    try {
      if (targetEl.hasPointerCapture(pointerId)) {
        targetEl.releasePointerCapture(pointerId)
      }
    } catch {
      // Browser may already have released capture on interruption.
    }
  }

  const handlePointerDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (!event.isPrimary) return
    if (activePointerId !== null) return

    event.preventDefault()
    activePointerId = event.pointerId

    try {
      targetEl?.setPointerCapture(event.pointerId)
    } catch {
      // Some synthetic or legacy environments skip capture gracefully.
    }

    callbacks.onAttachStart(event.pointerId, event.clientX, event.clientY)
  }

  const handlePointerMove = (event: PointerEvent) => {
    if (activePointerId === null || event.pointerId !== activePointerId) return
    event.preventDefault()
    callbacks.onDragMove(event.pointerId, event.clientX, event.clientY)
  }

  const finishPointer = (event: PointerEvent) => {
    if (activePointerId === null || event.pointerId !== activePointerId) return
    const id = activePointerId
    activePointerId = null
    releaseCaptureSafely(id)
    callbacks.onRelease(id)
  }

  const handlePointerCancel = (event: PointerEvent) => {
    if (activePointerId === null || event.pointerId !== activePointerId) return
    const id = activePointerId
    activePointerId = null
    releaseCaptureSafely(id)
    callbacks.onCancel()
  }

  const handleLostPointerCapture = (event: PointerEvent) => {
    if (activePointerId === null || event.pointerId !== activePointerId) return
    activePointerId = null
    callbacks.onCancel()
  }

  const attach = (element: HTMLElement) => {
    if (targetEl === element) return
    detach()
    targetEl = element
    targetEl.addEventListener('pointerdown', handlePointerDown)
    targetEl.addEventListener('pointermove', handlePointerMove)
    targetEl.addEventListener('pointerup', finishPointer)
    targetEl.addEventListener('pointercancel', handlePointerCancel)
    targetEl.addEventListener('lostpointercapture', handleLostPointerCapture)
  }

  const releaseActiveCapture = () => {
    if (activePointerId === null) return
    const id = activePointerId
    activePointerId = null
    releaseCaptureSafely(id)
  }

  const detach = () => {
    if (!targetEl) return
    releaseActiveCapture()
    targetEl.removeEventListener('pointerdown', handlePointerDown)
    targetEl.removeEventListener('pointermove', handlePointerMove)
    targetEl.removeEventListener('pointerup', finishPointer)
    targetEl.removeEventListener('pointercancel', handlePointerCancel)
    targetEl.removeEventListener('lostpointercapture', handleLostPointerCapture)
    targetEl = null
  }

  return {
    attach,
    detach,
    releaseActiveCapture,
  }
}
