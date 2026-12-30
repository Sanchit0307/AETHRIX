import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  ShaderMaterial,
  Vector2,
} from 'three'
import { PALETTE } from '@/canvas/materials/palette'
import { experienceState } from '@/canvas/state/experienceState'

interface CosmicStarfieldProps {
  reducedMotion: boolean
  isCompact: boolean
}

interface StarLayerConfig {
  count: number
  spreadX: number
  spreadY: number
  zMin: number
  zMax: number
  sizeMin: number
  sizeMax: number
  parallax: number
  displaceStrength: number
  displaceRadius: number
  opacity: number
  seed: number
}

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (1664525 * state + 1013904223) >>> 0
    return state / 4294967296
  }
}

const VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aBrightness;
  attribute float aPhase;
  attribute float aTwinkleSpeed;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uScroll;
  uniform float uHorizontal;
  uniform float uParallax;
  uniform float uDisplaceStrength;
  uniform float uDisplaceRadius;
  uniform float uOpacity;
  uniform vec2 uPointer;
  uniform vec2 uPointerWorld;
  uniform float uPointerActive;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;

    // Gentle scroll-linked forward/lateral drift preserving seamless depth loop.
    pos.y += uScroll * (2.6 + uParallax * 2.2);
    pos.x -= uHorizontal * (1.8 + uParallax * 1.6);

    // Subtle slow ambient drift.
    pos.x += sin(uTime * 0.08 + aPhase) * 0.06 * uParallax;
    pos.y += cos(uTime * 0.06 + aPhase * 1.3) * 0.05 * uParallax;

    // Responsive layer parallax driven by smoothed cursor position.
    pos.x -= uPointer.x * uParallax;
    pos.y += uPointer.y * (uParallax * 0.72);

    // Direct local displacement around the active pointer for tactile depth.
    vec2 toStar = pos.xy - uPointerWorld;
    float distSq = dot(toStar, toStar);
    float rSq = uDisplaceRadius * uDisplaceRadius;
    if (uPointerActive > 0.001 && distSq < rSq) {
      float dist = sqrt(max(distSq, 0.0001));
      float falloff = 1.0 - dist / uDisplaceRadius;
      float push = falloff * falloff * uDisplaceStrength * uPointerActive;
      pos.xy += (toStar / dist) * push;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float depth = max(-mvPosition.z, 1.2);

    float twinkle = 0.78 + 0.22 * sin(uTime * aTwinkleSpeed + aPhase * 3.1);
    float pointSize = aSize * uPixelRatio * (34.0 / depth);
    gl_PointSize = clamp(pointSize, 0.9, 14.0);
    gl_Position = projectionMatrix * mvPosition;

    float nearFade = smoothstep(1.2, 3.2, depth);
    float farFade = 1.0 - smoothstep(48.0, 74.0, depth);

    vColor = aColor;
    vAlpha = aBrightness * twinkle * nearFade * farFade * uOpacity * uReveal;
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    // Crisp bright star nucleus + delicate soft blue-white halo.
    float core = smoothstep(0.22, 0.0, d);
    float halo = pow(max(0.0, 1.0 - d * 2.0), 2.4) * 0.55;
    float intensity = clamp(core + halo, 0.0, 1.0);
    gl_FragColor = vec4(vColor, intensity * vAlpha);
  }
