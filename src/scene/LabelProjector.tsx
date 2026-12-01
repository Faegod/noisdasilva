import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import { labelElements } from '../lib/labels'
import { registry } from '../lib/registry'
import { useStore, type Focus } from '../lib/store'
import { U } from './shared'

const p = new Vector3()
const camDir = new Vector3()
const toObj = new Vector3()

function groupVisible(group: string, focus: Focus, flying: boolean): boolean {
  if (flying) return false
  switch (focus.kind) {
    case 'overview':
      return group === 'body' || group === 'constellation'
    case 'constellation':
      return group === `stars:${focus.id}`
    default:
      return false
  }
}

/** Projeta rótulos HTML sobre os astros, com fade por distância e foco. */
export function LabelProjector() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)

  useFrame(() => {
    const st = useStore.getState()
    const explore = st.phase === 'explore'
    camera.getWorldDirection(camDir)
    // Candidatos ordenados por distância: os mais próximos têm prioridade
    // e rótulos que colidiriam com eles ficam ocultos.
    const placed: { x: number; y: number; w: number; h: number }[] = []
    const items: { el: HTMLElement; dist: number }[] = []
    labelElements.forEach((el) => {
      const obj = el.dataset.anchor ? registry.get(el.dataset.anchor) : undefined
      items.push({ el, dist: obj ? obj.getWorldPosition(p).distanceTo(camera.position) : 1e9 })
    })
    items.sort((a, b) => a.dist - b.dist)
    items.forEach(({ el }) => {
      const anchor = el.dataset.anchor
      const group = el.dataset.group ?? ''
      const obj = anchor ? registry.get(anchor) : undefined
      let opacity = 0
      if (obj && explore && U.uBodies.value > 0.5 && groupVisible(group, st.focus, st.flying)) {
        obj.getWorldPosition(p)
        p.y += Number(el.dataset.offset ?? 0)
        toObj.subVectors(p, camera.position)
        const dist = toObj.length()
        const ahead = toObj.dot(camDir) > 0
        if (ahead) {
          p.project(camera)
          const x = (p.x * 0.5 + 0.5) * size.width
          const y = (-p.y * 0.5 + 0.5) * size.height
          const inside = x > -40 && x < size.width + 40 && y > -20 && y < size.height + 20
          const star = group.startsWith('stars')
          const w = star ? 70 : 150
          const h = star ? 22 : 40
          const clash = placed.some((r) => Math.abs(r.x - x) < (r.w + w) / 2 && Math.abs(r.y - y) < (r.h + h) / 2)
          if (inside && !clash) {
            const near = Number(el.dataset.near ?? 0)
            const far = Number(el.dataset.far ?? 700)
            opacity = Math.min(1, Math.max(0, (far - dist) / (far * 0.35))) * (dist > near ? 1 : 0)
            if (opacity > 0.05) placed.push({ x, y, w, h })
            el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`
          }
        }
      }
      const prev = Number(el.dataset.op ?? 0)
      const next = prev + (opacity - prev) * 0.12
      if (Math.abs(next - prev) > 0.001 || (next === 0 && prev !== 0)) {
        el.dataset.op = next.toFixed(3)
        el.style.opacity = next < 0.01 ? '0' : next.toFixed(3)
        el.style.visibility = next < 0.01 ? 'hidden' : 'visible'
      }
    })
  })

  return null
}
