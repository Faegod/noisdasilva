import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  Mesh,
  ShaderMaterial,
  Vector3,
} from 'three'
import type { Planet as PlanetData } from '../content'
import { useStore } from '../lib/store'
import { registry } from '../lib/registry'
import { LIGHT_POS, U, damp, orbit, orbitPosition } from './shared'
import {
  atmosphereFragment,
  atmosphereVertex,
  planetFragment,
  planetVertex,
  ringFragment,
  ringVertex,
} from './shaders/planet'
import { selectable } from './interaction'

const SURFACE = { gas: 0, rocky: 1, ice: 2, ocean: 3, lava: 4 } as const
const tmp = new Vector3()

export function OrbitPath({
  o,
  color = '#9fb0ff',
  hoverKey,
}: {
  o: { radius: number; speed: number; phase: number; inclination?: number }
  color?: string
  hoverKey: string
}) {
  const { geometry, material } = useMemo(() => {
    const pts: number[] = []
    const v = new Vector3()
    const steps = 256
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2
      orbitPosition({ ...o, phase: a, speed: 0 }, 0, v)
      pts.push(v.x, v.y, v.z)
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(pts, 3))
    const material = new LineBasicMaterial({
      color: new Color(color),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: AdditiveBlending,
    })
    return { geometry, material }
  }, [o, color])

  useFrame((_, dt) => {
    const st = useStore.getState()
    const hovered = st.hovered === hoverKey
    const overview = st.focus.kind === 'overview' || st.focus.kind === 'constellation'
    const target = (overview ? (hovered ? 0.22 : 0.07) : 0.03) * U.uBodies.value
    material.opacity = damp(material.opacity, target, 4, dt)
  })

  useEffect(() => () => {
    geometry.dispose()
    material.dispose()
  }, [geometry, material])

  return <lineLoop geometry={geometry} material={material} renderOrder={-2} />
}

export function Planet({ data, segments }: { data: PlanetData; segments: number }) {
  const group = useRef<Group>(null)
  const body = useRef<Mesh>(null)
  const key = `planet:${data.id}`
  const { look } = data

  const uniforms = useMemo(() => {
    const [c0, c1, c2] = look.palette.map((c) => new Color(c))
    return {
      uC0: { value: c0 },
      uC1: { value: c1 },
      uC2: { value: c2 },
      uAtmos: { value: new Color(look.atmosphere) },
      uAtmosStrength: { value: look.atmosphereStrength ?? 1 },
      uSurface: { value: SURFACE[look.surface] },
      uSeed: { value: look.seed ?? 1 },
      uClouds: { value: look.clouds ?? 0 },
      uFade: { value: 1 },
      uHighlight: { value: 0 },
      uTime: U.uTime,
      uLightPos: { value: LIGHT_POS },
    }
  }, [look])

  const materials = useMemo(() => {
    const surface = new ShaderMaterial({ vertexShader: planetVertex, fragmentShader: planetFragment, uniforms })
    const atmosphere = new ShaderMaterial({
      vertexShader: atmosphereVertex,
      fragmentShader: atmosphereFragment,
      uniforms: {
        uColor: uniforms.uAtmos,
        uStrength: { value: (look.atmosphereStrength ?? 1) * 1.6 },
        uFade: uniforms.uFade,
        uLightPos: uniforms.uLightPos,
      },
      transparent: true,
      depthWrite: false,
      side: BackSide,
      blending: AdditiveBlending,
    })
    const ring = look.rings
      ? new ShaderMaterial({
          vertexShader: ringVertex,
          fragmentShader: ringFragment,
          uniforms: {
            uColor: { value: new Color(look.rings.color) },
            uInner: { value: look.rings.inner * data.radius },
            uOuter: { value: look.rings.outer * data.radius },
            uOpacity: { value: look.rings.opacity ?? 0.6 },
            uSeed: { value: look.seed ?? 1 },
            uFade: uniforms.uFade,
            uLightPos: uniforms.uLightPos,
            uPlanetPos: { value: new Vector3() },
            uPlanetRadius: { value: data.radius },
          },
          transparent: true,
          depthWrite: false,
          side: DoubleSide,
        })
      : null
    return { surface, atmosphere, ring }
  }, [uniforms, look, data.radius])

  useEffect(() => () => {
    materials.surface.dispose()
    materials.atmosphere.dispose()
    materials.ring?.dispose()
  }, [materials])

  useEffect(() => {
    registry.set(key, group.current)
    return () => registry.set(key, null)
  }, [key])

  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    orbitPosition(data.orbit, orbit.clock, g.position)
    if (body.current) body.current.rotation.y += dt * (look.spin ?? 0.05) * 0.5
    const st = useStore.getState()
    const target = st.hovered === key ? 1 : 0
    uniforms.uHighlight.value = damp(uniforms.uHighlight.value, target, 6, dt)
    uniforms.uFade.value = U.uBodies.value
    g.visible = U.uBodies.value > 0.01
    if (materials.ring) materials.ring.uniforms.uPlanetPos.value.copy(g.getWorldPosition(tmp))
  })

  const tilt = ((look.axialTilt ?? 0) * Math.PI) / 180
  const ringTilt = ((look.rings?.tilt ?? 0) * Math.PI) / 180
  const handlers = selectable(key, () => useStore.getState().setFocus({ kind: 'planet', id: data.id }))

  return (
    <>
      <OrbitPath o={data.orbit} color={look.atmosphere} hoverKey={key} />
      <group ref={group}>
        <group rotation-z={tilt}>
          <mesh ref={body} material={materials.surface}>
            <sphereGeometry args={[data.radius, segments, Math.round(segments * 0.66)]} />
          </mesh>
          <mesh material={materials.atmosphere} scale={1.14}>
            <sphereGeometry args={[data.radius, 48, 32]} />
          </mesh>
          {materials.ring && look.rings && (
            <mesh material={materials.ring} rotation-x={-Math.PI / 2 + ringTilt}>
              <ringGeometry args={[look.rings.inner * data.radius, look.rings.outer * data.radius, 160, 1]} />
            </mesh>
          )}
        </group>
        {/* Área de toque generosa (invisível) */}
        <mesh {...handlers}>
          <sphereGeometry args={[data.radius * 2.1, 16, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        </mesh>
      </group>
    </>
  )
}
