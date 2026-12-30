import { Canvas } from '@react-three/fiber'
import { useEffect, useMemo, useState } from 'react'
import { ACESFilmicToneMapping } from 'three'
import { CameraRig } from '@/canvas/camera/CameraRig'
import { PALETTE } from '@/canvas/materials/palette'
import { CosmicScene } from '@/canvas/scenes/CosmicScene'
import { CanvasErrorBoundary } from '@/components/ui/CanvasErrorBoundary'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useReducedMotion } from '@/hooks/useReducedMotion'

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGL2RenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

function CosmicFallback() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 bg-void"
      style={{
        background:
          'radial-gradient(ellipse 75% 65% at 50% 42%, #0A1120 0%, #04060B 72%)',
      }}
    />
  )
}

export function ExperienceCanvas() {
  const reducedMotion = useReducedMotion()
  const isCompact = useMediaQuery('(max-width: 767px)')
  const webglSupported = useMemo(() => detectWebGLSupport(), [])
  const [contextLost, setContextLost] = useState(false)
  const [canvasElement, setCanvasElement] = useState<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (!canvasElement) return

    const handleContextLost = (event: Event) => {
      event.preventDefault()
      setContextLost(true)
    }

    const handleContextRestored = () => {
      setContextLost(false)
    }

    canvasElement.addEventListener('webglcontextlost', handleContextLost)
    canvasElement.addEventListener('webglcontextrestored', handleContextRestored)

    return () => {
      canvasElement.removeEventListener('webglcontextlost', handleContextLost)
      canvasElement.removeEventListener('webglcontextrestored', handleContextRestored)
    }
  }, [canvasElement])

  if (!webglSupported) {
    return <CosmicFallback />
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 bg-void"
    >
      <CanvasErrorBoundary>
        {/* Keep Canvas mounted so webglcontextrestored recovers reliably. */}
        <Canvas
          dpr={isCompact ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0, 2.6], fov: 56, near: 0.1, far: 120 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
            toneMapping: ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
          }}
          onCreated={({ gl }) => {
            setCanvasElement(gl.domElement)
          }}
        >
          <color attach="background" args={[PALETTE.void]} />
          <CameraRig reducedMotion={reducedMotion} />
          <CosmicScene reducedMotion={reducedMotion} isCompact={isCompact} />
        </Canvas>
      </CanvasErrorBoundary>

      {contextLost && <CosmicFallback />}
    </div>
  )
}
