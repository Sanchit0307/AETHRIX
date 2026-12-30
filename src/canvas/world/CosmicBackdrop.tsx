import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Color, PlaneGeometry, ShaderMaterial } from 'three'
import { PALETTE } from '@/canvas/materials/palette'
import { experienceState } from '@/canvas/state/experienceState'

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.999, 1.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uVoidColor;
  uniform vec3 uMidnightColor;
  uniform vec3 uGlowColor;
  uniform vec2 uPointer;
  uniform float uScroll;
  uniform float uReveal;
  varying vec2 vUv;

  void main() {
    vec2 centerA = vec2(0.52 + uPointer.x * 0.08, 0.56 - uPointer.y * 0.06 - uScroll * 0.16);
    float dA = length((vUv - centerA) * vec2(1.25, 0.95));
    float horizon = smoothstep(1.05, 0.05, dA);

    vec2 centerB = vec2(0.24 - uPointer.x * 0.04, 0.25 + uScroll * 0.12);
    float dB = length((vUv - centerB) * vec2(1.1, 1.0));
    float upperMist = smoothstep(0.92, 0.0, dB);

    vec3 color = mix(uVoidColor, uMidnightColor, horizon * 0.92 * uReveal);
    color += uGlowColor * (horizon * 0.045 + upperMist * 0.032) * uReveal;

    // Gentle cursor-centered atmospheric light veil
    vec2 pUv = uPointer * 0.5 + 0.5;
    pUv.y = 1.0 - pUv.y;
    float pDist = length((vUv - pUv) * vec2(1.15, 0.9));
    float pGlow = smoothstep(0.55, 0.0, pDist);
    color += uGlowColor * pGlow * 0.035 * uReveal;

    gl_FragColor = vec4(color, 1.0);
  }
`

/**
 * Full-screen deep black and midnight-navy atmospheric backdrop shader.
 * Renders cleanly in clip space with zero geometry distortion or noise banding.
 */
export function CosmicBackdrop() {
  const matRef = useRef<ShaderMaterial | null>(null)

  const { geometry, material } = useMemo(() => {
    const geo = new PlaneGeometry(2, 2)
    const mat = new ShaderMaterial({
      uniforms: {
        uVoidColor: { value: new Color(PALETTE.void) },
        uMidnightColor: { value: new Color(PALETTE.midnight) },
        uGlowColor: { value: new Color(PALETTE.starlightCool) },
        uPointer: { value: { x: 0, y: 0 } },
        uScroll: { value: 0 },
        uReveal: { value: 0 },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      depthWrite: false,
      depthTest: false,
    })
    return { geometry: geo, material: mat }
  }, [])

  useEffect(() => {
    matRef.current = material
    return () => {
      matRef.current = null
      geometry.dispose()
      material.dispose()
    }
  }, [geometry, material])

  useFrame(() => {
    const mat = matRef.current
    if (!mat) return
    mat.uniforms.uPointer.value.x = experienceState.pointerX
    mat.uniforms.uPointer.value.y = -experienceState.pointerY
    mat.uniforms.uScroll.value = experienceState.scrollProgress
    mat.uniforms.uReveal.value = experienceState.environmentReveal
  })

  return <mesh geometry={geometry} material={material} renderOrder={-10} frustumCulled={false} />
}
