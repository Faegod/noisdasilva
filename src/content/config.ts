import type { SiteConfig } from './types'

/**
 * Configurações gerais do Nosso Universo.
 * Veja PERSONALIZACAO.md para o passo a passo completo.
 */
export const config: SiteConfig = {
  title: 'Nosso Universo',
  subtitle: 'Três anos de memórias espalhadas pelo infinito.',

  // Início do relacionamento (AAAA-MM-DD). O contador usa o fuso abaixo.
  startDate: '2023-12-01',
  timeZone: 'America/Sao_Paulo',
  startDateLabel: '01.12.2023',

  startButton: 'Começar nossa jornada',

  audio: {
    // Coloque os arquivos em public/media/audio/ e informe o caminho, por exemplo:
    // ambient: 'media/audio/ambiente.mp3',
    // intro: 'media/audio/abertura.mp3',
    ambient: undefined,
    intro: undefined,
    // Sem música configurada, um ambiente sonoro discreto é sintetizado no navegador.
    proceduralAmbient: true,
    interactionSounds: true,
    volume: 0.6,
  },
}
