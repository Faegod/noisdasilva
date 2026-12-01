import { useEffect, useRef, useState } from 'react'
import { constellations, getMemory, memoryOrder, planets, secrets } from '../content'
import { useStore, focusKey, type Focus } from '../lib/store'
import { audio } from '../lib/audio'
import { Entry } from './Entry'
import { IconClose } from './icons'
import { go, goBack } from './nav'

function MemoryBody({ f }: { f: Extract<Focus, { kind: 'memory' }> }) {
  const c = constellations.find((x) => x.id === f.constellationId)
  const idx = memoryOrder.findIndex((m) => m.memoryId === f.memoryId)
  const memory = getMemory(f.memoryId)
  if (!c) return null
  const local = c.stars.findIndex((s) => s.memoryId === f.memoryId)
  const prev = memoryOrder[(idx - 1 + memoryOrder.length) % memoryOrder.length]
  const next = memoryOrder[(idx + 1) % memoryOrder.length]
  const label = (m: typeof prev) => {
    const cc = constellations.find((x) => x.id === m.constellationId)!
    return getMemory(m.memoryId).title ?? `${cc.numeral} · Estrela ${m.index + 1}`
  }
  return (
    <Entry
      eyebrow={
        <>
          Constelação {c.numeral} · Estrela {String(local + 1).padStart(2, '0')}/{String(c.stars.length).padStart(2, '0')}
        </>
      }
      fallbackTitle="Memória ainda não escrita"
      content={memory}
      devPath={`src/content/memories.ts → id '${memory.id}'`}
      footer={
        memoryOrder.length > 1 && (
          <nav className="entry__nav" aria-label="Navegar entre memórias">
            <button onClick={() => go({ kind: 'memory', constellationId: prev.constellationId, memoryId: prev.memoryId })}>
              <small>Anterior</small>
              <span>{label(prev)}</span>
            </button>
            <button onClick={() => go({ kind: 'memory', constellationId: next.constellationId, memoryId: next.memoryId })}>
              <small>Próxima</small>
              <span>{label(next)}</span>
            </button>
          </nav>
        )
      }
    />
  )
}

function PlanetBody({ id }: { id: string }) {
  const p = planets.find((x) => x.id === id)
  if (!p) return null
  return (
    <Entry
      eyebrow={<>Planeta {p.numeral}</>}
      fallbackTitle={p.name}
      content={{ ...p.content, title: p.content.title ?? p.name }}
      devPath={`src/content/planets.ts → '${p.id}'.content`}
      emptyNote="Espaço reservado para textos, fotografias, vídeos e áudios."
    />
  )
}

function SecretBody({ id }: { id: string }) {
  const s = secrets.find((x) => x.id === id)
  if (!s) return null
  return (
    <Entry
      eyebrow={<>Descoberta · {s.rare ? 'rara' : 'segredo do universo'}</>}
      fallbackTitle={s.name}
      content={{ ...s.content, title: s.content.title ?? s.name }}
      devPath={`src/content/secrets.ts → '${s.id}'.content`}
      emptyNote="Espaço reservado para uma mensagem secreta."
    />
  )
}

/** Painel lateral (desktop) ou folha inferior (celular) com o conteúdo do astro em foco. */
export function Panels() {
  const focus = useStore((s) => s.focus)
  const flying = useStore((s) => s.flying)
  const [shown, setShown] = useState<Focus | null>(null)
  const [leaving, setLeaving] = useState(false)
  const scroll = useRef<HTMLDivElement>(null)
  const close = useRef<HTMLButtonElement>(null)

  const wantsPanel = focus.kind === 'memory' || focus.kind === 'planet' || focus.kind === 'secret'

  useEffect(() => {
    if (wantsPanel && !flying) {
      setLeaving(false)
      setShown(focus)
      audio.sfx('open')
      scroll.current?.scrollTo({ top: 0 })
      return
    }
    if ((!wantsPanel || flying) && shown) {
      setLeaving(true)
      const t = window.setTimeout(() => {
        setShown(null)
        setLeaving(false)
      }, 600)
      return () => window.clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsPanel, flying, focusKey(focus)])

  // Acessibilidade: leva o foco ao painel quando ele abre.
  const shownKey = shown ? focusKey(shown) : null
  useEffect(() => {
    if (shownKey) close.current?.focus({ preventScroll: true })
  }, [shownKey])

  if (!shown) return null

  return (
    <aside className="panel" data-leaving={leaving} key={focusKey(shown)} aria-label="Conteúdo">
      <button className="panel__close" ref={close} onClick={goBack} aria-label="Fechar e voltar">
        <IconClose />
      </button>
      <div className="panel__scroll" ref={scroll}>
        {shown.kind === 'memory' && <MemoryBody f={shown} />}
        {shown.kind === 'planet' && <PlanetBody id={shown.id} />}
        {shown.kind === 'secret' && <SecretBody id={shown.id} />}
      </div>
    </aside>
  )
}
