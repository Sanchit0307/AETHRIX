import {
  type AnchorPoint,
  collectCandidateAnchors,
  findNearestAnchor,
} from '@/features/webShooter/anchors'
import {
  createMobileTouchHandler,
  detectInputCapabilities,
  getMobileScrollRailWidth,
  resolveWebShooterInputMode,
  type WebShooterInputMode,
} from '@/features/webShooter/inputMode'
import {
  attachBodyToAnchor,
  createSwingBody,
  MOBILE_PORTRAIT_PHYSICS,
  PHYSICS,
  releaseBody,
  stepSwingPhysics,
} from '@/features/webShooter/physics'
import { computeStickmanPose } from '@/features/webShooter/stickman'
import type {
  WebShooterController,
  WebShooterFrameState,
  WebShooterHudMessage,
  WebShooterInteractionState,
  WebShooterPointer,
  WebShooterSnapshot,
} from '@/features/webShooter/types'

const HUD_DISPLAY_DURATION_MS = 2300

export function getStickmanScale(
  viewportW: number,
  inputMode: WebShooterInputMode,
): number {
  if (inputMode !== 'mobile') return 1
  if (viewportW <= 430) return 0.9
  return 0.95
}

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName.toLowerCase()
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true
  if (target.isContentEditable) return true
  return target.closest('[contenteditable=""], [contenteditable="true"]') !== null
}

export function isWebShooterToggleShortcut(event: KeyboardEvent): boolean {
  return (
    event.altKey &&
    event.shiftKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.repeat &&
    event.code === 'KeyW'
  )
}

export function isTouchPrimaryDevice(): boolean {
  return detectInputCapabilities().primaryCoarse
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function setWebsiteIsolation(
  locked: boolean,
  inputMode: WebShooterInputMode = 'desktop',
): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const mainEl = document.getElementById('main-content')
  const headerEl = document.querySelector<HTMLElement>('[data-hero-nav]')

  if (locked) {
    root.setAttribute(
      'data-game-mode',
      inputMode === 'mobile' ? 'mobile' : 'active',
    )
    mainEl?.setAttribute('inert', '')
    headerEl?.setAttribute('inert', '')
    const activeEl = document.activeElement
    if (activeEl instanceof HTMLElement) {
      activeEl.blur()
    }
  } else {
    root.removeAttribute('data-game-mode')
    mainEl?.removeAttribute('inert')
    headerEl?.removeAttribute('inert')
  }
}

/**
 * Single isolated Web Shooter Game Mode controller.
 * Shared across desktop (mouse + keyboard) and mobile (hybrid touch + scroll rail)
 * using the same physics engine, anchor system, stickman renderer, and rAF loop.
 */
