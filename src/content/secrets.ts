import type { Secret } from './types'

/**
 * Segredos do universo — descobertas escondidas durante a exploração.
 * O progresso fica salvo no navegador (localStorage).
 *
 * Tipos:
 *  - 'comet':       um cometa que cruza o céu de tempos em tempos; toque nele para descobrir.
 *  - 'hidden-star': uma estrela discreta em um ponto pouco óbvio do universo.
 *  - 'anomaly':     um corpo celeste misterioso.
 *
 * O conteúdo aceita os mesmos campos de uma memória (title, text, cover, audio...).
 * Dica: uma "mensagem secreta" é apenas `content: { text: ['...'] }`.
 */
export const secrets: Secret[] = [
  {
    id: 'cometa-errante',
    kind: 'comet',
    name: 'Cometa errante',
    content: {},
  },
  {
    id: 'estrela-escondida',
    kind: 'hidden-star',
    name: 'Estrela escondida',
    // Abaixo do disco da galáxia.
    position: [6, -58, 24],
    content: {},
  },
  {
    id: 'estrela-rara',
    kind: 'hidden-star',
    name: 'Memória rara',
    rare: true,
    // Além da constelação V.
    position: [176, 96, -150],
    content: {},
  },
  {
    id: 'anomalia',
    kind: 'anomaly',
    name: 'Anomalia silenciosa',
    position: [-118, -34, 104],
    content: {},
  },
]
