import { useEffect, useState } from 'react'
import { config } from '../content'
import { elapsedSince } from '../lib/time'

const plural = (n: number, s: string, p: string) => (n === 1 ? s : p)
const pad = (n: number) => String(n).padStart(2, '0')

/** Contador em tempo real desde o início (fuso America/Sao_Paulo). */
export function Counter() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])
  const e = elapsedSince(config.startDate, config.timeZone, now)
  return (
    <div className="counter" aria-label="Tempo juntos">
      <div className="counter__label">Tempo em órbita</div>
      <div className="counter__main">
        <span><b>{e.years}</b> {plural(e.years, 'ano', 'anos')}</span>
        <span><b>{e.months}</b> {plural(e.months, 'mês', 'meses')}</span>
        <span><b>{e.days}</b> {plural(e.days, 'dia', 'dias')}</span>
      </div>
      <div className="counter__clock" aria-hidden>
        {pad(e.hours)}h {pad(e.minutes)}m {pad(e.seconds)}s
      </div>
    </div>
  )
}
