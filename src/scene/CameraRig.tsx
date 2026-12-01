import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CameraControls } from '@react-three/drei'
import CameraControlsImpl from 'camera-controls'
import { Box3, PerspectiveCamera, Vector3 } from 'three'
import { constellations, moon, planets, secrets } from '../content'
import { useStore, type Focus } from '../lib/store'
import { registry, cameraRef } from '../lib/registry'
import { audio } from '../lib/audio'
import { U } from './shared'

const ACTION = CameraControlsImpl.ACTION

interface Shot {
  pos: Vector3
  target: Vector3
  min: number
  max: number
  /** Deslocamento do enquadramento para abrir espaço ao painel (fração da tela). */
  panel: boolean
  locked?: boolean
}

const v1 = new Vector3()
const v2 = new Vector3()
const UP = new Vector3(0, 1, 0)

function isPortrait(aspect: number) {
  return aspect < 0.9
}

function overviewShot(aspect: number): Shot {
  const f = isPortrait(aspect) ? 1.25 + (1 - aspect) * 0.55 : aspect < 1.3 ? 1.12 : 1
  return {
    pos: new Vector3(0, 112, 205).multiplyScalar(f),
    target: new Vector3(0, 2, 0),
    min: 40,
    max: 560,
    panel: false,
  }
}

function worldPos(key: string, out: Vector3) {
  const o = registry.get(key)
  if (!o) return null
  return o.getWorldPosition(out)
}

function shotFor(focus: Focus, aspect: number): Shot | null {
  switch (focus.kind) {
    case 'overview':
      return overviewShot(aspect)
    case 'constellation': {
      const c = constellations.find((x) => x.id === focus.id)
      if (!c) return null
      const C = new Vector3(...c.position)
      const out = C.clone().sub(new Vector3(0, c.position[1] * 0.4, 0)).normalize()
      const dist = c.scale * (isPortrait(aspect) ? 4.4 : 3.1)
      return {
        pos: C.clone().addScaledVector(out, -dist).addScaledVector(UP, c.scale * 0.2),
        target: C,
        min: c.scale * 0.8,
        max: c.scale * 7,
        panel: false,
      }
    }
    case 'memory': {
      const c = constellations.find((x) => x.id === focus.constellationId)
      const S = worldPos(`star:${focus.memoryId}`, new Vector3())
      if (!c || !S) return null
      const C = new Vector3(...c.position)
      const out = C.clone().sub(new Vector3(0, c.position[1] * 0.4, 0)).normalize()
      const dist = c.scale * 1.25
      return {
        pos: S.clone().addScaledVector(out, -dist).addScaledVector(UP, c.scale * 0.12),
        target: S,
        min: c.scale * 0.35,
        max: c.scale * 4,
        panel: true,
      }
    }
    case 'planet': {
      const p = planets.find((x) => x.id === focus.id)
      const P = worldPos(`planet:${focus.id}`, new Vector3())
      if (!p || !P) return null
      const toLight = P.clone().negate().normalize()
      const side = v1.crossVectors(toLight, UP).normalize()
      const dir = new Vector3()
        .addScaledVector(toLight, 0.62)
        .addScaledVector(side, 0.72)
        .addScaledVector(UP, 0.28)
        .normalize()
      const dist = p.radius * (p.look.rings ? 6.2 : 4.6) * (isPortrait(aspect) ? 1.35 : 1)
      return { pos: P.clone().addScaledVector(dir, dist), target: P, min: p.radius * 1.6, max: p.radius * 16, panel: true }
    }
    case 'moon': {
      const M = worldPos('moon', new Vector3())
      if (!M) return null
      const R = moon.radius
      const d = M.clone().negate().normalize()
      const s = new Vector3().crossVectors(d, UP).normalize()
      const up = new Vector3().crossVectors(s, d).normalize()
      const n0 = up.clone().addScaledVector(d, 0.35).normalize()
      const look = d.clone().multiplyScalar(0.8).addScaledVector(s, 0.42).normalize()
      // Remove a componente vertical para olhar rente ao horizonte.
      look.addScaledVector(n0, -look.dot(n0)).normalize()
      const pos = M.clone().addScaledVector(n0, R * 1.03)
      const target = pos.clone().addScaledVector(look, R * 3).addScaledVector(n0, isPortrait(aspect) ? -R * 0.5 : -R * 0.34)
      return { pos, target, min: R * 0.5, max: R * 8, panel: false, locked: true }
    }
    case 'secret': {
      const s = secrets.find((x) => x.id === focus.id)
      if (!s || s.kind === 'comet') return null
      const P = worldPos(`secret:${s.id}`, new Vector3())
      if (!P) return null
      const back = P.clone().normalize()
      return {
        pos: P.clone().addScaledVector(back, -18).addScaledVector(UP, 4),
        target: P,
        min: 4,
        max: 80,
        panel: true,
      }
    }
  }
}

