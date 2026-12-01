import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, BackSide, Color, Group, ShaderMaterial } from 'three'
import { moon } from '../content'
import { useStore, type Quality } from '../lib/store'
import { registry } from '../lib/registry'
import { LIGHT_POS, U, damp, orbit, orbitPosition } from './shared'
import { planetVertex, atmosphereVertex, atmosphereFragment } from './shaders/planet'
import { moonFragment } from './shaders/moon'
import { selectable } from './interaction'
import { OrbitPath } from './Planet'

export function Moon({ quality }: { quality: Quality }) {
  const group = useRef<Group>(null)
  const key = 'moon'

  const { surface, halo, uniforms } = useMemo(() => {
    const uniforms = {
      uFade: { value: 1 },
      uHighlight: { value: 0 },
      uDetail: { value: quality === 'low' ? 0 : 1 },
      uLightPos: { value: LIGHT_POS },
    }
    const surface = new ShaderMaterial({ vertexShader: planetVertex, fragmentShader: moonFragment, uniforms })
    const halo = new ShaderMaterial({
      vertexShader: atmosphereVertex,
      fragmentShader: atmosphereFragment,
      uniforms: {
        uColor: { value: new Color('#cfe0ff') },
        uStrength: { value: 0.55 },
        uFade: uniforms.uFade,
        uLightPos: uniforms.uLightPos,
      },
      transparent: true,
      depthWrite: false,
      side: BackSide,
      blending: AdditiveBlending,
    })
    return { surface, halo, uniforms }
  }, [quality])

  useEffect(() => () => {
    surface.dispose()
    halo.dispose()
  }, [surface, halo])

  useEffect(() => {
    registry.set(key, group.current)
    return () => registry.set(key, null)
  }, [])

  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    orbitPosition(moon.orbit, orbit.clock, g.position)
    g.rotation.y += dt * 0.004
    const st = useStore.getState()
    uniforms.uHighlight.value = damp(uniforms.uHighlight.value, st.hovered === key ? 1 : 0, 6, dt)
    // No encerramento os demais astros somem; a Lua permanece.
    const target = st.focus.kind === 'moon' && st.phase === 'explore' ? 1 : U.uBodies.value
    uniforms.uFade.value = damp(uniforms.uFade.value, target, 3, dt)
    g.visible = uniforms.uFade.value > 0.01
  })

  const handlers = selectable(key, () => useStore.getState().setFocus({ kind: 'moon' }))
  const seg = quality === 'high' ? 160 : quality === 'medium' ? 128 : 72

  return (
    <>
      <OrbitPath o={moon.orbit} color="#cfd8ff" hoverKey={key} />
      <group ref={group}>
        <mesh material={surface}>
          <sphereGeometry args={[moon.radius, seg, Math.round(seg * 0.66)]} />
        </mesh>
        <mesh material={halo} scale={1.1}>
          <sphereGeometry args={[moon.radius, 32, 24]} />
        </mesh>
        <mesh {...handlers}>
          <sphereGeometry args={[moon.radius * 2.8, 16, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        </mesh>
      </group>
    </>
  )
}
