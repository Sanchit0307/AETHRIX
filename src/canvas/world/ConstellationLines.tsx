import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  LineBasicMaterial,
  LineSegments,
} from 'three'
import { PALETTE } from '@/canvas/materials/palette'
import { experienceState } from '@/canvas/state/experienceState'

interface ConstellationLinesProps {
  reducedMotion: boolean
  isCompact: boolean
}

const ANCHOR_COUNT = 96
const MAX_SEGMENTS = 48
const CURSOR_RADIUS = 3.8
const LINK_RADIUS = 3.2

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (1664525 * state + 1013904223) >>> 0
    return state / 4294967296
  }
}

/**
 * Restrained pointer-reactive constellation web rendered with a single
 * pre-allocated LineSegments buffer (zero allocations per frame).
 */
export function ConstellationLines({
  reducedMotion,
  isCompact,
}: ConstellationLinesProps) {
  const lineRef = useRef<LineSegments>(null)
  const opacityRef = useRef(0)

  const { geometry, material, anchors, positionsArray } = useMemo(() => {
    const rand = createSeededRandom(5519)
    const pts = new Float32Array(ANCHOR_COUNT * 3)
    for (let i = 0; i < ANCHOR_COUNT; i += 1) {
      pts[i * 3] = (rand() - 0.5) * 24
      pts[i * 3 + 1] = (rand() - 0.5) * 14
      pts[i * 3 + 2] = -5.5 - rand() * 7.5
    }

    const segPositions = new Float32Array(MAX_SEGMENTS * 2 * 3)
    const geo = new BufferGeometry()
    const attr = new BufferAttribute(segPositions, 3)
    geo.setAttribute('position', attr)
    geo.setDrawRange(0, 0)

    const mat = new LineBasicMaterial({
      color: new Color(PALETTE.starlight),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: AdditiveBlending,
    })

    return {
      geometry: geo,
      material: mat,
      anchors: pts,
      positionsArray: segPositions,
    }
  }, [])

  const runtimeRef = useRef<{
    geometry: BufferGeometry
    material: LineBasicMaterial
    anchors: Float32Array
    positionsArray: Float32Array
  } | null>(null)

  useEffect(() => {
    runtimeRef.current = { geometry, material, anchors, positionsArray }
    return () => {
      runtimeRef.current = null
      geometry.dispose()
      material.dispose()
    }
  }, [anchors, geometry, material, positionsArray])

  const nearIndicesRef = useRef<number[]>([])

  useFrame((state, delta) => {
    const lineObj = lineRef.current
    const runtime = runtimeRef.current
    if (!lineObj || !runtime) return

    const enabled =
      !reducedMotion &&
      !isCompact &&
      experienceState.pointerActive &&
      experienceState.interactionWeight > 0.1

    const safeDelta = Math.min(delta, 0.05)
    const goalOpacity = enabled ? 0.24 * experienceState.environmentReveal : 0
    opacityRef.current += (goalOpacity - opacityRef.current) * Math.min(1, safeDelta * 5.0)
    runtime.material.opacity = opacityRef.current

    if (opacityRef.current < 0.008) {
      runtime.geometry.setDrawRange(0, 0)
      return
    }

    const aspect = state.size.width / Math.max(state.size.height, 1)
    const cursorX = experienceState.pointerX * 7.6 * aspect
    const cursorY = -experienceState.pointerY * 7.6
    const cursorRSq = CURSOR_RADIUS * CURSOR_RADIUS
    const linkRSq = LINK_RADIUS * LINK_RADIUS

    const near = nearIndicesRef.current
    near.length = 0

    for (let i = 0; i < ANCHOR_COUNT; i += 1) {
      const ax = runtime.anchors[i * 3] - experienceState.pointerX * 1.1
      const ay = runtime.anchors[i * 3 + 1] + experienceState.pointerY * 0.8
      const dx = ax - cursorX
      const dy = ay - cursorY
      if (dx * dx + dy * dy < cursorRSq) {
        near.push(i)
        if (near.length >= 16) break
      }
    }

    let segCount = 0
    for (let i = 0; i < near.length && segCount < MAX_SEGMENTS; i += 1) {
      const idxA = near[i]
      const ax = runtime.anchors[idxA * 3] - experienceState.pointerX * 1.1
      const ay = runtime.anchors[idxA * 3 + 1] + experienceState.pointerY * 0.8
      const az = runtime.anchors[idxA * 3 + 2]

      for (let j = i + 1; j < near.length && segCount < MAX_SEGMENTS; j += 1) {
        const idxB = near[j]
        const bx = runtime.anchors[idxB * 3] - experienceState.pointerX * 1.1
        const by = runtime.anchors[idxB * 3 + 1] + experienceState.pointerY * 0.8
        const bz = runtime.anchors[idxB * 3 + 2]
        const dx = ax - bx
        const dy = ay - by
        if (dx * dx + dy * dy < linkRSq) {
          const offset = segCount * 6
          runtime.positionsArray[offset] = ax
          runtime.positionsArray[offset + 1] = ay
          runtime.positionsArray[offset + 2] = az
          runtime.positionsArray[offset + 3] = bx
          runtime.positionsArray[offset + 4] = by
          runtime.positionsArray[offset + 5] = bz
          segCount += 1
        }
      }
    }

    const posAttr = runtime.geometry.getAttribute('position') as BufferAttribute
    posAttr.needsUpdate = true
    runtime.geometry.setDrawRange(0, segCount * 2)
  })

  if (isCompact) return null

  return (
    <lineSegments
      ref={lineRef}
      geometry={geometry}
      material={material}
      frustumCulled={false}
    />
  )
}
