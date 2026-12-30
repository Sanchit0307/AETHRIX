import type { AnchorPoint } from '@/features/webShooter/anchors'
import type { WebShooterInputMode } from '@/features/webShooter/inputMode'
import type { SwingPhysicsBody } from '@/features/webShooter/physics'

export type WebShooterStatus = 'inactive' | 'armed'

export type WebShooterInteractionState =
  | 'idle'
  | 'aiming'
  | 'swinging'
  | 'airborne'

export type WebShooterHudMessage =
  | 'WEB SHOOTER ARMED'
  | 'WEB SHOOTER DISENGAGED'
  | 'DESKTOP POINTER REQUIRED'
  | 'INPUT NOT SUPPORTED'
  | 'REDUCED MOTION ENABLED'
  | null

export interface WebShooterPointer {
  x: number
  y: number
  tracked: boolean
}

/** High-level discrete snapshot exposed to React (never updated per frame). */
export interface WebShooterSnapshot {
  active: boolean
  introOpen: boolean
  inputMode: WebShooterInputMode
  status: WebShooterStatus
  interactionState: WebShooterInteractionState
  hudMessage: WebShooterHudMessage
  hudVisible: boolean
}

/** Live frame payload pushed directly to the imperative SVG renderer via rAF. */
export interface WebShooterFrameState {
  body: SwingPhysicsBody
  anchors: readonly AnchorPoint[]
  targetAnchor: AnchorPoint | null
  activeAnchorKey: string | null
  pointer: Readonly<WebShooterPointer>
  inputMode: WebShooterInputMode
  timeSec: number
}

export interface WebShooterController {
  getSnapshot: () => WebShooterSnapshot
  getPointer: () => Readonly<WebShooterPointer>
  getBody: () => Readonly<SwingPhysicsBody>
  setFrameListener: (listener: ((frame: WebShooterFrameState) => void) | null) => void
  setMobilePlayZone: (element: HTMLElement | null) => void
  openIntro: () => void
  closeIntro: () => void
  activate: () => void
  deactivate: () => void
  toggle: () => void
  subscribe: (listener: (snapshot: WebShooterSnapshot) => void) => () => void
  mount: () => () => void
}
