import type { ThreeEvent } from '@react-three/fiber'
import { useStore } from '../lib/store'
import { audio } from '../lib/audio'

/** Handlers de ponteiro para corpos clicáveis (ignora arrastos e a fase de abertura). */
export function selectable(key: string, onSelect: () => void) {
  return {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      if (useStore.getState().phase !== 'explore') return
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
      if (useStore.getState().phase !== 'explore') return
      // Arrastos para girar a câmera não contam como clique.
      if (e.delta > 8) return
      e.stopPropagation()
      audio.sfx('select')
      onSelect()
    },
  }
}
