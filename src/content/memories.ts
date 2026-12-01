import type { Memory } from './types'

/**
 * Memórias do universo. Cada estrela de constelação aponta para um `id` daqui.
 *
 * Todos os campos além de `id` são opcionais. Uma memória vazia aparece como
 * uma estrela "ainda não escrita", com layout completo pronto para receber conteúdo.
 *
 * Exemplo de memória preenchida (copie, descomente e ajuste):
 *
 * {
 *   id: 'c1-m1',
 *   title: 'O primeiro encontro',
 *   date: '01.12.2023',
 *   cover: { src: 'media/photos/primeiro-encontro.jpg', alt: 'Nós dois no café' },
 *   gallery: [
 *     { src: 'media/photos/primeiro-encontro-2.jpg', caption: 'Mais tarde, na praça' },
 *   ],
 *   text: [
 *     'Primeiro parágrafo.',
 *     'Segundo parágrafo.',
 *   ],
 *   audio: { src: 'media/audio/primeiro-encontro.mp3', title: 'Nossa música' },
 *   video: { src: 'media/videos/primeiro-encontro.mp4', poster: 'media/photos/capa.jpg' },
 * },
 */
export const memories: Memory[] = [
  // I — Onde tudo começou
  { id: 'c1-m1' },
  { id: 'c1-m2' },
  { id: 'c1-m3' },

  // II — Primeiras órbitas
  { id: 'c2-m1' },
  { id: 'c2-m2' },
  { id: 'c2-m3' },

  // III — Crescendo juntos
  { id: 'c3-m1' },
  { id: 'c3-m2' },
  { id: 'c3-m3' },

  // IV — Nosso presente
  { id: 'c4-m1' },
  { id: 'c4-m2' },
  { id: 'c4-m3' },

  // V — Nosso infinito
  { id: 'c5-m1' },
  { id: 'c5-m2' },
  { id: 'c5-m3' },
]
