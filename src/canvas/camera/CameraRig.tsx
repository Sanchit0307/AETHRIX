import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { MathUtils, Vector3 } from 'three'
import { experienceState, resetPointerTarget } from '@/canvas/state/experienceState'
import { useMediaQuery } from '@/hooks/useMediaQuery'

interface CameraRigProps {
  reducedMotion: boolean
}

const MAX_CAM_X = 1.05
const MAX_CAM_Y = 0.65
const RETURN_IDLE_MS = 3200

/**
 * Snappy, smooth camera rig combining:
 * - Immediate yet silky pointer parallax (higher damping responsiveness).
 * - Smooth return toward center when cursor leaves the viewport or goes idle.
 * - Subtle scroll-linked depth travel through the cosmic starfield.
 * - Passive touch tilt alternative on mobile devices.
 */
export function CameraRig({ reducedMotion }: CameraRigProps) {
  const isCoarsePointer = useMediaQuery('(pointer: coarse)')
  const lookTarget = useRef(new Vector3(0, 0, -14))
  const touchOriginRef = useRef<{ x: number; y: number } | null>(null)
  const driftElapsedRef = useRef(0)

  useEffect(() => {
    if (reducedMotion) {
      resetPointerTarget()
      return
    }

    if (isCoarsePointer) {
      const handleTouchStart = (event: TouchEvent) => {
        if (event.touches.length !== 1) return
        touchOriginRef.current = {
          x: event.touches[0].clientX,
          y: event.touches[0].clientY,
        }
        experienceState.pointerActive = true
      }

      const handleTouchMove = (event: TouchEvent) => {
        if (!touchOriginRef.current || event.touches.length !== 1) return
        const dx = (event.touches[0].clientX - touchOriginRef.current.x) / 110
        const dy = (event.touches[0].clientY - touchOriginRef.current.y) / 110
        experienceState.pointerTargetX = MathUtils.clamp(dx, -0.85, 0.85)
        experienceState.pointerTargetY = MathUtils.clamp(dy, -0.65, 0.65)
        experienceState.pointerActive = true
        experienceState.lastInteractionMs = performance.now()
      }

      const handleTouchEnd = () => {
        touchOriginRef.current = null
        resetPointerTarget()
      }

      window.addEventListener('touchstart', handleTouchStart, { passive: true })
      window.addEventListener('touchmove', handleTouchMove, { passive: true })
      window.addEventListener('touchend', handleTouchEnd, { passive: true })
      window.addEventListener('touchcancel', handleTouchEnd, { passive: true })

      return () => {
        window.removeEventListener('touchstart', handleTouchStart)
        window.removeEventListener('touchmove', handleTouchMove)
        window.removeEventListener('touchend', handleTouchEnd)
        window.removeEventListener('touchcancel', handleTouchEnd)
      }
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const width = Math.max(window.innerWidth, 1)
      const height = Math.max(window.innerHeight, 1)
      experienceState.pointerTargetX = MathUtils.clamp((event.clientX / width) * 2 - 1, -1, 1)
      experienceState.pointerTargetY = MathUtils.clamp((event.clientY / height) * 2 - 1, -1, 1)
      experienceState.pointerActive = true
      experienceState.lastInteractionMs = performance.now()
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.addEventListener('mouseleave', resetPointerTarget)
    window.addEventListener('blur', resetPointerTarget)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('mouseleave', resetPointerTarget)
      window.removeEventListener('blur', resetPointerTarget)
    }
  }, [isCoarsePointer, reducedMotion])

  useFrame((state, delta) => {
    const safeDelta = Math.min(delta, 0.05)
    const weight = reducedMotion ? 0 : experienceState.interactionWeight

    if (
      !reducedMotion &&
      !touchOriginRef.current &&
      experienceState.pointerActive &&
      experienceState.lastInteractionMs > 0 &&
      performance.now() - experienceState.lastInteractionMs > RETURN_IDLE_MS
    ) {
      resetPointerTarget()
    }

    let goalX = experienceState.pointerTargetX
    let goalY = experienceState.pointerTargetY

    // Gentle ambient sway for touch users when idle.
    if (!reducedMotion && isCoarsePointer && !touchOriginRef.current) {
      driftElapsedRef.current += safeDelta
      goalX = Math.sin(driftElapsedRef.current * 0.34) * 0.28
      goalY = Math.cos(driftElapsedRef.current * 0.22) * 0.14
    }

    // Noticeably snappier tracking while preserving silky deceleration on return.
    const pointerLambda = experienceState.pointerActive ? 7.4 : 4.8
    experienceState.pointerX = MathUtils.damp(
      experienceState.pointerX,
      goalX * weight,
      pointerLambda,
      safeDelta,
    )
    experienceState.pointerY = MathUtils.damp(
      experienceState.pointerY,
      goalY * weight,
      pointerLambda,
      safeDelta,
    )

    const s = experienceState.scrollProgress
    const h = experienceState.horizontalProgress

    const targetCamX =
      MathUtils.clamp(experienceState.pointerX * MAX_CAM_X, -MAX_CAM_X, MAX_CAM_X) +
      h * 1.4
    const targetCamY =
      MathUtils.clamp(-experienceState.pointerY * MAX_CAM_Y, -MAX_CAM_Y, MAX_CAM_Y) -
      s * 0.85
    const targetCamZ = 2.6 - Math.sin(s * Math.PI) * 2.2

    const activeCamera = state.camera
    const camLambda = reducedMotion ? 16 : 5.8

    activeCamera.position.x = MathUtils.damp(
      activeCamera.position.x,
      targetCamX,
      camLambda,
      safeDelta,
    )
    activeCamera.position.y = MathUtils.damp(
      activeCamera.position.y,
      targetCamY,
      camLambda,
      safeDelta,
    )
    activeCamera.position.z = MathUtils.damp(
      activeCamera.position.z,
      targetCamZ,
      4.0,
      safeDelta,
    )

    lookTarget.current.x = MathUtils.damp(
      lookTarget.current.x,
      experienceState.pointerX * 0.8 + h * 1.1,
      camLambda,
      safeDelta,
    )
    lookTarget.current.y = MathUtils.damp(
      lookTarget.current.y,
      -experienceState.pointerY * 0.5 - s * 0.55,
      camLambda,
      safeDelta,
    )
    lookTarget.current.z = -16
    activeCamera.lookAt(lookTarget.current)
  })

  return null
}
