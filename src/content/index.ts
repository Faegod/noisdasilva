import { config } from './config'
import { memories } from './memories'
import { constellations } from './constellations'
import { planets, moon } from './planets'
import { secrets } from './secrets'
import { finalLetter } from './finalLetter'
import type { Memory, RichContent } from './types'

export { config, memories, constellations, planets, moon, secrets, finalLetter }
export type * from './types'

const memoryMap = new Map(memories.map((m) => [m.id, m]))

export function getMemory(id: string): Memory {
  return memoryMap.get(id) ?? { id }
}

/** Sequência linear de todas as memórias, na ordem das constelações. */
export const memoryOrder: { constellationId: string; memoryId: string; index: number }[] =
  constellations.flatMap((c) =>
    c.stars.map((s, index) => ({ constellationId: c.id, memoryId: s.memoryId, index })),
  )

/** Resolve caminhos de mídia relativos ao base path do site (GitHub Pages). */
export function mediaUrl(path: string): string {
  if (/^(https?:|data:|blob:)/.test(path)) return path
  return import.meta.env.BASE_URL + path.replace(/^\/+/, '')
}

export function hasContent(c: RichContent | undefined): boolean {
  if (!c) return false
  return Boolean(
    c.title || c.date || c.cover || c.gallery?.length || c.text?.length || c.audio || c.video,
  )
}
