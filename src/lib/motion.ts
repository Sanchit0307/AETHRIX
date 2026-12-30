/**
 * Shared editorial motion presets for consistent, calm GSAP reveals.
 * Soft blur-to-sharp transitions are applied only on desktop viewports
 * and automatically cleared on completion to keep text crisp and mobile fast.
 */
export const MOTION = {
  ease: 'power3.out',
  easeDisplay: 'power4.out',
  durationFast: 0.62,
  durationBase: 0.78,
  durationSlow: 0.92,
} as const

export function getRevealFromVars(options: {
  y?: number
  isCompact: boolean
  withBlur?: boolean
}): gsap.TweenVars {
  const { y = 20, isCompact, withBlur = true } = options
  const base: gsap.TweenVars = {
    y: isCompact ? Math.min(y, 14) : y,
    opacity: 0,
  }
  if (withBlur && !isCompact) {
    base.filter = 'blur(4px)'
  }
  return base
}

export function getRevealToVars(options: {
  trigger: gsap.DOMTarget
  start?: string
  duration?: number
  stagger?: number
  isCompact: boolean
  withBlur?: boolean
}): gsap.TweenVars {
  const {
    trigger,
    start = 'top 84%',
    duration = MOTION.durationBase,
    stagger,
    isCompact,
    withBlur = true,
  } = options

  const vars: gsap.TweenVars = {
    y: 0,
    opacity: 1,
    duration: isCompact ? Math.min(duration, 0.62) : duration,
    ease: MOTION.ease,
    scrollTrigger: {
      trigger,
      start,
      once: true,
    },
  }

  if (stagger !== undefined) {
    vars.stagger = isCompact ? Math.min(stagger, 0.05) : stagger
  }

  if (withBlur && !isCompact) {
    vars.filter = 'blur(0px)'
    vars.clearProps = 'filter'
  }

  return vars
}
