import { useStore, type Focus } from '../lib/store'
import { audio } from '../lib/audio'

/** Um nível acima na navegação. */
export function goBack() {
  const st = useStore.getState()
  const f = st.focus
  let next: Focus = { kind: 'overview' }
  if (f.kind === 'memory') next = { kind: 'constellation', id: f.constellationId }
  if (f.kind === 'overview') return
  audio.sfx('close')
  st.setFocus(next)
}

export function go(f: Focus) {
  audio.sfx('select')
  useStore.getState().setFocus(f)
}
