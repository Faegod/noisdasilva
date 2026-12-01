import { create } from 'zustand'
import { secrets } from '../content'

export type Phase = 'intro' | 'travel' | 'explore'

export type Focus =
  | { kind: 'overview' }
  | { kind: 'constellation'; id: string }
  | { kind: 'memory'; constellationId: string; memoryId: string }
  | { kind: 'planet'; id: string }
  | { kind: 'moon' }
  | { kind: 'secret'; id: string }

export type Quality = 'high' | 'medium' | 'low'

const DISCOVERY_KEY = 'nu:discoveries'
const GUIDE_KEY = 'nu:guide-seen'

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}
function safeSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* armazenamento indisponível (modo privado etc.) */
  }
}

function loadDiscoveries(): string[] {
  const raw = safeGet(DISCOVERY_KEY)
  if (!raw) return []
  try {
    const ids = JSON.parse(raw)
    const valid = new Set(secrets.map((s) => s.id))
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string' && valid.has(id)) : []
  } catch {
    return []
  }
}

export const prefersReducedMotion =
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

interface State {
  phase: Phase
  /** Momento (performance.now) em que a cena ficou pronta e a abertura começou. */
  introStartedAt: number | null
  introSkipped: boolean
  focus: Focus
  /** Incrementado a cada nova viagem de câmera, para reiniciar animações. */
  flightId: number
  /** true enquanto a câmera está viajando. */
  flying: boolean
  quality: Quality
  hovered: string | null
  mapOpen: boolean
  guideSeen: boolean
  discoveries: string[]
  lastDiscovery: string | null
  reducedMotion: boolean

  startIntro: () => void
  beginTravel: (skipped?: boolean) => void
  arrive: () => void
  setFocus: (f: Focus) => void
  setFlying: (v: boolean) => void
  setQuality: (q: Quality) => void
  setHovered: (id: string | null) => void
  setMapOpen: (v: boolean) => void
  markGuideSeen: () => void
  discover: (id: string) => void
  clearLastDiscovery: () => void
}

export const useStore = create<State>((set, get) => ({
  phase: 'intro',
  introStartedAt: null,
  introSkipped: false,
  focus: { kind: 'overview' },
  flightId: 0,
  flying: false,
  quality: 'high',
  hovered: null,
  mapOpen: false,
  guideSeen: safeGet(GUIDE_KEY) === '1',
  discoveries: loadDiscoveries(),
  lastDiscovery: null,
  reducedMotion: prefersReducedMotion,

  startIntro: () => {
    if (get().introStartedAt === null) set({ introStartedAt: performance.now() })
  },
  beginTravel: (skipped = false) => {
    if (get().phase !== 'intro') return
    set({ phase: 'travel', introSkipped: skipped, flightId: get().flightId + 1 })
  },
  arrive: () => set({ phase: 'explore' }),
  setFocus: (focus) => {
    set({ focus, flightId: get().flightId + 1, mapOpen: false })
  },
  setFlying: (flying) => set({ flying }),
  setQuality: (quality) => set({ quality }),
  setHovered: (hovered) => {
    if (get().hovered !== hovered) set({ hovered })
  },
  setMapOpen: (mapOpen) => set({ mapOpen }),
  markGuideSeen: () => {
    safeSet(GUIDE_KEY, '1')
    set({ guideSeen: true })
  },
  discover: (id) => {
    const { discoveries } = get()
    if (discoveries.includes(id)) {
      set({ lastDiscovery: null })
      return
    }
    const next = [...discoveries, id]
    safeSet(DISCOVERY_KEY, JSON.stringify(next))
    set({ discoveries: next, lastDiscovery: id })
  },
  clearLastDiscovery: () => set({ lastDiscovery: null }),
}))

/** `?reset` na URL apaga o progresso salvo (descobertas, guia, áudio). */
export function handleResetParam() {
  try {
    const url = new URL(window.location.href)
    if (!url.searchParams.has('reset')) return
    Object.keys(window.localStorage)
      .filter((k) => k.startsWith('nu:'))
      .forEach((k) => window.localStorage.removeItem(k))
    useStore.setState({ discoveries: [], guideSeen: false })
    url.searchParams.delete('reset')
    window.history.replaceState(null, '', url.toString())
  } catch {
    /* ignore */
  }
}

export function focusKey(f: Focus): string {
  switch (f.kind) {
    case 'overview':
    case 'moon':
      return f.kind
    case 'memory':
      return `memory:${f.memoryId}`
    default:
      return `${f.kind}:${f.id}`
  }
}
