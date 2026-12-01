import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  Mesh,
  ShaderMaterial,
  Vector3,
} from 'three'
import { secrets, type Secret } from '../content'
import { useStore } from '../lib/store'
import { registry } from '../lib/registry'
import { U, damp, mulberry32 } from './shared'
import { starFragment, starVertex } from './shaders/star'
import { selectable } from './interaction'

function openSecret(s: Secret) {
  const st = useStore.getState()
  st.discover(s.id)
  st.setFocus({ kind: 'secret', id: s.id })
}

/* ---------- Estrela escondida ---------- */
function HiddenStar({ s }: { s: Secret }) {
  const ref = useRef<Mesh>(null)
  const key = `secret:${s.id}`
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: starVertex,
        fragmentShader: starFragment,
        uniforms: {
          uColor: { value: new Color(s.rare ? '#ffd9f2' : '#e8eeff') },
          uIntensity: { value: 0 },
          uTime: U.uTime,
          uSeed: { value: s.rare ? 4.2 : 1.3 },
          uSpikes: { value: 0.8 },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    [s.rare],
  )
  useEffect(() => () => material.dispose(), [material])
  useEffect(() => {
    const g = ref.current?.parent ?? null
    registry.set(key, g)
    return () => registry.set(key, null)
  }, [key])

  useFrame((_, dt) => {
    const st = useStore.getState()
    const found = st.discoveries.includes(s.id)
    const t = U.uTime.value
    // Pulso raro e lento: quase imperceptível até ser notado.
    const pulse = s.rare
      ? 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(t * 0.45 + 1.3)), 12)
      : 0.3 + 0.7 * Math.pow(Math.max(0, Math.sin(t * 0.3)), 16)
    let target = (found ? 0.9 : 0.55 * pulse) * U.uBodies.value
    if (st.hovered === key) target = 1.6
    if (st.focus.kind === 'secret' && st.focus.id === s.id) target = 2.2
    material.uniforms.uIntensity.value = damp(material.uniforms.uIntensity.value, target, 4, dt)
    if (s.rare) material.uniforms.uColor.value.setHSL((t * 0.05) % 1, 0.5, 0.85)
  })

  const handlers = selectable(key, () => openSecret(s))
  return (
    <group position={s.position}>
      <mesh ref={ref} material={material} scale={7}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <mesh {...handlers}>
        <sphereGeometry args={[3.2, 12, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
    </group>
  )
}

/* ---------- Anomalia (buraco negro em miniatura) ---------- */
const diskFragment = /* glsl */ `
  uniform float uTime;
  uniform float uFade;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p) * 2.0;
    if (r < 0.32 || r > 1.0) discard;
    float a = atan(p.y, p.x);
    float t = (r - 0.32) / 0.68;
    float streaks = 0.6 + 0.4 * sin(a * 7.0 - uTime * 1.4 / (r + 0.2) + r * 30.0);
    float glow = pow(1.0 - t, 2.4) * streaks;
    vec3 hot = mix(vec3(1.0, 0.86, 0.62), vec3(0.55, 0.35, 1.0), t);
    gl_FragColor = vec4(hot * glow * 1.4 * uFade, glow * uFade);
  }
`
const diskVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`

function Anomaly({ s }: { s: Secret }) {
  const group = useRef<Group>(null)
  const disk = useRef<Mesh>(null)
  const key = `secret:${s.id}`
  const mats = useMemo(() => {
    const fade = { value: 0 }
    const diskMat = new ShaderMaterial({
      vertexShader: diskVertex,
      fragmentShader: diskFragment,
      uniforms: { uTime: U.uTime, uFade: fade },
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      blending: AdditiveBlending,
    })
    const halo = new ShaderMaterial({
      vertexShader: starVertex,
      fragmentShader: starFragment,
      uniforms: {
        uColor: { value: new Color('#b9a2ff') },
        uIntensity: { value: 0.4 },
        uTime: U.uTime,
        uSeed: { value: 9 },
        uSpikes: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    })
    return { diskMat, halo, fade }
  }, [])
  useEffect(() => () => {
    mats.diskMat.dispose()
    mats.halo.dispose()
  }, [mats])
  useEffect(() => {
    registry.set(key, group.current)
    return () => registry.set(key, null)
  }, [key])

  useFrame((_, dt) => {
    const st = useStore.getState()
    const hovered = st.hovered === key
    mats.fade.value = damp(mats.fade.value, (hovered ? 1.4 : 0.85) * U.uBodies.value, 4, dt)
    mats.halo.uniforms.uIntensity.value = 0.35 * mats.fade.value
    if (disk.current) disk.current.rotation.z += dt * 0.05
    if (group.current) group.current.visible = U.uBodies.value > 0.01
  })

  const handlers = selectable(key, () => openSecret(s))
  return (
    <group ref={group} position={s.position} rotation={[0.5, 0.2, 0.15]}>
      <mesh>
        <sphereGeometry args={[1.5, 32, 24]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      <mesh ref={disk} material={mats.diskMat} rotation-x={-Math.PI / 2.3}>
        <planeGeometry args={[9, 9]} />
      </mesh>
      <mesh material={mats.halo} scale={14}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <mesh {...handlers}>
        <sphereGeometry args={[5, 12, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
    </group>
  )
}

/* ---------- Cometas ocasionais ---------- */
const TAIL = 64
const cometVertex = /* glsl */ `
  uniform vec3 uStart;
  uniform vec3 uEnd;
  uniform float uProgress;
  uniform float uPixelRatio;
  uniform float uAlpha;
  attribute float aIndex;
  varying float vAlpha;
  void main() {
    float k = aIndex / ${TAIL}.0;
    float u = uProgress - k * 0.09;
    vec3 dir = normalize(uEnd - uStart);
    vec3 p = mix(uStart, uEnd, u);
    // Cauda levemente curvada e dispersa.
    p += vec3(0.0, 1.0, 0.0) * k * k * 6.0;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = mix(6.0, 1.2, k) * uPixelRatio * (220.0 / -mv.z);
    gl_PointSize = clamp(size, 1.0, 40.0);
    vAlpha = pow(1.0 - k, 1.8) * uAlpha * step(0.0, u) * step(u, 1.0);
  }
`
const cometFragment = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = (1.0 - smoothstep(0.0, 0.5, d)) * vAlpha;
    gl_FragColor = vec4(vec3(0.75, 0.88, 1.0) * a, a);
  }
`

function Comets({ secret }: { secret?: Secret }) {
  const hit = useRef<Group>(null)
  const key = secret ? `secret:${secret.id}` : 'comet'
  const state = useRef({ active: false, progress: 0, duration: 16, nextAt: 14, rand: mulberry32(5) })

  const { geometry, material } = useMemo(() => {
    const g = new BufferGeometry()
    const idx = new Float32Array(TAIL)
    for (let i = 0; i < TAIL; i++) idx[i] = i
    g.setAttribute('position', new BufferAttribute(new Float32Array(TAIL * 3), 3))
    g.setAttribute('aIndex', new BufferAttribute(idx, 1))
    const m = new ShaderMaterial({
      vertexShader: cometVertex,
      fragmentShader: cometFragment,
      uniforms: {
        uStart: { value: new Vector3() },
        uEnd: { value: new Vector3() },
        uProgress: { value: 0 },
        uPixelRatio: U.uPixelRatio,
        uAlpha: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    })
    return { geometry: g, material: m }
  }, [])
  useEffect(() => () => {
    geometry.dispose()
    material.dispose()
  }, [geometry, material])

  useEffect(() => {
    registry.set(key, hit.current)
    return () => registry.set(key, null)
  }, [key])

  useFrame((_, dt) => {
    const s = state.current
    const st = useStore.getState()
    const t = U.uTime.value
    const u = material.uniforms
    if (!s.active) {
      if (t > s.nextAt && st.phase === 'explore' && st.focus.kind !== 'moon') {
        const r = s.rand
        const a1 = r() * Math.PI * 2
        const a2 = a1 + Math.PI * (0.55 + r() * 0.5)
        const R = 150 + r() * 90
        u.uStart.value.set(Math.cos(a1) * R, 30 + r() * 90, Math.sin(a1) * R)
        u.uEnd.value.set(Math.cos(a2) * R, -10 + r() * 80, Math.sin(a2) * R)
        s.duration = st.reducedMotion ? 30 : 14 + r() * 6
        s.progress = 0
        s.active = true
      }
    } else {
      s.progress += dt / s.duration
      if (s.progress >= 1.1) {
        s.active = false
        s.nextAt = t + 22 + s.rand() * 30
      }
    }
    u.uProgress.value = s.progress
    const fadeIn = Math.min(1, s.progress * 8) * Math.min(1, (1.1 - s.progress) * 6)
    u.uAlpha.value = s.active ? fadeIn * U.uBodies.value : 0
    if (hit.current) {
      hit.current.visible = s.active && s.progress < 1
      hit.current.position.lerpVectors(u.uStart.value, u.uEnd.value, Math.min(s.progress, 1))
    }
  })

  const handlers = selectable(key, () => {
    if (secret) openSecret(secret)
  })

  return (
    <>
      <points geometry={geometry} material={material} frustumCulled={false} renderOrder={3} />
      <group ref={hit} visible={false}>
        {secret && (
          <mesh {...handlers}>
            <sphereGeometry args={[7, 12, 8]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
          </mesh>
        )}
      </group>
    </>
  )
}

export function Secrets() {
  const comet = secrets.find((s) => s.kind === 'comet')
  return (
    <>
      <Comets secret={comet} />
      {secrets.map((s) => {
        if (s.kind === 'hidden-star' && s.position) return <HiddenStar key={s.id} s={s} />
        if (s.kind === 'anomaly' && s.position) return <Anomaly key={s.id} s={s} />
        return null
      })}
    </>
  )
}
