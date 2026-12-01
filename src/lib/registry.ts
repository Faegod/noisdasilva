import type { Object3D } from 'three'

/**
 * Registro de objetos da cena por chave (ex.: "planet:risadas", "star:c1-m1").
 * Usado pela câmera e pelo mapa para descobrir posições no mundo.
 */
const objects = new Map<string, Object3D>()

export const registry = {
  set(key: string, obj: Object3D | null) {
    if (obj) objects.set(key, obj)
    else objects.delete(key)
  },
  get(key: string): Object3D | undefined {
    return objects.get(key)
  },
}

/** Câmera atual, exposta para a UI (mapa). */
export const cameraRef: { current: import('three').Camera | null } = { current: null }
