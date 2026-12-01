import { useMemo } from 'react'
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, ShaderMaterial } from 'three'
import { U, mulberry32 } from './shared'
import type { Quality } from '../lib/store'

const COUNTS: Record<Quality, number> = { high: 14000, medium: 9000, low: 5000 }

// Temperaturas estelares aproximadas (azul-branco → âmbar).
const TEMPS = ['#9db4ff', '#b8c9ff', '#dfe6ff', '#fff4e8', '#ffe2b8', '#ffc58f'].map((c) => new Color(c))
const TEMP_WEIGHTS = [0.08, 0.16, 0.34, 0.24, 0.12, 0.06]

function pickTemp(r: number) {
  let acc = 0
  for (let i = 0; i < TEMP_WEIGHTS.length; i++) {
    acc += TEMP_WEIGHTS[i]
    if (r <= acc) return TEMPS[i]
  }
  return TEMPS[2]
}

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uStarReveal;
  uniform float uDim;
  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSpike;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float twinkle = 0.78 + 0.22 * sin(uTime * (0.6 + aSeed * 2.2) + aSeed * 40.0);
    // Surgimento escalonado: estrelas brilhantes surgem primeiro.
    float reveal = smoothstep(aSeed * 0.85, aSeed * 0.85 + 0.15, uStarReveal);
    float size = aSize * uPixelRatio;
    gl_PointSize = clamp(size, 1.0, 64.0);
    vColor = aColor;
    vAlpha = reveal * twinkle * mix(0.25, 1.0, uDim);
    vSpike = smoothstep(4.5, 9.0, aSize);
  }
`

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSpike;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float core = exp(-d * d * 90.0);
    float halo = exp(-d * 9.0) * 0.35;
    float spikes = (exp(-abs(uv.x) * 70.0) * exp(-abs(uv.y) * 7.0) + exp(-abs(uv.y) * 70.0) * exp(-abs(uv.x) * 7.0)) * vSpike * 0.55;
    float a = (core + halo + spikes) * vAlpha;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor * a, a);
  }
`

export function Starfield({ quality }: { quality: Quality }) {
  const { geometry, material } = useMemo(() => {
    const count = COUNTS[quality]
    const rand = mulberry32(7)
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const size = new Float32Array(count)
    const seed = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      // Casca distante com algumas estrelas intermediárias para paralaxe.
      const near = rand() < 0.14
      const r = near ? 260 + rand() * 340 : 900 + rand() * 1300
      const u = rand() * 2 - 1
      const th = rand() * Math.PI * 2
      // Concentração leve num "plano galáctico" de fundo, inclinado.
      let y = u
      if (!near && rand() < 0.35) y = (rand() - 0.5) * 0.22
      const s = Math.sqrt(1 - y * y)
      const x = s * Math.cos(th)
      const z = s * Math.sin(th)
      // Inclina o plano de fundo para não coincidir com o disco da galáxia.
      const ty = y * 0.9 + x * 0.42
      const tx = x * 0.9 - y * 0.42
      pos.set([tx * r, ty * r, z * r], i * 3)
      const c = pickTemp(rand())
      col.set([c.r, c.g, c.b], i * 3)
      // Lei de potência: muitas estrelas tênues, poucas brilhantes.
      const m = Math.pow(rand(), 5.5)
      size[i] = (near ? 1.6 : 1.1) + m * (near ? 10 : 8)
      seed[i] = 1 - m * 0.9 - rand() * 0.1 // brilhantes surgem primeiro
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(pos, 3))
    geometry.setAttribute('aColor', new BufferAttribute(col, 3))
    geometry.setAttribute('aSize', new BufferAttribute(size, 1))
    geometry.setAttribute('aSeed', new BufferAttribute(seed, 1))
    const material = new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: {
        uTime: U.uTime,
        uPixelRatio: U.uPixelRatio,
        uStarReveal: U.uStarReveal,
        uDim: U.uDim,
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    })
    return { geometry, material }
  }, [quality])

  return <points geometry={geometry} material={material} frustumCulled={false} renderOrder={-8} />
}
