import { useEffect, useRef } from 'react'
import { constellations, moon, planets, secrets } from '../content'
import { useStore } from '../lib/store'
import { cameraRef, registry } from '../lib/registry'
import { IconClose } from './icons'
import { go } from './nav'

const S = 0.9 // escala mundo → SVG

/** Posição x/z no mundo a partir da matriz (evita importar three na interface). */
function xz(o: { matrixWorld: { elements: ArrayLike<number> } }) {
  const e = o.matrixWorld.elements
  return [e[12], e[14]] as const
}

/** Mapa de navegação: vista superior esquemática com a posição da câmera. */
export function MapOverlay() {
  const open = useStore((s) => s.mapOpen)
  const setOpen = useStore((s) => s.setMapOpen)
  const discoveries = useStore((s) => s.discoveries)
  const svg = useRef<SVGSVGElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    closeBtn.current?.focus({ preventScroll: true })
    return () => prev?.focus?.({ preventScroll: true })
  }, [open])

  useEffect(() => {
    if (!open) return
    let raf = 0
    const tick = () => {
      const root = svg.current
      if (root) {
        planets.forEach((p) => {
          const o = registry.get(`planet:${p.id}`)
          const el = root.querySelector<SVGGElement>(`[data-p="${p.id}"]`)
          if (o && el) {
            const [x, z] = xz(o)
            el.setAttribute('transform', `translate(${(x * S).toFixed(1)} ${(z * S).toFixed(1)})`)
          }
        })
        const m = registry.get('moon')
        const mel = root.querySelector<SVGGElement>('[data-p="moon"]')
        if (m && mel) {
          const [x, z] = xz(m)
          mel.setAttribute('transform', `translate(${(x * S).toFixed(1)} ${(z * S).toFixed(1)})`)
        }
        const cam = cameraRef.current
        const cel = root.querySelector<SVGGElement>('[data-cam]')
        if (cam && cel) {
          const e = cam.matrixWorld.elements
          // A câmera olha para -Z local.
          const ang = (Math.atan2(-e[10], -e[8]) * 180) / Math.PI
          const x = Math.max(-190, Math.min(190, e[12] * S))
          const z = Math.max(-190, Math.min(190, e[14] * S))
          cel.setAttribute('transform', `translate(${x.toFixed(1)} ${z.toFixed(1)}) rotate(${ang.toFixed(1)})`)
        }
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [open])

  if (!open) return null
  const found = secrets.filter((s) => discoveries.includes(s.id))

  return (
    <div className="map" role="dialog" aria-modal="true" aria-label="Mapa do universo">
      <button className="panel__close" ref={closeBtn} onClick={() => setOpen(false)} aria-label="Fechar mapa">
        <IconClose />
      </button>
      <div className="map__chart">
        <svg ref={svg} viewBox="-200 -200 400 400" aria-hidden>
          <defs>
            <radialGradient id="core">
              <stop offset="0" stopColor="#ffe7c2" stopOpacity="0.9" />
              <stop offset="0.25" stopColor="#a9bfff" stopOpacity="0.18" />
              <stop offset="1" stopColor="#5a3aa8" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle r={120 * S} fill="url(#core)" />
          {[60, 120, 180].map((r) => (
            <circle key={r} r={r} fill="none" stroke="rgba(214,222,255,0.06)" strokeDasharray="1 4" />
          ))}
          <path d="M-190 0H190M0 -190V190" stroke="rgba(214,222,255,0.05)" />
          {[...planets.map((p) => p.orbit), moon.orbit].map((o, i) => (
            <circle key={i} r={o.radius * S} fill="none" stroke="rgba(169,191,255,0.16)" strokeWidth={0.6} />
          ))}
          {constellations.map((c) => (
            <g
              key={c.id}
              className="hit"
              transform={`translate(${c.position[0] * S} ${c.position[2] * S})`}
              onClick={() => go({ kind: 'constellation', id: c.id })}
            >
              <circle r={16} fill="transparent" />
              {c.stars.map((s, i) => (
                <circle key={i} cx={s.at[0] * 9} cy={-s.at[1] * 9} r={1.4} fill={c.tint} />
              ))}
              <text y={20} textAnchor="middle">{c.numeral}</text>
            </g>
          ))}
          {planets.map((p) => (
            <g key={p.id} data-p={p.id} className="hit" onClick={() => go({ kind: 'planet', id: p.id })}>
              <circle r={12} fill="transparent" />
              <circle r={Math.max(2.4, p.radius * 0.7)} fill={p.look.palette[1]} stroke={p.look.atmosphere} strokeOpacity={0.6} />
              <text y={-8} textAnchor="middle">{p.numeral}</text>
            </g>
          ))}
          <g data-p="moon" className="hit" onClick={() => go({ kind: 'moon' })}>
            <circle r={12} fill="transparent" />
            <circle r={2.6} fill="#d9dce6" />
            <text y={-8} textAnchor="middle">Lua</text>
          </g>
          <g data-cam>
            <path d="M8 0L-5 -5L-2 0L-5 5Z" fill="#d9b878" />
            <circle r={14} fill="none" stroke="rgba(217,184,120,0.35)" />
          </g>
        </svg>
      </div>
      <div className="map__side">
        <div className="map__group">
          <h3>Constelações</h3>
          {constellations.map((c) => (
            <button key={c.id} className="map__item" onClick={() => go({ kind: 'constellation', id: c.id })}>
              <small>{c.numeral}</small>
              {c.name}
            </button>
          ))}
        </div>
        <div className="map__group">
          <h3>Planetas</h3>
          {planets.map((p) => (
            <button key={p.id} className="map__item" onClick={() => go({ kind: 'planet', id: p.id })}>
              <small>{p.numeral}</small>
              {p.name}
            </button>
          ))}
          <button className="map__item" onClick={() => go({ kind: 'moon' })}>
            <small>☾︎</small>
            {moon.name}
          </button>
          <button className="map__item" onClick={() => go({ kind: 'overview' })}>
            <small>◦</small>
            Visão geral
          </button>
        </div>
        <div className="map__group">
          <h3>
            Descobertas · {found.length}/{secrets.length}
          </h3>
          {found.length === 0 && <p className="map__how">Há segredos escondidos pelo universo.</p>}
          {found.map((s) => (
            <button key={s.id} className="map__item" onClick={() => go({ kind: 'secret', id: s.id })}>
              <small>✧︎</small>
              {s.name}
            </button>
          ))}
        </div>
        <div className="map__group">
          <h3>Como navegar</h3>
          <div className="map__how">
            <span><b>Arrastar</b>gira a câmera ao redor</span>
            <span><b>Pinça · roda</b>aproxima e afasta</span>
            <span><b>Dois dedos · botão direito</b>desloca</span>
            <span><b>Tocar</b>viaja até um astro</span>
            <span><b>Esc</b>volta um nível · <b>M</b>mapa</span>
          </div>
        </div>
      </div>
    </div>
  )
}
