import { useMemo } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  ShaderMaterial,
} from 'three'
import { GALAXY_RADIUS, U, gaussian, mulberry32 } from './shared'
import { noise3D } from './shaders/noise'
import type { Quality } from '../lib/store'

const COUNTS: Record<Quality, number> = { high: 90000, medium: 52000, low: 26000 }
const ARMS = 2
const TWIST = 2.6

const particleVertex = /* glsl */ `
  uniform float uTime;
  uniform float uFormation;
  uniform float uDim;
  uniform float uPixelRatio;
  attribute float aRadius;
  attribute float aAngle;
  attribute float aHeight;
  attribute float aSeed;
  attribute float aSize;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float f = clamp(uFormation * 1.45 - aSeed * 0.45, 0.0, 1.0);
    f = f * f * (3.0 - 2.0 * f);
    float r = mix(aRadius * 2.2 + 60.0 * aSeed, aRadius, f);
    // Rotação diferencial: o centro gira mais rápido.
    float ang = aAngle + uTime * 0.9 / (8.0 + aRadius) + (1.0 - f) * 4.2;
    float h = mix(aHeight * 7.0, aHeight, f);
    vec3 p = vec3(cos(ang) * r, h, sin(ang) * r);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float pointSize = aSize * uPixelRatio * (360.0 / -mv.z);
    gl_PointSize = clamp(pointSize, 0.0, 9.0 * uPixelRatio);
    // Pontos muito pequenos ficam mais fracos em vez de sumir; muito próximos esmaecem.
    float sub = clamp(pointSize, 0.0, 1.0) * (1.0 - (1.0 - smoothstep(4.0, 30.0, -mv.z)) * 0.9);
    vColor = aColor;
    vAlpha = f * sub * mix(0.12, 1.0, uDim) * smoothstep(0.0, 0.25, uFormation) * 0.8;
  }
`
const particleFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = (1.0 - smoothstep(0.0, 0.5, d));
    a *= a * vAlpha;
    if (a < 0.003) discard;
    gl_FragColor = vec4(vColor * a, a);
  }
`

const diskVertex = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const diskFragment = /* glsl */ `
  uniform float uTime;
  uniform float uFormation;
  uniform float uDim;
  uniform float uRadius;
  uniform vec3 uCore;
  uniform vec3 uArm;
  uniform vec3 uOuter;
  varying vec2 vPos;
  ${noise3D}
  void main() {
    float r = length(vPos) / uRadius;
    if (r > 1.25) discard;
    float th = atan(vPos.y, vPos.x) - uTime * 0.012;
    float spiral = 0.5 + 0.5 * cos(${ARMS}.0 * (th - log(r * 6.0 + 0.2) * ${TWIST.toFixed(2)}));
    spiral = pow(spiral, 3.0);
    float n = fbm3(vec3(vPos / uRadius * 4.0, uTime * 0.01));
    float dust = smoothstep(-0.3, 0.6, n);
    float falloff = exp(-r * 3.2);
    float core = exp(-r * r * 120.0) * 1.6 + exp(-r * 10.0) * 0.55;
    vec3 col = mix(uArm, uOuter, smoothstep(0.2, 0.9, r));
    float lanes = smoothstep(0.15, 0.75, fbm3(vec3(vPos / uRadius * 9.0, 3.0)) + 0.5);
    vec3 c = col * spiral * falloff * dust * lanes * 1.1 + uCore * core;
    c += uOuter * falloff * 0.08;
    float edge = (1.0 - smoothstep(0.6, 1.25, r));
    c *= edge * uFormation * mix(0.15, 1.0, uDim);
    gl_FragColor = vec4(c, 1.0);
  }
`

const coreFragment = /* glsl */ `
  uniform float uFormation;
  uniform float uDim;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float glow = exp(-d * d * 30.0) * 1.1 + exp(-d * 5.5) * 0.3;
    float flare = exp(-abs(vUv.y - 0.5) * 220.0) * exp(-abs(vUv.x - 0.5) * 5.0) * 0.12;
    float a = (glow + flare) * uFormation * mix(0.25, 1.0, uDim);
    gl_FragColor = vec4(uColor * a, 1.0);
  }
`
const billboardVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    vec2 scale = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz));
    mv.xy += position.xy * scale;
    gl_Position = projectionMatrix * mv;
  }
`

