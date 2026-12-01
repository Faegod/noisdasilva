/**
 * Contador do relacionamento no fuso configurado (America/Sao_Paulo).
 * Calcula anos, meses e dias de calendário + horas/min/s.
 */
export interface Elapsed {
  years: number
  months: number
  days: number
  hours: number
  minutes: number
  seconds: number
  totalDays: number
}

function zonedParts(date: Date, timeZone: string) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  })
  const p: Record<string, number> = {}
  for (const part of fmt.formatToParts(date)) {
    if (part.type !== 'literal') p[part.type] = Number(part.value)
  }
  return { y: p.year, mo: p.month, d: p.day, h: p.hour % 24, mi: p.minute, s: p.second }
}

function daysInMonth(y: number, m: number) {
  return new Date(Date.UTC(y, m, 0)).getUTCDate()
}

export function elapsedSince(startISO: string, timeZone: string, now = new Date()): Elapsed {
  const [sy, sm, sd] = startISO.split('-').map(Number)
  const n = zonedParts(now, timeZone)

  let years = n.y - sy
  let months = n.mo - sm
  let days = n.d - sd
  const hours = n.h
  const minutes = n.mi
  const seconds = n.s

  if (days < 0) {
    months -= 1
    const pm = n.mo - 1 === 0 ? 12 : n.mo - 1
    const py = n.mo - 1 === 0 ? n.y - 1 : n.y
    days += daysInMonth(py, pm)
  }
  if (months < 0) {
    years -= 1
    months += 12
  }

  const startUTC = Date.UTC(sy, sm - 1, sd)
  const nowUTC = Date.UTC(n.y, n.mo - 1, n.d)
  const totalDays = Math.floor((nowUTC - startUTC) / 86400000)

  if (years < 0) return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0, totalDays: 0 }
  return { years, months, days, hours, minutes, seconds, totalDays }
}
