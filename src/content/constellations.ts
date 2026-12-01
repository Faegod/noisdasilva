import type { Constellation } from './types'

/**
 * As cinco constelações da nossa história.
 *
 * - `stars`: estrelas que guardam memórias (apontam para memories.ts).
 * - `decor`: estrelas decorativas que completam o desenho.
 * - `lines`: ligações. Índices contam primeiro `stars` (0, 1, 2...) e depois `decor`.
 *
 * Para adicionar uma memória a uma constelação:
 *   1. crie a memória em memories.ts com um id novo (ex.: 'c1-m4');
 *   2. adicione { memoryId: 'c1-m4', at: [x, y] } em `stars` (x e y entre -1 e 1);
 *   3. ATENÇÃO: os índices de `decor` sobem uma posição — ajuste `lines`.
 */
export const constellations: Constellation[] = [
  {
    id: 'inicio',
    numeral: 'I',
    name: 'Onde tudo começou',
    position: [118, 34, 58],
    scale: 20,
    tint: '#f3d9a4',
    stars: [
      { memoryId: 'c1-m1', at: [-0.62, -0.34], magnitude: 1.4 },
      { memoryId: 'c1-m2', at: [0.08, 0.46], magnitude: 1.1 },
      { memoryId: 'c1-m3', at: [0.66, -0.12], magnitude: 1.0 },
    ],
    decor: [
      [-0.2, 0.02],
      [0.92, 0.42],
      [-0.9, -0.78],
    ],
    lines: [[5, 0], [0, 3], [3, 1], [1, 2], [2, 4], [3, 2]],
  },
  {
    id: 'primeiras-orbitas',
    numeral: 'II',
    name: 'Primeiras órbitas',
    position: [-46, 58, 136],
    scale: 22,
    tint: '#b9c8ff',
    stars: [
      { memoryId: 'c2-m1', at: [-0.82, 0.1], magnitude: 1.1 },
      { memoryId: 'c2-m2', at: [0.02, -0.52], magnitude: 1.3 },
      { memoryId: 'c2-m3', at: [0.8, 0.18], magnitude: 1.0 },
    ],
    decor: [
      [-0.5, -0.32],
      [0.44, -0.36],
      [0.52, 0.7],
      [-0.4, 0.66],
    ],
    lines: [[0, 3], [3, 1], [1, 4], [4, 2], [2, 5], [5, 6]],
  },
  {
    id: 'crescendo-juntos',
    numeral: 'III',
    name: 'Crescendo juntos',
    position: [-142, 22, -12],
    scale: 23,
    tint: '#e6c9ff',
    stars: [
      { memoryId: 'c3-m1', at: [0, -0.86], magnitude: 1.0 },
      { memoryId: 'c3-m2', at: [-0.1, 0.06], magnitude: 1.2 },
      { memoryId: 'c3-m3', at: [0.12, 0.88], magnitude: 1.5 },
    ],
    decor: [
      [-0.7, 0.36],
      [0.6, 0.3],
      [-0.52, 0.86],
      [0.72, 0.9],
    ],
    lines: [[0, 1], [1, 2], [1, 3], [1, 4], [3, 5], [4, 6]],
  },
  {
    id: 'nosso-presente',
    numeral: 'IV',
    name: 'Nosso presente',
    position: [-30, 46, -144],
    scale: 20,
    tint: '#ffe6c2',
    stars: [
      { memoryId: 'c4-m1', at: [-0.7, 0], magnitude: 1.1 },
      { memoryId: 'c4-m2', at: [0, 0.74], magnitude: 1.0 },
      { memoryId: 'c4-m3', at: [0.7, 0.02], magnitude: 1.3 },
    ],
    decor: [
      [0.02, -0.76],
      [0, 0.04],
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 1], [4, 3]],
  },
  {
    id: 'nosso-infinito',
    numeral: 'V',
    name: 'Nosso infinito',
    position: [120, 70, -92],
    scale: 26,
    tint: '#cfe0ff',
    stars: [
      { memoryId: 'c5-m1', at: [-0.82, 0.02], magnitude: 1.2 },
      { memoryId: 'c5-m2', at: [0, 0], magnitude: 1.6 },
      { memoryId: 'c5-m3', at: [0.84, -0.02], magnitude: 1.2 },
    ],
    decor: [
      [-0.46, 0.4],
      [-0.46, -0.38],
      [0.46, 0.38],
      [0.48, -0.4],
    ],
    lines: [[0, 3], [3, 1], [1, 4], [4, 0], [1, 5], [5, 2], [2, 6], [6, 1]],
  },
]