export function Galaxy({ quality }: { quality: Quality }) {
  const particles = useMemo(() => {
    const count = COUNTS[quality]
    const rand = mulberry32(2023)
    const aRadius = new Float32Array(count)
    const aAngle = new Float32Array(count)
    const aHeight = new Float32Array(count)
    const aSeed = new Float32Array(count)
    const aSize = new Float32Array(count)
    const aColor = new Float32Array(count * 3)
    const pos = new Float32Array(count * 3) // apenas para bounding

    const core = new Color('#ffe7c2')
    const inner = new Color('#ffd49a')
    const arm = new Color('#a9bfff')
    const violet = new Color('#a58bff')
    const hii = new Color('#ff9ec4')
    const tmp = new Color()

    for (let i = 0; i < count; i++) {
      const bulge = rand() < 0.2
      let r: number
      let angle: number
      let h: number
      if (bulge) {
        r = Math.abs(gaussian(rand)) * 9 + rand() * 2
        angle = rand() * Math.PI * 2
        h = gaussian(rand) * (4.5 - Math.min(r, 12) * 0.25)
      } else {
        r = 6 + Math.pow(rand(), 1.35) * GALAXY_RADIUS
        const arm = Math.floor(rand() * ARMS)
        const base = (arm / ARMS) * Math.PI * 2 + Math.log(r / 6 + 0.2) * TWIST
        const spread = gaussian(rand) * (0.16 + (r / GALAXY_RADIUS) * 0.22)
        angle = base + spread
        // Alguns "esporões" entre os braços.
        if (rand() < 0.16) angle += Math.PI / ARMS + gaussian(rand) * 0.6
        h = gaussian(rand) * (0.6 + (1 - r / GALAXY_RADIUS) * 2.2)
      }
      const t = Math.min(1, r / GALAXY_RADIUS)
      if (t < 0.12) tmp.copy(core).lerp(inner, t / 0.12)
      else if (t < 0.5) tmp.copy(inner).lerp(arm, (t - 0.12) / 0.38)
      else tmp.copy(arm).lerp(violet, (t - 0.5) / 0.5)
      if (!bulge && rand() < 0.025) tmp.copy(hii)
      const b = 0.55 + rand() * 0.6
      aColor.set([tmp.r * b, tmp.g * b, tmp.b * b], i * 3)
      aRadius[i] = r
      aAngle[i] = angle
      aHeight[i] = h
      aSeed[i] = rand()
      aSize[i] = (bulge ? 1.3 : 1.0) * (0.6 + Math.pow(rand(), 3) * 2.6)
      pos.set([Math.cos(angle) * r, h, Math.sin(angle) * r], i * 3)
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aRadius', new BufferAttribute(aRadius, 1))
    g.setAttribute('aAngle', new BufferAttribute(aAngle, 1))
    g.setAttribute('aHeight', new BufferAttribute(aHeight, 1))
    g.setAttribute('aSeed', new BufferAttribute(aSeed, 1))
    g.setAttribute('aSize', new BufferAttribute(aSize, 1))
    g.setAttribute('aColor', new BufferAttribute(aColor, 3))
    const m = new ShaderMaterial({
      vertexShader: particleVertex,
      fragmentShader: particleFragment,
      uniforms: {
        uTime: U.uTime,
        uFormation: U.uFormation,
        uDim: U.uDim,
        uPixelRatio: U.uPixelRatio,
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    })
    return { g, m }
  }, [quality])

  const disk = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: diskVertex,
        fragmentShader: diskFragment,
        uniforms: {
          uTime: U.uTime,
          uFormation: U.uFormation,
          uDim: U.uDim,
          uRadius: { value: GALAXY_RADIUS },
          uCore: { value: new Color('#ffdcae') },
          uArm: { value: new Color('#5d6fd6') },
          uOuter: { value: new Color('#5a3aa8') },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
      }),
    [],
  )

  const coreMat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: billboardVertex,
        fragmentShader: coreFragment,
        uniforms: { uFormation: U.uFormation, uDim: U.uDim, uColor: { value: new Color('#ffe9c9') } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    [],
  )

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={disk} renderOrder={-5}>
        <planeGeometry args={[GALAXY_RADIUS * 2.6, GALAXY_RADIUS * 2.6, 1, 1]} />
      </mesh>
      <points geometry={particles.g} material={particles.m} frustumCulled={false} renderOrder={-4} />
      <mesh material={coreMat} scale={[44, 44, 1]} renderOrder={-3} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
      </mesh>
    </group>
  )
}