function introCamera(t: number, out: { pos: Vector3; target: Vector3 }, reduced: boolean, aspect: number) {
  // Aproximação lenta e contemplativa, terminando com a galáxia no terço inferior.
  const e = reduced ? 1 : 1 - Math.pow(1 - Math.min(1, t / 22), 3)
  const angle = -0.5 + e * 0.75 + t * 0.005
  const f = isPortrait(aspect) ? 1.25 : 1
  const radius = (780 - e * 520) * f
  const height = (30 + e * 140) * f
  out.pos.set(Math.sin(angle) * radius, height, Math.cos(angle) * radius)
  out.target.set(0, (isPortrait(aspect) ? 96 : 84) * (0.3 + 0.7 * e), 0)
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export function CameraRig() {
  const ref = useRef<CameraControlsImpl>(null)
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const size = useThree((s) => s.size)
  const flight = useRef({
    active: false,
    t: 0,
    duration: 3,
    from: new Vector3(),
    fromT: new Vector3(),
    to: new Vector3(),
    toT: new Vector3(),
    ctrl: new Vector3(),
    shot: null as Shot | null,
    travel: false,
  })
  const idle = useRef(0)
  const intro = useRef({ pos: new Vector3(), target: new Vector3() })
  const baseFov = useRef(45)

  // FOV adaptado à orientação da tela.
  useEffect(() => {
    const aspect = size.width / size.height
    baseFov.current = isPortrait(aspect) ? 60 : 45
    camera.fov = baseFov.current
    camera.updateProjectionMatrix()
  }, [size, camera])

  useEffect(() => {
    cameraRef.current = camera
  }, [camera])

  // Configuração dos controles: toque e mouse intuitivos.
  useEffect(() => {
    const c = ref.current
    if (!c) return
    c.smoothTime = 0.35
    c.draggingSmoothTime = 0.18
    c.azimuthRotateSpeed = 0.45
    c.polarRotateSpeed = 0.45
    c.dollySpeed = 0.5
    c.truckSpeed = 1.2
    c.minPolarAngle = 0.12
    c.maxPolarAngle = Math.PI - 0.12
    c.dollyToCursor = false
    c.mouseButtons.left = ACTION.ROTATE
    c.mouseButtons.right = ACTION.TRUCK
    c.mouseButtons.middle = ACTION.DOLLY
    c.mouseButtons.wheel = ACTION.DOLLY
    c.touches.one = ACTION.TOUCH_ROTATE
    c.touches.two = ACTION.TOUCH_DOLLY_TRUCK
    c.touches.three = ACTION.TOUCH_TRUCK
    c.setBoundary(new Box3(new Vector3(-260, -160, -260), new Vector3(260, 200, 260)))
    c.boundaryFriction = 0.2
    c.enabled = false
    const onStart = () => {
      idle.current = 0
      const st = useStore.getState()
      if (!st.guideSeen && st.phase === 'explore') st.markGuideSeen()
    }
    c.addEventListener('controlstart', onStart)
    return () => c.removeEventListener('controlstart', onStart)
  }, [])

  // Inicia voos quando o foco muda ou a viagem da abertura começa.
  useEffect(() => {
    const start = () => {
      const c = ref.current
      if (!c) return
      const st = useStore.getState()
      const aspect = size.width / size.height
      const isTravel = st.phase === 'travel'
      const shot = isTravel ? overviewShot(aspect) : shotFor(st.focus, aspect)
      const f = flight.current
      if (!shot) {
        // Sem destino (ex.: cometa em movimento): encerra qualquer voo em curso.
        f.active = false
        f.shot = null
        st.setFlying(false)
        c.enabled = true
        return
      }
      c.getPosition(f.from, false)
      c.getTarget(f.fromT, false)
      f.to.copy(shot.pos)
      f.toT.copy(shot.target)
      f.shot = shot
      f.travel = isTravel
      const dist = f.from.distanceTo(f.to)
      // Ponto de controle: arco suave acima da linha reta (viagem, não teleporte).
      f.ctrl.addVectors(f.from, f.to).multiplyScalar(0.5)
      f.ctrl.addScaledVector(UP, Math.min(dist * 0.22, 90))
      if (isTravel) f.ctrl.set(90, 70, 260)
      let duration = Math.min(5.2, Math.max(2.4, 2 + dist / 160))
      if (isTravel) duration = st.introSkipped ? 3.2 : 6
      if (st.focus.kind === 'moon' && !isTravel) duration = 6.5
      if (st.reducedMotion) duration = 0.9
      f.duration = duration
      f.t = 0
      f.active = true
      c.enabled = false
      st.setFlying(true)
      if (dist > 20) audio.sfx('travel')
      // Desloca o enquadramento para o lado do painel de conteúdo.
      const portrait = isPortrait(aspect)
      const fd = shot.pos.distanceTo(shot.target)
      const vHalf = Math.tan(((baseFov.current * Math.PI) / 180) / 2) * fd
      if (shot.panel && aspect > 1.1) c.setFocalOffset(vHalf * aspect * 0.38, 0, 0, true)
      else if (shot.panel && portrait) c.setFocalOffset(0, vHalf * 0.45, 0, true)
      else c.setFocalOffset(0, 0, 0, true)
    }
    const unsub = useStore.subscribe((s, prev) => {
      if (s.flightId !== prev.flightId) start()
    })
    return unsub
  }, [size])

  useFrame((_, rawDt) => {
    const c = ref.current
    if (!c) return
    const dt = Math.min(rawDt, 1 / 20)
    const st = useStore.getState()
    const f = flight.current

    if (st.phase === 'intro') {
      const t = st.introStartedAt === null ? 0 : (performance.now() - st.introStartedAt) / 1000
      introCamera(t, intro.current, st.reducedMotion, size.width / size.height)
      c.setLookAt(
        intro.current.pos.x, intro.current.pos.y, intro.current.pos.z,
        intro.current.target.x, intro.current.target.y, intro.current.target.z,
        false,
      )
      c.update(dt)
      return
    }

    if (f.active) {
      f.t = Math.min(1, f.t + dt / f.duration)
      const e = easeInOut(f.t)
      const ie = 1 - e
      // Bézier quadrática para a posição.
      v1.set(0, 0, 0)
        .addScaledVector(f.from, ie * ie)
        .addScaledVector(f.ctrl, 2 * ie * e)
        .addScaledVector(f.to, e * e)
      // O olhar antecipa levemente o destino.
      const te = easeInOut(Math.min(1, f.t * 1.18))
      v2.lerpVectors(f.fromT, f.toT, te)
      c.setLookAt(v1.x, v1.y, v1.z, v2.x, v2.y, v2.z, false)
      c.update(dt)
      if (f.travel) {
        camera.fov = baseFov.current + Math.sin(f.t * Math.PI) * 9
        camera.updateProjectionMatrix()
      }
      if (f.t >= 1) {
        f.active = false
        st.setFlying(false)
        if (f.travel) {
          camera.fov = baseFov.current
          camera.updateProjectionMatrix()
          st.arrive()
        }
        const shot = f.shot
        if (shot) {
          c.minDistance = shot.min
          c.maxDistance = shot.max
          c.enabled = !shot.locked
        }
        idle.current = 0
      }
      return
    }

    // Respiração sutil no encerramento lunar.
    if (st.focus.kind === 'moon' && f.shot?.locked) {
      const t = U.uTime.value
      const p = f.to
      const tg = f.toT
      c.setLookAt(p.x, p.y + Math.sin(t * 0.25) * 0.02, p.z, tg.x + Math.sin(t * 0.11) * 0.15, tg.y + Math.sin(t * 0.17) * 0.06, tg.z, true)
      if (!c.enabled) c.update(dt)
      return
    }

    // Deriva contemplativa quando ninguém interage na visão geral.
    idle.current += dt
    if (st.focus.kind === 'overview' && idle.current > 9 && !st.mapOpen) {
      const ramp = Math.min(1, (idle.current - 9) / 4)
      c.rotate(dt * 0.018 * ramp * (st.reducedMotion ? 0 : 1), 0, false)
    }
  })

  return <CameraControls ref={ref} makeDefault />
}

