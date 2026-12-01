import { useEffect, useRef } from 'react'
import { config, constellations, finalLetter, getMemory, planets } from '../content'
import { Counter } from './Counter'
import { Entry } from './Entry'

/** Versão 2D para dispositivos sem WebGL: céu em canvas e todo o conteúdo navegável. */
export function Fallback() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = canvas.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const stars = Array.from({ length: 420 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.pow(Math.random(), 4) * 1.6 + 0.3,
      p: Math.random() * Math.PI * 2,
    }))
    let raf = 0
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const resize = () => {
      c.width = window.innerWidth * dpr
      c.height = window.innerHeight * dpr
      if (reduced) draw(0)
    }
    const draw = (t: number) => {
      const w = c.width
      const h = c.height
      const g = ctx.createRadialGradient(w * 0.7, h * 0.3, 0, w * 0.7, h * 0.3, Math.max(w, h) * 0.8)
      g.addColorStop(0, 'rgba(60,45,130,0.35)')
      g.addColorStop(0.5, 'rgba(20,30,80,0.15)')
      g.addColorStop(1, 'rgba(1,2,7,1)')
      ctx.fillStyle = '#010207'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      for (const s of stars) {
        const a = 0.5 + 0.5 * Math.sin(t * 0.001 + s.p)
        ctx.globalAlpha = 0.35 + a * 0.65
        ctx.fillStyle = '#eef1ff'
        ctx.beginPath()
        ctx.arc(s.x * w, s.y * h, s.r * dpr, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      if (!reduced) raf = requestAnimationFrame(draw)
    }
    resize()
    window.addEventListener('resize', resize)
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <div className="fallback">
      <canvas ref={canvas} aria-hidden />
      <main className="fallback__content">
        <header style={{ display: 'grid', gap: 18 }}>
          <span className="intro__date" data-on="true">{config.startDateLabel}</span>
          <h1 className="intro__title" style={{ textAlign: 'left' }}>{config.title}</h1>
          <p className="intro__subtitle" data-on="true" style={{ textAlign: 'left' }}>{config.subtitle}</p>
          <span className="fallback__note">Versão simplificada — este dispositivo não oferece gráficos 3D.</span>
          <div style={{ position: 'relative' }}>
            <div className="counter" style={{ position: 'static' }}>
              <Counter />
            </div>
          </div>
        </header>
        {constellations.map((c) => (
          <section key={c.id} style={{ display: 'grid', gap: 36 }}>
            <div className="focus-title" style={{ position: 'static', transform: 'none', textAlign: 'left', width: 'auto' }}>
              <span className="focus-title__numeral">{c.numeral}</span>
              <span className="focus-title__name">{c.name}</span>
            </div>
            {c.stars.map((s, i) => (
              <Entry
                key={s.memoryId}
                eyebrow={<>Estrela {String(i + 1).padStart(2, '0')}</>}
                fallbackTitle="Memória ainda não escrita"
                content={getMemory(s.memoryId)}
              />
            ))}
          </section>
        ))}
        {planets.map((p) => (
          <Entry
            key={p.id}
            eyebrow={<>Planeta {p.numeral}</>}
            fallbackTitle={p.name}
            content={{ ...p.content, title: p.content.title ?? p.name }}
          />
        ))}
        <section className="letter__sheet" style={{ animation: 'none' }}>
          <div className="letter__seal"><span className="eyebrow">Carta</span><span className="rule" /></div>
          {finalLetter.greeting && <p className="letter__greeting">{finalLetter.greeting}</p>}
          {finalLetter.paragraphs.map((p, i) => (
            <p key={i} style={{ fontSize: 20, lineHeight: 1.6 }}>{p}</p>
          ))}
          {finalLetter.paragraphs.length === 0 && <p className="entry__empty-note">Espaço reservado para a carta.</p>}
          {finalLetter.signature && <p className="letter__signature" style={{ opacity: 1, animation: 'none' }}>{finalLetter.signature}</p>}
          {finalLetter.finalMessage && <p className="letter__greeting" style={{ marginTop: 32 }}>{finalLetter.finalMessage}</p>}
        </section>
      </main>
    </div>
  )
}
