import { useEffect, useSyncExternalStore } from 'react'
import { constellations, planets, secrets } from '../content'
import { useStore } from '../lib/store'
import { audio } from '../lib/audio'
import { Counter } from './Counter'
import { IconBack, IconDrag, IconMap, IconPinch, IconSound, IconSpark, IconTap } from './icons'
import { goBack } from './nav'
import { isTouch } from '../lib/webgl'

function crumb(focus: ReturnType<typeof useStore.getState>['focus']): string {
  switch (focus.kind) {
    case 'overview':
      return 'Visão geral'
    case 'constellation':
    case 'memory': {
      const id = focus.kind === 'memory' ? focus.constellationId : focus.id
      const c = constellations.find((x) => x.id === id)
      return c ? `Constelação ${c.numeral} — ${c.name}` : ''
    }
    case 'planet':
      return planets.find((p) => p.id === focus.id)?.name ?? ''
    case 'moon':
      return 'A Lua'
    case 'secret':
      return 'Descoberta'
  }
}

function AudioTool() {
  const st = useSyncExternalStore(audio.subscribe, audio.getState)
  return (
    <div className="hud__audio" style={{ display: 'inline-flex', alignItems: 'center' }}>
      <span className="volume">
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={st.volume}
          onChange={(e) => audio.setVolume(Number(e.target.value))}
          aria-label="Volume"
        />
      </span>
      <button
        className="tool"
        aria-pressed={!st.muted}
        aria-label={st.muted ? 'Ativar som' : 'Silenciar'}
        onClick={() => {
          audio.unlock()
          audio.setMuted(!st.muted)
        }}
      >
        <IconSound muted={st.muted} />
        <span className="tool__text">{st.muted ? 'Som' : 'Som'}</span>
      </button>
    </div>
  )
}

function Guide() {
  const seen = useStore((s) => s.guideSeen)
  const focus = useStore((s) => s.focus)
  const mark = useStore((s) => s.markGuideSeen)
  useEffect(() => {
    if (seen) return
    const t = window.setTimeout(mark, 11000)
    return () => window.clearTimeout(t)
  }, [seen, mark])
  if (seen || focus.kind !== 'overview') return null
  return (
    <div className="guide" role="note">
      <span><IconDrag /> Arraste para girar</span>
      <span><IconPinch /> {isTouch ? 'Pinça para aproximar' : 'Role para aproximar'}</span>
      <span><IconTap /> Toque em um astro</span>
    </div>
  )
}

export function Hud() {
  const phase = useStore((s) => s.phase)
  const focus = useStore((s) => s.focus)
  const flying = useStore((s) => s.flying)
  const mapOpen = useStore((s) => s.mapOpen)
  const setMapOpen = useStore((s) => s.setMapOpen)
  const discoveries = useStore((s) => s.discoveries)
  const on = phase === 'explore'
  const panel = focus.kind === 'memory' || focus.kind === 'planet' || focus.kind === 'secret'
  const constellation = focus.kind === 'constellation' ? constellations.find((c) => c.id === focus.id) : null

  // Atalhos de teclado.
  useEffect(() => {
    if (!on) return
    const onKey = (e: KeyboardEvent) => {
      const st = useStore.getState()
      if (e.target instanceof HTMLInputElement) return
      if (e.key === 'Escape') {
        if (st.mapOpen) st.setMapOpen(false)
        else goBack()
      }
      if (e.key.toLowerCase() === 'm') st.setMapOpen(!st.mapOpen)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [on])

  if (phase === 'intro') return null

  return (
    <div className="hud" data-on={on} data-panel={panel}>
      <div className="hud__brand">
        <button className="hud__brand-title" onClick={() => goBackToOverview()} aria-label="Voltar à visão geral">
          Nosso Universo
        </button>
        <div className="hud__crumb" aria-live="polite">{crumb(focus)}</div>
      </div>

      <div className="hud__tools">
        <span
          className={`tool ${discoveries.length ? 'tool--found' : ''}`}
          title="Segredos descobertos"
          aria-label={`${discoveries.length} de ${secrets.length} segredos descobertos`}
          role="status"
        >
          <IconSpark />
          <span className="tool__count">
            {discoveries.length}/{secrets.length}
          </span>
        </span>
        <AudioTool />
        <button className="tool" aria-expanded={mapOpen} onClick={() => setMapOpen(!mapOpen)}>
          <IconMap />
          <span className="tool__text">Mapa</span>
        </button>
      </div>

      {focus.kind !== 'moon' && <Counter />}

      {constellation && !flying && (
        <div className="focus-title reveal" key={constellation.id}>
          <span className="focus-title__numeral">{constellation.numeral}</span>
          <span className="focus-title__name">{constellation.name}</span>
          {constellation.subtitle && <span className="focus-title__hint">{constellation.subtitle}</span>}
          <span className="focus-title__hint">Toque em uma estrela para abrir a memória</span>
        </div>
      )}

      {focus.kind !== 'overview' && focus.kind !== 'moon' && (
        <button className="hud__back" onClick={goBackToOverview} style={{ opacity: flying ? 0.4 : 1 }}>
          <IconBack />
          Visão geral
        </button>
      )}

      {on && <Guide />}
    </div>
  )
}

function goBackToOverview() {
  const st = useStore.getState()
  if (st.focus.kind === 'overview') return
  audio.sfx('close')
  st.setFocus({ kind: 'overview' })
}
