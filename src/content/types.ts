/**
 * Tipos do conteúdo editável.
 * Você normalmente NÃO precisa mexer aqui — edite os outros arquivos de src/content/.
 */

/** Caminho de mídia relativo a /public. Ex.: "media/photos/praia.jpg" */
export type MediaPath = string

export interface Photo {
  src: MediaPath
  /** Texto alternativo (acessibilidade). */
  alt?: string
  /** Legenda exibida abaixo da foto. */
  caption?: string
}

export interface AudioTrack {
  src: MediaPath
  title?: string
}

export interface VideoClip {
  src: MediaPath
  /** Imagem exibida antes do vídeo começar. */
  poster?: MediaPath
  title?: string
}

/** Conteúdo comum a memórias, planetas e segredos. Todos os campos são opcionais. */
export interface RichContent {
  title?: string
  /** Data livre, exibida como você escrever. Ex.: "01.12.2023" ou "Dezembro de 2023". */
  date?: string
  /** Fotografia principal. */
  cover?: Photo
  gallery?: Photo[]
  /** Parágrafos de texto. Cada item do array vira um parágrafo. */
  text?: string[]
  audio?: AudioTrack
  video?: VideoClip
}

export interface Memory extends RichContent {
  /** Identificador interno único. Obrigatório. */
  id: string
}

export interface ConstellationStar {
  /** id de uma memória em memories.ts */
  memoryId: string
  /** Posição no plano da constelação, aproximadamente entre -1 e 1. */
  at: [number, number]
  /** Brilho relativo (0.6 a 1.6). */
  magnitude?: number
}

export interface Constellation {
  id: string
  numeral: string
  name: string
  /** Frase curta opcional sob o nome. */
  subtitle?: string
  /** Centro da constelação no universo (x, y, z). */
  position: [number, number, number]
  /** Tamanho em unidades do universo. */
  scale: number
  /** Rotação do plano da constelação em graus (inclinação x, giro y, giro z). */
  rotation?: [number, number, number]
  /** Cor de destaque (hex). */
  tint: string
  /** Estrelas que guardam memórias. */
  stars: ConstellationStar[]
  /** Estrelas apenas decorativas para completar o desenho. */
  decor?: [number, number][]
  /**
   * Linhas entre estrelas. Índices contam primeiro as `stars`, depois as `decor`.
   * Ex.: com 3 stars e 2 decor, os índices 0..2 são stars e 3..4 são decor.
   */
  lines: [number, number][]
}

export type SurfaceKind = 'gas' | 'rocky' | 'ice' | 'ocean' | 'lava'

export interface PlanetLook {
  surface: SurfaceKind
  /** Três cores da superfície, da mais escura à mais clara. */
  palette: [string, string, string]
  atmosphere: string
  atmosphereStrength?: number
  /** Camada de nuvens (0 = nenhuma, 1 = densa). */
  clouds?: number
  rings?: { inner: number; outer: number; color: string; opacity?: number; tilt?: number }
  /** Inclinação do eixo em graus. */
  axialTilt?: number
  /** Velocidade de rotação própria. */
  spin?: number
  seed?: number
}

export interface Planet {
  id: string
  numeral: string
  name: string
  radius: number
  orbit: { radius: number; speed: number; phase: number; inclination?: number }
  look: PlanetLook
  /** Conteúdo exibido ao visitar o planeta. */
  content: RichContent
}

export type SecretKind = 'comet' | 'hidden-star' | 'anomaly'

export interface Secret {
  id: string
  kind: SecretKind
  /** Nome exibido quando descoberto. */
  name: string
  /** Posição (não usada por cometas, que cruzam o céu). */
  position?: [number, number, number]
  /** Raridade apenas estética: estrelas raras pulsam diferente. */
  rare?: boolean
  content: RichContent
}

export interface FinalLetter {
  /** Saudação no topo da carta. Ex.: "Para você," */
  greeting?: string
  paragraphs: string[]
  signature?: string
  /** Narração em áudio da carta. */
  narration?: AudioTrack
  /** Mensagem que surge depois da carta. */
  finalMessage?: string
}

export interface SiteConfig {
  title: string
  subtitle: string
  /** Data de início no formato AAAA-MM-DD. */
  startDate: string
  timeZone: string
  /** Rótulo da data exibida na abertura. */
  startDateLabel: string
  startButton: string
  audio: {
    /** Música ambiente em loop no universo (opcional). */
    ambient?: MediaPath
    /** Trilha da abertura (opcional). */
    intro?: MediaPath
    /** Gera um ambiente sonoro sutil quando não houver música. */
    proceduralAmbient: boolean
    /** Sons sutis de interação gerados no navegador. */
    interactionSounds: boolean
    /** Volume inicial (0 a 1). */
    volume: number
  }
}
