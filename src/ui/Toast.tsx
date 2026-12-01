import { useEffect } from 'react'
import { secrets } from '../content'
import { useStore } from '../lib/store'
import { audio } from '../lib/audio'

export function DiscoveryToast() {
  const id = useStore((s) => s.lastDiscovery)
  const clear = useStore((s) => s.clearLastDiscovery)
  useEffect(() => {
    if (!id) return
    audio.sfx('discover')
    const t = window.setTimeout(clear, 5500)
    return () => window.clearTimeout(t)
  }, [id, clear])
  const s = secrets.find((x) => x.id === id)
  if (!s) return null
  return (
    <div className="toast" role="status" key={id}>
      <span className="eyebrow">Nova descoberta</span>
      <b>{s.name}</b>
    </div>
  )
}