`

function buildStarLayer(config: StarLayerConfig, maxDpr: number) {
  const rand = createSeededRandom(config.seed)
  const positions = new Float32Array(config.count * 3)
  const sizes = new Float32Array(config.count)
  const brightness = new Float32Array(config.count)
  const phases = new Float32Array(config.count)
  const speeds = new Float32Array(config.count)
  const colors = new Float32Array(config.count * 3)

  const white = new Color(PALETTE.frostWhite)
  const blueWhite = new Color(PALETTE.starlight)
  const coolBlue = new Color(PALETTE.starlightCool)
  const warmWhite = new Color(PALETTE.starlightWarm)
  const temp = new Color()

  for (let i = 0; i < config.count; i += 1) {
    positions[i * 3] = (rand() - 0.5) * config.spreadX
    positions[i * 3 + 1] = (rand() - 0.5) * config.spreadY - 1.5
    positions[i * 3 + 2] =
      config.zMin + rand() * (config.zMax - config.zMin)

    // Power-law-like size distribution so tiny pinpoints dominate naturally.
    const sizeCurve = Math.pow(rand(), 2.2)
    sizes[i] = config.sizeMin + sizeCurve * (config.sizeMax - config.sizeMin)
    brightness[i] = 0.35 + Math.pow(rand(), 0.7) * 0.65
    phases[i] = rand() * Math.PI * 2
    speeds[i] = 0.45 + rand() * 1.15

    const tintPick = rand()
    if (tintPick < 0.48) temp.copy(white)
    else if (tintPick < 0.74) temp.copy(blueWhite)
    else if (tintPick < 0.9) temp.copy(coolBlue)
    else temp.copy(warmWhite)

    colors[i * 3] = temp.r
    colors[i * 3 + 1] = temp.g
    colors[i * 3 + 2] = temp.b
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('aSize', new BufferAttribute(sizes, 1))
  geometry.setAttribute('aBrightness', new BufferAttribute(brightness, 1))
  geometry.setAttribute('aPhase', new BufferAttribute(phases, 1))
  geometry.setAttribute('aTwinkleSpeed', new BufferAttribute(speeds, 1))
  geometry.setAttribute('aColor', new BufferAttribute(colors, 3))

  const pixelRatio = Math.min(
    typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
    maxDpr,
  )

  const material = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uReveal: { value: 0 },
      uScroll: { value: 0 },
      uHorizontal: { value: 0 },
      uParallax: { value: config.parallax },
      uDisplaceStrength: { value: config.displaceStrength },
      uDisplaceRadius: { value: config.displaceRadius },
      uOpacity: { value: config.opacity },
      uPointer: { value: new Vector2(0, 0) },
      uPointerWorld: { value: new Vector2(0, 0) },
      uPointerActive: { value: 0 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  })

  return { geometry, material }
}

/**
 * Three-layer GPU-optimized cosmic starfield (~3,680 stars desktop / ~1,840 mobile).
 * Stronger parallax and subtle cursor displacement on closer layers; zero React re-renders.
 */
export function CosmicStarfield({ reducedMotion, isCompact }: CosmicStarfieldProps) {
  const elapsedRef = useRef(0)
  const pointerWorldRef = useRef(new Vector2(0, 0))
  const pointerStrengthRef = useRef(0)

  const layers = useMemo(() => {
    const maxDpr = isCompact ? 1.5 : 2
    const far = buildStarLayer(
      {
        count: isCompact ? 1100 : 2200,
        spreadX: 88,
        spreadY: 64,
        zMin: -66,
        zMax: -26,
        sizeMin: 0.9,
        sizeMax: 2.3,
        parallax: 0.55,
        displaceStrength: 0.35,
        displaceRadius: 6.5,
        opacity: 0.72,
        seed: 1337,
      },
      maxDpr,
    )
    const mid = buildStarLayer(
      {
        count: isCompact ? 550 : 1100,
        spreadX: 52,
        spreadY: 42,
        zMin: -26,
        zMax: -10,
        sizeMin: 1.0,
        sizeMax: 2.8,
        parallax: 1.45,
        displaceStrength: 0.78,
        displaceRadius: 4.6,
        opacity: 0.88,
        seed: 4242,
      },
      maxDpr,
    )
    const near = buildStarLayer(
      {
        count: isCompact ? 190 : 380,
        spreadX: 28,
        spreadY: 22,
        zMin: -10,
        zMax: -2.2,
        sizeMin: 0.85,
        sizeMax: 2.2,
        parallax: 2.65,
        displaceStrength: 1.15,
        displaceRadius: 3.6,
        opacity: 0.98,
        seed: 8807,
      },
      maxDpr,
    )

    return [far, mid, near]
  }, [isCompact])

  const materialsRef = useRef<ShaderMaterial[]>([])

  useEffect(() => {
    materialsRef.current = layers.map((layer) => layer.material)
    return () => {
      materialsRef.current = []
      layers.forEach((layer) => {
        layer.geometry.dispose()
        layer.material.dispose()
      })
    }
  }, [layers])

  useFrame((state, delta) => {
    const mats = materialsRef.current
    if (mats.length === 0) return

    const safeDelta = Math.min(delta, 0.05)
    if (!reducedMotion) {
      elapsedRef.current += safeDelta
    }

    const activeGoal =
      !reducedMotion && experienceState.pointerActive
        ? experienceState.interactionWeight
        : 0
    pointerStrengthRef.current +=
      (activeGoal - pointerStrengthRef.current) * Math.min(1, safeDelta * 5.2)

    // Map damped normalized pointer into world-space midplane coordinates.
    const aspect = state.size.width / Math.max(state.size.height, 1)
    const halfH = 7.4
    const halfW = halfH * aspect
    pointerWorldRef.current.set(
      experienceState.pointerX * halfW,
      -experienceState.pointerY * halfH,
    )

    for (let i = 0; i < mats.length; i += 1) {
      const { uniforms } = mats[i]
      uniforms.uTime.value = elapsedRef.current
      uniforms.uReveal.value = experienceState.environmentReveal
      uniforms.uScroll.value = experienceState.scrollProgress
      uniforms.uHorizontal.value = experienceState.horizontalProgress
      uniforms.uPointer.value.set(
        experienceState.pointerX,
        experienceState.pointerY,
      )
      uniforms.uPointerWorld.value.copy(pointerWorldRef.current)
      uniforms.uPointerActive.value = pointerStrengthRef.current
    }
  })

  return (
    <group>
      {layers.map((layer, idx) => (
        <points
          key={idx}
          geometry={layer.geometry}
          material={layer.material}
          frustumCulled={false}
        />
      ))}
    </group>
  )
}
