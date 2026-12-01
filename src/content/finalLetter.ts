import type { FinalLetter } from './types'

/**
 * A carta revelada na Lua, o momento final da experiência.
 *
 * Exemplo:
 *   greeting: 'Para você,',
 *   paragraphs: ['Primeiro parágrafo.', 'Segundo parágrafo.'],
 *   signature: 'Com amor, ...',
 *   narration: { src: 'media/audio/carta.mp3' },
 *   finalMessage: 'Uma frase para fechar.',
 */
export const finalLetter: FinalLetter = {
  greeting: undefined,
  paragraphs: [],
  signature: undefined,
  narration: undefined,
  finalMessage: undefined,
}
