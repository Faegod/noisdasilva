import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import { AdditiveBlending, Color, Group, Mesh, ShaderMaterial, Vector3 } from 'three'
import type { Line2, LineMaterial } from 'three-stdlib'
import type { Constellation as ConstellationData } from '../content'
import { useStore } from '../lib/store'
import { registry } from '../lib/registry'
import { U, damp } from './shared'
import { starFragment, starVertex } from './shaders/star'
import { selectable } from './interaction'

const UP = new Vector3(0, 1, 0)

function useStarMaterial(color: string, seed: number) {
  return useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: starVertex,
        fragmentShader: starFragment,
        uniforms: {
          uColor: { value: new Color(color) },
          uIntensity: { value: 0 },
          uTime: U.uTime,
          uSeed: { value: seed },
          uSpikes: { value: 0.6 },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    [color, seed],
  )
}

function MemoryStar({
  c,
  index,
  local,
  magnitude,
  memoryId,
  interactive,
}: {
  c: ConstellationData
  index: number
  local: Vector3
  magnitude: number
  memoryId: string
  interactive: boolean
}) {
  const ref = useRef<Mesh>(null)
  const key = `star:${memoryId}`
  const material = useStarMaterial(c.tint, index * 1.7 + c.position[0] * 0.01)

  useEffect(() => {
    registry.set(key, ref.current)
    return () => registry.set(key, null)
  }, [key])
  useEffect(() => () => material.dispose(), [material])

  useFrame((_, dt) => {
    const st = useStore.getState()
    const f = st.focus
    const inThis =
      (f.kind === 'constellation' && f.id === c.id) || (f.kind === 'memory' && f.constellationId === c.id)
    const selected = f.kind === 'memory' && f.memoryId === memoryId
    const hovered = st.hovered === key
    let target = 0.75 * magnitude
    if (inThis) target = 1.25 * magnitude
    if (f.kind === 'memory' && f.constellationId === c.id && !selected) target = 0.7 * magnitude
    if (selected) target = 1.9
    if (hovered) target *= 1.35
    if (f.kind === 'planet' || f.kind === 'moon' || f.kind === 'secret') target *= 0.5
    const u = material.uniforms
    u.uIntensity.value = damp(u.uIntensity.value, target * U.uBodies.value, 5, dt)
    u.uSpikes.value = damp(u.uSpikes.value, selected ? 0.9 : 0.55, 4, dt)
  })

  const handlers = selectable(key, () =>
    useStore.getState().setFocus({ kind: 'memory', constellationId: c.id, memoryId }),
  )
  const size = c.scale * 0.42 * (0.75 + magnitude * 0.35)

  return (
    <group position={local}>
      <mesh ref={ref} material={material} scale={size} renderOrder={2}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      {interactive && (
        <mesh {...handlers}>
          <sphereGeometry args={[c.scale * 0.16, 12, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        </mesh>
      )}
    </group>
  )
}

function DecorStar({ c, local, seed }: { c: ConstellationData; local: Vector3; seed: number }) {
  const material = useStarMaterial('#dfe6ff', seed)
  useEffect(() => () => material.dispose(), [material])
  useFrame((_, dt) => {
    const f = useStore.getState().focus
    const inThis =
      (f.kind === 'constellation' && f.id === c.id) || (f.kind === 'memory' && f.constellationId === c.id)
    material.uniforms.uSpikes.value = 0.15
    material.uniforms.uIntensity.value = damp(
      material.uniforms.uIntensity.value,
      (inThis ? 0.55 : 0.38) * U.uBodies.value,
      4,
      dt,
    )
  })
  return (
    <mesh position={local} material={material} scale={c.scale * 0.26} renderOrder={1}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  )
}

export function Constellation({ c }: { c: ConstellationData }) {
  const group = useRef<Group>(null)
  const line = useRef<Line2>(null)
  const key = `constellation:${c.id}`
  const focus = useStore((s) => s.focus)
  const focused =
    (focus.kind === 'constellation' && focus.id === c.id) ||
    (focus.kind === 'memory' && focus.constellationId === c.id)

  const points = useMemo(() => {
    const all = [...c.stars.map((s) => s.at), ...(c.decor ?? [])]
    return all.map(([x, y]) => new Vector3(x * c.scale, y * c.scale, 0))
  }, [c])

  const segments = useMemo(() => c.lines.flatMap(([a, b]) => [points[a], points[b]]).filter(Boolean), [c, points])
  const totalLength = useMemo(() => {
    let d = 0
    for (let i = 0; i < segments.length; i += 2) d += segments[i].distanceTo(segments[i + 1])
    return d
  }, [segments])

  // Orienta o plano da constelação para o núcleo do universo.
  useEffect(() => {
    const g = group.current
    if (!g) return
    g.position.set(...c.position)
    g.up.copy(UP)
    g.lookAt(0, c.position[1] * 0.4, 0)
    if (c.rotation) {
      const [rx, ry, rz] = c.rotation.map((d) => (d * Math.PI) / 180)
      g.rotateX(rx)
      g.rotateY(ry)
      g.rotateZ(rz)
    }
    g.updateMatrixWorld()
    registry.set(key, g)
    return () => registry.set(key, null)
  }, [c, key])

  const draw = useRef({ progress: 1, opacity: 0 })
  const lastFocused = useRef(false)

  useFrame((_, dt) => {
    const l = line.current
    if (!l) return
    const m = l.material as LineMaterial
    const st = useStore.getState()
    const d = draw.current
    if (focused && !lastFocused.current && st.focus.kind === 'constellation') d.progress = 0
    lastFocused.current = focused
    d.progress = Math.min(1, d.progress + dt / (st.reducedMotion ? 0.2 : 2.4))
    const hovered = st.hovered === key
    let target = 0.2
    if (hovered) target = 0.45
    if (focused) target = 0.75
    if (st.focus.kind === 'memory' && focused) target = 0.35
    if (st.focus.kind === 'planet' || st.focus.kind === 'moon') target = 0.08
    d.opacity = damp(d.opacity, target * U.uBodies.value, 3, dt)
    m.opacity = d.opacity
    m.dashOffset = totalLength * (1 - (d.progress * d.progress * (3 - 2 * d.progress)))
    l.visible = d.opacity > 0.005
  })

  const handlers = selectable(key, () => useStore.getState().setFocus({ kind: 'constellation', id: c.id }))

  return (
    <group ref={group}>
      {segments.length > 0 && (
        <Line
          ref={line}
          points={segments}
          segments
          color={c.tint}
          lineWidth={1.1}
          transparent
          opacity={0}
          dashed
          dashSize={totalLength}
          gapSize={totalLength}
          depthWrite={false}
          blending={AdditiveBlending}
          renderOrder={0}
        />
      )}
      {c.stars.map((s, i) => (
        <MemoryStar
          key={s.memoryId}
          c={c}
          index={i}
          local={points[i]}
          magnitude={s.magnitude ?? 1}
          memoryId={s.memoryId}
          interactive={focused}
        />
      ))}
      {(c.decor ?? []).map((_, i) => (
        <DecorStar key={i} c={c} local={points[c.stars.length + i]} seed={i * 3.1 + 0.4} />
      ))}
      {!focused && (
        <mesh {...handlers}>
          <sphereGeometry args={[c.scale * 1.15, 16, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        </mesh>
      )}
    </group>
  )
}
