import { useEffect, useState } from 'react'
import { finalLetter } from '../content'
import { useStore } from '../lib/store'
import { audio } from '../lib/audio'
import { AudioPlayer } from './Media'

/** Encerramento na Lua: carta que se desdobra, narração e mensagem final. */
export function MoonFinale() {
  const focus = useStore((s) => s.focus)
  const flying = useStore((s) => s.flying)
  const setFocus = useStore((s) => s.setFocus)
  const [stage, setStage] = useState<'none' | 'letter' | 'final'>('none')
  const active = focus.kind === 'moon'

  useEffect(() => {
    if (!active) {
      setStage('none')
      audio.setMood('normal')
      return
    }
    audio.setMood('intimate')
    if (flying) return
    const t = window.setTimeout(() => setStage('letter'), 1400)
    return () => window.clearTimeout(t)
  }, [active, flying])

  if (!active || stage === 'none') return null

  const L = finalLetter
  const hasLetter = L.paragraphs.length > 0 || L.greeting || L.signature
  const back = () => {
    audio.sfx('close')
    setFocus({ kind: 'overview' })
  }

  return (
    <>
      {stage === 'letter' && (
        <div className="finale">
          <div className="letter" role="dialog" aria-label="Carta">
            <div className="letter__sheet" tabIndex={-1} ref={(el) => el?.focus({ preventScroll: true })}>
              <div className="letter__seal">
                <span className="eyebrow" style={{ color: 'var(--gold)' }}>Carta</span>
                <span className="rule" />
                <span className="eyebrow">01 · 12</span>
              </div>
              {hasLetter ? (
                <>
                  {L.greeting && <p className="letter__greeting">{L.greeting}</p>}
                  <div className="letter__body">
                    {L.paragraphs.map((p, i) => (
                      <p key={i} style={{ animationDelay: `${1.8 + i * 0.9}s` }}>
                        {p}
                      </p>
                    ))}
                  </div>
                  {L.signature && (
                    <p className="letter__signature" style={{ animationDelay: `${2.2 + L.paragraphs.length * 0.9}s` }}>
                      {L.signature}
                    </p>
                  )}
                </>
              ) : (
                <div className="letter__empty">
                  <div className="entry__placeholder-lines" aria-hidden>
                    <i style={{ width: '34%' }} />
                    <i style={{ width: '100%' }} />
                    <i style={{ width: '94%' }} />
                    <i style={{ width: '97%' }} />
                    <i style={{ width: '62%' }} />
                  </div>
                  <p className="entry__empty-note">Espaço reservado para a carta.</p>
                  {import.meta.env.DEV && <div className="dev-hint">editar em src/content/finalLetter.ts</div>}
                </div>
              )}
              {L.narration && (
                <div style={{ marginTop: 28 }}>
                  <AudioPlayer track={L.narration} label="Narração" />
                </div>
              )}
            </div>
            <div className="letter__actions">
              <button className="hud__back" style={{ position: 'static', transform: 'none' }} onClick={back}>
                Voltar ao universo
              </button>
              <button
                className="cta"
                onClick={() => {
                  audio.sfx('open')
                  setStage('final')
                }}
              >
                <span className="cta__label">Continuar</span>
                <span className="cta__orbit" aria-hidden />
              </button>
            </div>
          </div>
        </div>
      )}
      {stage === 'final' && (
        <>
          <p className="final-message" style={{ opacity: L.finalMessage ? undefined : 0.35 }}>
            {L.finalMessage ?? 'Mensagem final'}
          </p>
          <div className="finale" style={{ alignItems: 'end' }}>
            <button className="cta" onClick={back} style={{ marginBottom: '8vh', animation: 'rise 2s 2.5s both' }}>
              <span className="cta__orbit" aria-hidden />
              <span className="cta__label">Voltar ao universo</span>
            </button>
          </div>
        </>
      )}
    </>
  )
}