function createWebShooterController(): WebShooterController {
  let active = false
  let introOpen = false
  let inputMode: WebShooterInputMode = 'desktop'
  let interactionState: WebShooterInteractionState = 'idle'
  let hudMessage: WebShooterHudMessage = null
  let hudVisible = false
  let hudTimerId: number | null = null
  let desktopListenersAttached = false
  let sharedListenersAttached = false
  let mountCount = 0
  let rafId = 0
  let lastFrameTime = 0
  let activePointerId: number | null = null
  let activeAnchorKey: string | null = null
  let cachedAnchors: AnchorPoint[] = []
  let targetAnchor: AnchorPoint | null = null
  let frameListener: ((frame: WebShooterFrameState) => void) | null = null
  let mobilePlayZoneEl: HTMLElement | null = null

  const pointer: WebShooterPointer = { x: 0, y: 0, tracked: false }
  const body = createSwingBody()
  const listeners = new Set<(snapshot: WebShooterSnapshot) => void>()

  const getActivePhysicsConfig = () =>
    inputMode === 'mobile' ? MOBILE_PORTRAIT_PHYSICS : PHYSICS

  const getViewportMetrics = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    const railW = inputMode === 'mobile' ? getMobileScrollRailWidth(w) : 0
    const playW = Math.max(120, w - railW)
    return { w, h, railW, playW }
  }

  const getSnapshot = (): WebShooterSnapshot => ({
    active,
    introOpen,
    inputMode,
    status: active ? 'armed' : 'inactive',
    interactionState,
    hudMessage,
    hudVisible,
  })

  const emitSnapshot = () => {
    const snap = getSnapshot()
    listeners.forEach((fn) => fn(snap))
  }

  const setState = (next: WebShooterInteractionState) => {
    if (interactionState === next) return
    interactionState = next
    emitSnapshot()
  }

  const clearHudTimer = () => {
    if (hudTimerId !== null) {
      window.clearTimeout(hudTimerId)
      hudTimerId = null
    }
  }

  const showHud = (message: Exclude<WebShooterHudMessage, null>) => {
    clearHudTimer()
    hudMessage = message
    hudVisible = true
    emitSnapshot()

    hudTimerId = window.setTimeout(() => {
      hudVisible = false
      hudTimerId = null
      emitSnapshot()
    }, HUD_DISPLAY_DURATION_MS)
  }

  const refreshAnchors = () => {
    const { w, h, railW } = getViewportMetrics()
    cachedAnchors =
      inputMode === 'mobile'
        ? collectCandidateAnchors(w, h, { isPortrait: true, rightInset: railW })
        : collectCandidateAnchors(w, h)
    targetAnchor = pointer.tracked
      ? findNearestAnchor(pointer.x, pointer.y, cachedAnchors)
      : null
  }

  const pushFrame = (timeSec: number) => {
    frameListener?.({
      body,
      anchors: cachedAnchors,
      targetAnchor,
      activeAnchorKey,
      pointer,
      inputMode,
      timeSec,
    })
  }

  const stopLoop = () => {
    if (rafId !== 0) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
    lastFrameTime = 0
  }

  const loop = (now: number) => {
    if (!active) return
    if (lastFrameTime === 0) lastFrameTime = now
    const dt = (now - lastFrameTime) / 1000
    lastFrameTime = now

    if (!prefersReducedMotion()) {
      const { w, h, railW } = getViewportMetrics()
      const cfg = getActivePhysicsConfig()
      const rightOverride =
        inputMode === 'mobile' ? w - railW - 14 : undefined
      stepSwingPhysics(
        body,
        dt,
        pointer.tracked ? pointer.x : body.x,
        pointer.tracked ? pointer.y : body.y,
        w,
        h,
        cfg,
        rightOverride,
      )
    }

    pushFrame(now / 1000)
    rafId = requestAnimationFrame(loop)
  }

  const startLoop = () => {
    if (rafId !== 0) return
    lastFrameTime = 0
    rafId = requestAnimationFrame(loop)
  }

  const startAttachmentAt = (pointerId: number, x: number, y: number) => {
    if (!active || prefersReducedMotion() || body.attached) return

    pointer.x = x
    pointer.y = y
    pointer.tracked = true

    refreshAnchors()
    const chosen = findNearestAnchor(pointer.x, pointer.y, cachedAnchors)
    if (!chosen) return

    activePointerId = pointerId
    activeAnchorKey = chosen.key
    targetAnchor = chosen

    const { playW, h } = getViewportMetrics()
    const cfg = getActivePhysicsConfig()
    const preserveMomentum = body.visible && Math.hypot(body.vx, body.vy) > 25
    attachBodyToAnchor(
      body,
      pointer.x,
      pointer.y,
      chosen.x,
      chosen.y,
      playW,
      h,
      preserveMomentum,
      cfg,
    )

    setState('swinging')
    pushFrame(performance.now() / 1000)
  }

  const releaseActiveWeb = (pointerId?: number) => {
    if (pointerId !== undefined && activePointerId !== pointerId) return
    if (!body.attached) return

    const scale = getStickmanScale(window.innerWidth, inputMode)
    const pose = computeStickmanPose(body, performance.now() / 1000, scale)
    releaseBody(body, pose.handX, pose.handY, getActivePhysicsConfig())
    activePointerId = null
    activeAnchorKey = null
    setState('airborne')
  }

  const mobileTouchHandler = createMobileTouchHandler({
    onAttachStart: (pointerId, x, y) => {
      startAttachmentAt(pointerId, x, y)
    },
    onDragMove: (pointerId, x, y) => {
      if (activePointerId !== pointerId) return
      pointer.x = x
      pointer.y = y
      pointer.tracked = true
    },
    onRelease: (pointerId) => {
      releaseActiveWeb(pointerId)
      pointer.tracked = false
      targetAnchor = null
    },
    onCancel: () => {
      releaseActiveWeb()
      pointer.tracked = false
      targetAnchor = null
    },
  })

  // --- Desktop pointer handlers (unchanged behaviour) ---
  const handlePointerMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    pointer.x = event.clientX
    pointer.y = event.clientY
    pointer.tracked = true

    if (!body.attached) {
      targetAnchor = findNearestAnchor(pointer.x, pointer.y, cachedAnchors)
    }
  }

  const handlePointerLeave = () => {
    pointer.tracked = false
    if (!body.attached) {
      targetAnchor = null
    }
  }

  const handlePointerDown = (event: PointerEvent) => {
    if (!active || prefersReducedMotion()) return
    if (event.pointerType === 'touch' || event.button !== 0) return
    // Allow clicking the dedicated Game Mode Exit button without firing a web.
    if (
      event.target instanceof Element &&
      event.target.closest('[data-game-exit]') !== null
    ) {
      return
    }
    if (body.attached) return

    // Keep pointer exclusively for the game and block accidental text selection.
    event.preventDefault()
    startAttachmentAt(event.pointerId, event.clientX, event.clientY)
  }

  const handlePointerUp = (event: PointerEvent) => {
    releaseActiveWeb(event.pointerId)
  }

  const handlePointerCancel = (event: PointerEvent) => {
    releaseActiveWeb(event.pointerId)
  }

  const handleDragStart = (event: DragEvent) => {
    if (active) event.preventDefault()
  }

  const handleSelectStart = (event: Event) => {
    if (!active) return
    if (inputMode === 'mobile') {
      // Only block accidental selection inside the gameplay touch region.
      if (
        event.target instanceof Element &&
        event.target.closest('[data-web-shooter-play-zone]') !== null
      ) {
        event.preventDefault()
      }
      return
    }
    event.preventDefault()
  }

  const clampBodyToViewport = () => {
    const { w, h, railW } = getViewportMetrics()
    if (!body.visible || w < 120 || h < 120) return
    const cfg = getActivePhysicsConfig()
    const maxX = inputMode === 'mobile' ? w - railW - 14 : w - cfg.boundaryPadX
    body.x = Math.max(cfg.boundaryPadX, Math.min(Math.max(cfg.boundaryPadX + 10, maxX), body.x))
    body.y = Math.max(
      cfg.boundaryPadTop,
      Math.min(Math.max(cfg.boundaryPadTop + 10, h - cfg.boundaryPadBottom), body.y),
    )
    if (body.attached) {
      const maxAnchorX = inputMode === 'mobile' ? w - railW - 12 : w - 12
      body.anchorX = Math.max(12, Math.min(Math.max(24, maxAnchorX), body.anchorX))
      body.anchorY = Math.max(60, Math.min(h - 20, body.anchorY))
    }
  }

  const handleResize = () => {
    if (!active) return
    refreshAnchors()
    clampBodyToViewport()
  }

  const handleOrientationChange = () => {
    if (!active) return
    mobileTouchHandler.releaseActiveCapture()
    releaseActiveWeb()
    pointer.tracked = false
    targetAnchor = null
    refreshAnchors()
    clampBodyToViewport()
  }

  const handleVisibilityChange = () => {
    if (document.hidden && active) {
      mobileTouchHandler.releaseActiveCapture()
      releaseActiveWeb()
      pointer.tracked = false
    }
  }

  const handleContextMenu = () => {
    if (active && body.attached) {
      mobileTouchHandler.releaseActiveCapture()
      releaseActiveWeb()
    }
  }

  const handleScroll = () => {
    if (!active) return
    // Keep the currently attached anchor locked during scroll to prevent teleportation.
    if (!body.attached) {
      refreshAnchors()
    }
  }

  const handleWindowBlur = () => {
    mobileTouchHandler.releaseActiveCapture()
    releaseActiveWeb()
    pointer.tracked = false
  }

  const attachSharedListeners = () => {
    if (sharedListenersAttached) return
    sharedListenersAttached = true
    document.addEventListener('selectstart', handleSelectStart)
    window.addEventListener('resize', handleResize, { passive: true })
    window.addEventListener('orientationchange', handleOrientationChange)
    window.visualViewport?.addEventListener('resize', handleResize, {
      passive: true,
    })
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('blur', handleWindowBlur)
    window.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('visibilitychange', handleVisibilityChange)
  }

  const detachSharedListeners = () => {
    if (!sharedListenersAttached) return
    sharedListenersAttached = false
    document.removeEventListener('selectstart', handleSelectStart)
    window.removeEventListener('resize', handleResize)
    window.removeEventListener('orientationchange', handleOrientationChange)
    window.visualViewport?.removeEventListener('resize', handleResize)
    window.removeEventListener('scroll', handleScroll)
    window.removeEventListener('blur', handleWindowBlur)
    window.removeEventListener('contextmenu', handleContextMenu)
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }

  const attachDesktopListeners = () => {
    if (desktopListenersAttached) return
    desktopListenersAttached = true
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('pointerup', handlePointerUp, { passive: true })
    window.addEventListener('pointercancel', handlePointerCancel, { passive: true })
    window.addEventListener('dragstart', handleDragStart)
    document.addEventListener('mouseleave', handlePointerLeave)
  }

  const detachDesktopListeners = () => {
    if (!desktopListenersAttached) return
    desktopListenersAttached = false
    window.removeEventListener('pointermove', handlePointerMove)
    window.removeEventListener('pointerdown', handlePointerDown)
    window.removeEventListener('pointerup', handlePointerUp)
    window.removeEventListener('pointercancel', handlePointerCancel)
    window.removeEventListener('dragstart', handleDragStart)
    document.removeEventListener('mouseleave', handlePointerLeave)
    pointer.tracked = false
  }

  const detachAllGameListeners = () => {
    detachDesktopListeners()
    detachSharedListeners()
    mobileTouchHandler.detach()
    pointer.tracked = false
  }

  const resetBody = () => {
    body.attached = false
    body.visible = false
    body.vx = 0
    body.vy = 0
    body.ax = 0
    body.ay = 0
    body.smoothedAngle = 0
    body.tension = 0
    body.shootProgress = 0
    body.attachBlend = 0
    body.attachedAgeMs = 0
    body.releasingStrand = null
    body.trail.length = 0
    activePointerId = null
    activeAnchorKey = null
    targetAnchor = null
  }

  const openIntro = () => {
    if (active) return
    inputMode = resolveWebShooterInputMode()
    introOpen = true
    emitSnapshot()
  }

  const closeIntro = () => {
    if (!introOpen) return
    introOpen = false
    emitSnapshot()
  }

  const activate = () => {
    if (active) return
    const resolved = resolveWebShooterInputMode()
    inputMode = resolved

    if (resolved === 'unsupported') {
      introOpen = false
      showHud('INPUT NOT SUPPORTED')
      return
    }
    if (prefersReducedMotion()) {
      introOpen = false
      showHud('REDUCED MOTION ENABLED')
      return
    }

    introOpen = false
    active = true
    interactionState = 'aiming'
    resetBody()
    setWebsiteIsolation(true, resolved)
    refreshAnchors()
    attachSharedListeners()

    if (resolved === 'mobile') {
      if (mobilePlayZoneEl) {
        mobileTouchHandler.attach(mobilePlayZoneEl)
      }
    } else {
      attachDesktopListeners()
    }

    startLoop()
    showHud('WEB SHOOTER ARMED')
  }

  const deactivate = () => {
    if (!active) return
    const prevMode = inputMode
    active = false
    interactionState = 'idle'
    stopLoop()
    detachAllGameListeners()
    resetBody()
    setWebsiteIsolation(false, prevMode)
    showHud('WEB SHOOTER DISENGAGED')
    // Return keyboard focus cleanly to the visible navbar game trigger if present.
    const triggers = document.querySelectorAll<HTMLElement>('[title="Play AETHRIX"]')
    for (const trigger of triggers) {
      if (trigger.offsetParent !== null) {
        trigger.focus({ preventScroll: true })
        break
      }
    }
  }

  const toggle = () => {
    if (active) deactivate()
    else activate()
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      if (active) {
        event.preventDefault()
        deactivate()
        return
      }
      if (introOpen) {
        event.preventDefault()
        closeIntro()
        return
      }
    }

    if (isEditableTarget(event.target)) return

    if (isWebShooterToggleShortcut(event)) {
      event.preventDefault()
      toggle()
    }
  }

  const mount = () => {
    mountCount += 1
    if (mountCount === 1) {
      window.addEventListener('keydown', handleKeyDown)
    }

    return () => {
      mountCount = Math.max(0, mountCount - 1)
      if (mountCount === 0) {
        window.removeEventListener('keydown', handleKeyDown)
        stopLoop()
        detachAllGameListeners()
        clearHudTimer()
        resetBody()
        setWebsiteIsolation(false)
        active = false
        introOpen = false
        interactionState = 'idle'
        hudVisible = false
        frameListener = null
        mobilePlayZoneEl = null
      }
    }
  }

  const subscribe = (listener: (snapshot: WebShooterSnapshot) => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  return {
    getSnapshot,
    getPointer: () => pointer,
    getBody: () => body,
    setFrameListener: (listener) => {
      frameListener = listener
      if (listener && active) {
        pushFrame(performance.now() / 1000)
      }
    },
    setMobilePlayZone: (element) => {
      mobilePlayZoneEl = element
      if (active && inputMode === 'mobile') {
        if (element) {
          mobileTouchHandler.attach(element)
        } else {
          mobileTouchHandler.detach()
        }
      }
    },
    openIntro,
    closeIntro,
    activate,
    deactivate,
    toggle,
    subscribe,
    mount,
  }
}

export const webShooterController = createWebShooterController()
