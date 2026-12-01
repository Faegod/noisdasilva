import { Vector3 } from 'three'

/** Uniforms globais compartilhados por todos os materiais. Mutados pelo Director. */
export const U = {
  uTime: { value: 0 },
  /** 0→1 durante a abertura: estrelas surgem. */
  uStarReveal: { value: 0 },
  /** 0→1 durante a abertura: a galáxia se forma. */
  uFormation: { value: 0 },
  /** Brilho do ambiente de fundo (atenuado ao focar algo). */
  uDim: { value: 1 },
  /** Planetas, constelações e segredos (0 na abertura e no encerramento lunar). */
  uBodies: { value: 0 },
  uPixelRatio: { value: 1 },
}

/** Relógio orbital: desacelera até parar quando um astro está em foco. */
export const orbit = { clock: 0, scale: 1 }

/** Posição da fonte de luz (núcleo galáctico). */
export const LIGHT_POS = new Vector3(0, 0, 0)

export const GALAXY_RADIUS = 120

/** Linha do tempo da abertura, em segundos. */
export const INTRO = {
  stars: [0.8, 7.5] as const,
  galaxy: [3.2, 13.5] as const,
  date: 8.2,
  title: 10.8,
  subtitle: 13.4,
  button: 15.6,
}

export const INTRO_REDUCED = {
  stars: [0, 1.2] as const,
  galaxy: [0, 1.5] as const,
  date: 0.6,
  title: 1.2,
  subtitle: 1.8,
  button: 2.4,
}

export function smooth(e0: number, e1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

export function damp(current: number, target: number, lambda: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt))
}

/** Posição orbital (mundo) para um corpo com órbita circular inclinada. */
export function orbitPosition(
  o: { radius: number; speed: number; phase: number; inclination?: number },
  clock: number,
  out: Vector3,
) {
  const a = o.phase + clock * o.speed
  const inc = ((o.inclination ?? 0) * Math.PI) / 180
  const x = Math.cos(a) * o.radius
  const z = Math.sin(a) * o.radius
  return out.set(x, z * Math.sin(inc), z * Math.cos(inc))
}

/** Gerador pseudoaleatório determinístico. */
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function gaussian(rand: () => number) {
  let u = 0
  let v = 0
  while (u === 0) u = rand()
  while (v === 0) v = rand()
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v)
}
