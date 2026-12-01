import type { ThreeEvent } from '@react-three/fiber'
import type { Object3D } from 'three'
import { U } from './shared'
import { useStore } from '../lib/store'
import { audio } from '../lib/audio'

/** O Raycaster do three ignora `visible`: checamos a cadeia de pais manualmente. */
function shown(o: Object3D | null): boolean {
  for (; o; o = o.parent) if (!o.visible) return false
  return true
}

function active(e: ThreeEvent<PointerEvent | MouseEvent>) {
  return useStore.getState().phase === 'explore' && shown(e.eventObject) && U.uBodies.value > 0.5
}

/** Handlers de ponteiro para corpos clicáveis (ignora arrastos e a fase de abertura). */
export function selectable(key: string, onSelect: () => void) {
  return {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      if (!active(e)) return
      e.stopPropagation()
      useStore.getState().setHovered(key)
      if (e.pointerType === 'mouse') audio.sfx('hover')
      document.body.style.cursor = 'pointer'
    },
    onPointerOut: () => {
      if (useStore.getState().hovered === key) useStore.getState().setHovered(null)
      document.body.style.cursor = ''
    },
    onClick: (e: ThreeEvent<MouseEvent>) => {
      if (!active(e)) return
      // Arrastos para girar a câmera não contam como clique.
      if (e.delta > 8) return
      e.stopPropagation()
      audio.sfx('select')
      onSelect()
    },
  }
}
