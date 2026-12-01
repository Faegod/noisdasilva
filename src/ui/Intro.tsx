import { useEffect, useState } from 'react'
import { config } from '../content'
import { useStore } from '../lib/store'
import { audio } from '../lib/audio'
import { INTRO, INTRO_REDUCED } from '../scene/shared'

/** Sobreposição tipográfica da abertura. A câmera e o céu são conduzidos pela cena. */
export function Intro() {
  const startedAt = useStore((s) => s.introStartedAt)
  const phase = useStore((s) => s.phase)
  const reduced = useStore((s) => s.reducedMotion)
  const beginTravel = useStore((s) => s.beginTravel)
  const [step, setStep] = useState(0)
  const timeline = reduced ? INTRO_REDUCED : INTRO

  useEffect(() => {
    if (startedAt === null) return
    const marks = [timeline.date, timeline.title, timeline.subtitle, timeline.button]
    const timers = marks.map((t, i) =>
      window.setTimeout(() => setStep((s) => Math.max(s, i + 1)), Math.max(0, t * 1000 - (performance.now() - startedAt))),
    )
    return () => timers.forEach(window.clearTimeout)
  }, [startedAt, timeline])

  const leaving = phase !== 'intro'
  const go = (skipped: boolean) => {
    audio.unlock()
    audio.sfx('travel')
    audio.startAmbient()
    beginTravel(skipped)
  }

  // Letras do título com atraso progressivo (revelação "respirada").
  const words = config.title.split(' ')
  let n = 0

  return (
    <>
      <div className="intro" data-leaving={leaving}>
        <div className="intro__stack">
          <div className="intro__date" data-on={step >= 1}>{config.startDateLabel}</div>
          <h1 className="intro__title" data-on={step >= 2} aria-label={config.title}>
            {words.map((w, wi) => (
              <span className="w" key={wi} aria-hidden>
                {[...w].map((ch) => {
                  const d = n++ * 0.11
                  return (
                    <span className="ch" key={n} style={{ transitionDelay: `${d}s` }}>
                      {ch}
                    </span>
                  )
                })}
                {wi < words.length - 1 && <span className="ch">&nbsp;</span>}
              </span>
            ))}
          </h1>
          <p className="intro__subtitle" data-on={step >= 3}>{config.subtitle}</p>
          <div className="intro__cta" data-on={step >= 4 && !leaving}>
            <button className="cta" onClick={() => go(false)} tabIndex={step >= 4 ? 0 : -1}>
              <span className="cta__orbit" aria-hidden />
              <span className="cta__label">{config.startButton}</span>
            </button>
          </div>
        </div>
      </div>
      {!leaving && startedAt !== null && step < 4 && (
        <button className="skip" onClick={() => go(true)}>
          Pular abertura
        </button>
      )}
    </>
  )
}

/** Portal de entrada: garante o primeiro gesto (necessário para som em navegadores móveis). */
export function Gate({ ready, onEnter }: { ready: boolean; onEnter: (sound: boolean) => void }) {
  const [hidden, setHidden] = useState(false)
  if (!ready) return null
  const enter = (sound: boolean) => {
    setHidden(true)
    onEnter(sound)
  }
  return (
    <div className="gate" data-hidden={hidden}>
      {!hidden && (
        <div className="gate__inner">
          <span className="eyebrow gate__note">Melhor com fones de ouvido</span>
          <div className="gate__actions">
            <button className="cta" onClick={() => enter(true)} autoFocus>
              <span className="cta__orbit" aria-hidden />
              <span className="cta__label">Entrar</span>
            </button>
            <button className="gate__alt" onClick={() => enter(false)}>
              Entrar sem som
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
