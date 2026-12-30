import {
  type AnchorPoint,
  collectCandidateAnchors,
  findNearestAnchor,
} from '@/features/webShooter/anchors'
import {
  attachBodyToAnchor,
  createSwingBody,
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
  if (typeof window === 'undefined') return false
  return window.matchMedia('(pointer: coarse)').matches
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function setWebsiteIsolation(locked: boolean): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const mainEl = document.getElementById('main-content')
  const headerEl = document.querySelector<HTMLElement>('[data-hero-nav]')

  if (locked) {
    root.setAttribute('data-game-mode', 'active')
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
 * Shared across the Alt+Shift+W shortcut, navbar gamepad trigger, intro panel,
 * and imperative SVG overlay — zero duplicate controllers or listeners.
 */
function createWebShooterController(): WebShooterController {
  let active = false
  let introOpen = false
  let interactionState: WebShooterInteractionState = 'idle'
  let hudMessage: WebShooterHudMessage = null
  let hudVisible = false
  let hudTimerId: number | null = null
  let listenersAttached = false
  let mountCount = 0
  let rafId = 0
  let lastFrameTime = 0
  let activePointerId: number | null = null
  let activeAnchorKey: string | null = null
  let cachedAnchors: AnchorPoint[] = []
  let targetAnchor: AnchorPoint | null = null
  let frameListener: ((frame: WebShooterFrameState) => void) | null = null

  const pointer: WebShooterPointer = { x: 0, y: 0, tracked: false }
  const body = createSwingBody()
  const listeners = new Set<(snapshot: WebShooterSnapshot) => void>()

  const getSnapshot = (): WebShooterSnapshot => ({
    active,
    introOpen,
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
    cachedAnchors = collectCandidateAnchors(window.innerWidth, window.innerHeight)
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
      stepSwingPhysics(
        body,
        dt,
        pointer.tracked ? pointer.x : body.x,
        pointer.tracked ? pointer.y : body.y,
        window.innerWidth,
        window.innerHeight,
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
    pointer.x = event.clientX
    pointer.y = event.clientY
    pointer.tracked = true

    refreshAnchors()
    const chosen = findNearestAnchor(pointer.x, pointer.y, cachedAnchors)
    if (!chosen) return

    activePointerId = event.pointerId
    activeAnchorKey = chosen.key
    targetAnchor = chosen

    const preserveMomentum = body.visible && Math.hypot(body.vx, body.vy) > 25
    attachBodyToAnchor(
      body,
      pointer.x,
      pointer.y,
      chosen.x,
      chosen.y,
      window.innerWidth,
      window.innerHeight,
      preserveMomentum,
    )

    setState('swinging')
    pushFrame(performance.now() / 1000)
  }

  const releaseActiveWeb = (pointerId?: number) => {
    if (pointerId !== undefined && activePointerId !== pointerId) return
    if (!body.attached) return

    const pose = computeStickmanPose(body, performance.now() / 1000)
    releaseBody(body, pose.handX, pose.handY)
    activePointerId = null
    activeAnchorKey = null
    setState('airborne')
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
    if (active) event.preventDefault()
  }

  const handleResize = () => {
    if (!active) return
    const w = window.innerWidth
    const h = window.innerHeight
    refreshAnchors()
    if (body.visible && w >= 120 && h >= 120) {
      body.x = Math.max(28, Math.min(w - 28, body.x))
      body.y = Math.max(76, Math.min(h - 34, body.y))
      if (body.attached) {
        body.anchorX = Math.max(12, Math.min(w - 12, body.anchorX))
        body.anchorY = Math.max(60, Math.min(h - 20, body.anchorY))
      }
    }
  }

  const handleVisibilityChange = () => {
    if (document.hidden && active) {
      releaseActiveWeb()
      pointer.tracked = false
    }
  }

  const handleContextMenu = () => {
    if (active && body.attached) {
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
    releaseActiveWeb()
    pointer.tracked = false
  }

  const attachListeners = () => {
    if (listenersAttached) return
    listenersAttached = true
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('pointerup', handlePointerUp, { passive: true })
    window.addEventListener('pointercancel', handlePointerCancel, { passive: true })
    window.addEventListener('dragstart', handleDragStart)
    document.addEventListener('selectstart', handleSelectStart)
    window.addEventListener('resize', handleResize, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('blur', handleWindowBlur)
    window.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    document.addEventListener('mouseleave', handlePointerLeave)
  }

  const detachListeners = () => {
    if (!listenersAttached) return
    listenersAttached = false
    window.removeEventListener('pointermove', handlePointerMove)
    window.removeEventListener('pointerdown', handlePointerDown)
    window.removeEventListener('pointerup', handlePointerUp)
    window.removeEventListener('pointercancel', handlePointerCancel)
    window.removeEventListener('dragstart', handleDragStart)
    document.removeEventListener('selectstart', handleSelectStart)
    window.removeEventListener('resize', handleResize)
    window.removeEventListener('scroll', handleScroll)
    window.removeEventListener('blur', handleWindowBlur)
    window.removeEventListener('contextmenu', handleContextMenu)
    document.removeEventListener('visibilitychange', handleVisibilityChange)
    document.removeEventListener('mouseleave', handlePointerLeave)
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
    if (isTouchPrimaryDevice()) {
      introOpen = false
      showHud('DESKTOP POINTER REQUIRED')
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
    setWebsiteIsolation(true)
    refreshAnchors()
    attachListeners()
    startLoop()
    showHud('WEB SHOOTER ARMED')
  }

  const deactivate = () => {
    if (!active) return
    active = false
    interactionState = 'idle'
    stopLoop()
    detachListeners()
    resetBody()
    setWebsiteIsolation(false)
    showHud('WEB SHOOTER DISENGAGED')
    // Return keyboard focus cleanly to the navbar game trigger if present.
    const trigger = document.querySelector<HTMLElement>('[title="Play AETHRIX"]')
    trigger?.focus({ preventScroll: true })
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
        detachListeners()
        clearHudTimer()
        resetBody()
        setWebsiteIsolation(false)
        active = false
        introOpen = false
        interactionState = 'idle'
        hudVisible = false
        frameListener = null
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
