import type { Planet } from './types'

/**
 * Os quatro planetas especiais.
 *
 * `look` define a aparência procedural (superfície, cores, atmosfera, anéis).
 * `content` recebe o que será exibido ao visitar o planeta — mesmos campos de uma memória:
 *   title, date, cover, gallery, text, audio, video.
 *
 * Exemplo:
 *   content: {
 *     text: ['Um parágrafo sobre as nossas risadas.'],
 *     gallery: [{ src: 'media/photos/risada-1.jpg' }],
 *     audio: { src: 'media/audio/risadas.mp3' },
 *   },
 */
export const planets: Planet[] = [
  {
    id: 'risadas',
    numeral: 'α',
    name: 'Planeta das Risadas',
    radius: 4.6,
    orbit: { radius: 34, speed: 0.018, phase: 0.6, inclination: 6 },
    look: {
      surface: 'gas',
      palette: ['#6b2f1a', '#d98a4e', '#f6dfb4'],
      atmosphere: '#ffc98a',
      atmosphereStrength: 1.0,
      rings: { inner: 1.45, outer: 1.9, color: '#e9cfa2', opacity: 0.5, tilt: 14 },
      axialTilt: 12,
      spin: 0.12,
      seed: 3,
    },
    content: {},
  },
  {
    id: 'saudade',
    numeral: 'β',
    name: 'Planeta da Saudade',
    radius: 3.2,
    orbit: { radius: 50, speed: 0.012, phase: 2.4, inclination: -9 },
    look: {
      surface: 'ice',
      palette: ['#1b2f4a', '#6f93b6', '#d4e4f4'],
      atmosphere: '#8fc2ff',
      atmosphereStrength: 1.3,
      clouds: 0.55,
      axialTilt: 24,
      spin: 0.05,
      seed: 11,
    },
    content: {},
  },
  {
    id: 'gratidao',
    numeral: 'γ',
    name: 'Planeta da Gratidão',
    radius: 3.6,
    orbit: { radius: 66, speed: 0.009, phase: 4.1, inclination: 4 },
    look: {
      surface: 'lava',
      palette: ['#0d0b0c', '#3a2a25', '#ffb347'],
      atmosphere: '#ffb070',
      atmosphereStrength: 0.7,
      axialTilt: 8,
      spin: 0.06,
      seed: 27,
    },
    content: {},
  },
  {
    id: 'sonhos',
    numeral: 'δ',
    name: 'Planeta dos Sonhos',
    radius: 5.8,
    orbit: { radius: 86, speed: 0.0065, phase: 5.5, inclination: -5 },
    look: {
      surface: 'gas',
      palette: ['#1c1240', '#6a4fb3', '#d9c8ff'],
      atmosphere: '#a88bff',
      atmosphereStrength: 1.2,
      clouds: 0.2,
      rings: { inner: 1.4, outer: 2.35, color: '#c9c0e6', opacity: 0.55, tilt: 28 },
      axialTilt: 26,
      spin: 0.08,
      seed: 42,
    },
    content: {},
  },
]

/** A Lua do encerramento — posição e aparência. O texto fica em finalLetter.ts. */
export const moon = {
  name: 'A Lua',
  radius: 2.6,
  orbit: { radius: 104, speed: 0.004, phase: 1.2, inclination: 10 },
}
