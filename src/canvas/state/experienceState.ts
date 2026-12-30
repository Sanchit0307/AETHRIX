/**
 * Shared mutable state bridging GSAP/ScrollTrigger, cursor/touch input,
 * and React Three Fiber useFrame loops with zero per-frame React re-renders.
 */
export interface ExperienceState {
  /** 0 -> 1 fade-in for starfield and atmospheric haze on initial load */
  environmentReveal: number
  /** 0 -> 1 gate activating cursor/touch reactivity after entrance */
  interactionWeight: number
  /** Raw normalized pointer target [-1, 1] */
  pointerTargetX: number
  pointerTargetY: number
  /** Snappy damped pointer [-1, 1] read by camera, stars, and constellations */
  pointerX: number
  pointerY: number
  /** True while pointer is actively inside the viewport (or touching) */
  pointerActive: boolean
  /** 0 -> 1 continuous page scroll progress synced via ScrollTrigger */
  scrollProgress: number
  /** 0 -> 1 lateral drift progress during pinned horizontal Projects sequence */
  horizontalProgress: number
  /** Timestamp (ms) of last pointer/touch event for smooth idle return */
  lastInteractionMs: number
}

export const experienceState: ExperienceState = {
  environmentReveal: 0,
  interactionWeight: 0,
  pointerTargetX: 0,
  pointerTargetY: 0,
  pointerX: 0,
  pointerY: 0,
  pointerActive: false,
  scrollProgress: 0,
  horizontalProgress: 0,
  lastInteractionMs: 0,
}

export function resetExperienceStateForImmediateReveal(motionEnabled: boolean): void {
  experienceState.environmentReveal = 1
  experienceState.interactionWeight = motionEnabled ? 1 : 0
  experienceState.pointerTargetX = 0
  experienceState.pointerTargetY = 0
  experienceState.pointerX = 0
  experienceState.pointerY = 0
  experienceState.pointerActive = false
}

export function resetExperienceStateForEntrance(): void {
  experienceState.environmentReveal = 0
  experienceState.interactionWeight = 0
  experienceState.pointerTargetX = 0
  experienceState.pointerTargetY = 0
  experienceState.pointerX = 0
  experienceState.pointerY = 0
  experienceState.pointerActive = false
}

export function resetPointerTarget(): void {
  experienceState.pointerTargetX = 0
  experienceState.pointerTargetY = 0
  experienceState.pointerActive = false
}
