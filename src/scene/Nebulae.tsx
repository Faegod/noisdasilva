import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  AdditiveBlending,
  BackSide,
  Color,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Sprite,
  SpriteMaterial,
  Vector3,
  WebGLRenderTarget,
} from 'three'
import { U, mulberry32 } from './shared'
import { noise3D } from './shaders/noise'

/**
 * Nebulosas: texturas de ruído "domain-warped" geradas UMA vez na GPU
 * e aplicadas em sprites distantes — volume visual com custo mínimo por quadro.
 */
const bakeFragment = /* glsl */ `
  uniform float uSeed;
  varying vec2 vUv;
  ${noise3D}
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    vec3 q = vec3(p * 1.6, uSeed);
    vec3 w = vec3(fbm(q + vec3(0.0, 0.0, 1.3)), fbm(q + vec3(5.2, 1.3, 2.1)), 0.0);
    float n = fbm(q + w * 1.6);
    float filaments = 1.0 - abs(fbm(q * 2.2 + w * 2.4));
    filaments = pow(filaments, 6.0);
    float mask = (1.0 - smoothstep(0.15, 1.0, r));
    float density = clamp(n * 0.9 + 0.35, 0.0, 1.0);
    density = pow(density, 1.8) * mask;
    float v = density * 0.9 + filaments * mask * 0.5;
    v *= 0.75 + 0.25 * clamp(w.x * 0.5 + 0.5, 0.0, 1.0);
    gl_FragColor = vec4(vec3(v), 1.0);
  }
`
const bakeVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

interface NebulaSpec {
  dir: [number, number, number]
  distance: number
  size: number
  color: string
  accent: string
  opacity: number
  rotation: number
  tex: number
}

const SPECS: NebulaSpec[] = [
  { dir: [-0.8, 0.25, -0.55], distance: 1300, size: 1500, color: '#3c2a86', accent: '#7f6cff', opacity: 0.55, rotation: 0.4, tex: 0 },
  { dir: [0.9, 0.35, -0.3], distance: 1250, size: 1200, color: '#173a7a', accent: '#5ea2ff', opacity: 0.5, rotation: 2.1, tex: 1 },
  { dir: [0.2, -0.5, 0.85], distance: 1350, size: 1400, color: '#4b1f5e', accent: '#d27bd8', opacity: 0.35, rotation: 1.2, tex: 2 },
  { dir: [-0.3, 0.75, 0.6], distance: 1200, size: 1000, color: '#4a3417', accent: '#e8b56a', opacity: 0.28, rotation: 3.0, tex: 1 },
  { dir: [0.55, -0.1, 0.8], distance: 1300, size: 900, color: '#1b2d6b', accent: '#9fb8ff', opacity: 0.4, rotation: 0.9, tex: 0 },
  { dir: [-0.95, -0.25, 0.2], distance: 1250, size: 1100, color: '#2a1a5c', accent: '#b49cff', opacity: 0.42, rotation: 4.4, tex: 2 },
  // Véus próximos: profundidade e paralaxe.
  { dir: [0.3, 0.2, -0.9], distance: 420, size: 420, color: '#241a52', accent: '#8a7dff', opacity: 0.16, rotation: 0.3, tex: 2 },
  { dir: [-0.7, 0.1, 0.7], distance: 380, size: 360, color: '#152a5a', accent: '#6fa0ff', opacity: 0.14, rotation: 5.1, tex: 0 },
]

const backgroundFragment = /* glsl */ `
  uniform float uDim;
  varying vec3 vDir;
  void main() {
    vec3 d = normalize(vDir);
    float bd = d.y * 0.9 + d.x * 0.42;
    float band = exp(-bd * bd * 9.0);
    vec3 base = vec3(0.006, 0.008, 0.02);
    vec3 col = base + vec3(0.018, 0.016, 0.045) * band;
    col += vec3(0.02, 0.01, 0.035) * smoothstep(0.2, 1.0, dot(d, normalize(vec3(-0.8, 0.25, -0.55))));
    col *= mix(0.35, 1.0, uDim);
    // Dither para evitar faixas de gradiente.
    float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    col += (n - 0.5) / 255.0;
    gl_FragColor = vec4(col, 1.0);
  }
`
const backgroundVertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww;
  }
`

export function Nebulae() {
  const gl = useThree((s) => s.gl)

  const textures = useMemo(() => {
    const size = 512
    const targets = [0, 1, 2].map(
      () => new WebGLRenderTarget(size, size, { minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false }),
    )
    return targets
  }, [])

  const bake = useMemo(() => {
    const material = new ShaderMaterial({
      vertexShader: bakeVertex,
      fragmentShader: bakeFragment,
      uniforms: { uSeed: { value: 0 } },
      depthTest: false,
      depthWrite: false,
    })
    const scene = new Scene()
    const quad = new Mesh(new PlaneGeometry(2, 2), material)
    scene.add(quad)
    return { scene, material, camera: new OrthographicCamera(-1, 1, 1, -1, 0, 1), quad }
  }, [])

  useEffect(() => {
    const render = () => {
      const prev = gl.getRenderTarget()
      textures.forEach((t, i) => {
        bake.material.uniforms.uSeed.value = 3.7 + i * 11.3
        gl.setRenderTarget(t)
        gl.clear()
        gl.render(bake.scene, bake.camera)
      })
      gl.setRenderTarget(prev)
    }
    render()
    const canvas = gl.domElement
    canvas.addEventListener('webglcontextrestored', render)
    return () => {
      canvas.removeEventListener('webglcontextrestored', render)
    }
  }, [gl, textures, bake])

  useEffect(
    () => () => {
      textures.forEach((t) => t.dispose())
      bake.material.dispose()
      bake.quad.geometry.dispose()
    },
    [textures, bake],
  )

  const sprites = useMemo(() => {
    const rand = mulberry32(99)
    return SPECS.flatMap((s) => {
      const dir = new Vector3(...s.dir).normalize()
      // Duas camadas por nebulosa: corpo + realce de cor.
      return [
        { s, color: s.color, scale: s.size, offset: new Vector3(), op: s.opacity, rot: s.rotation },
        {
          s,
          color: s.accent,
          scale: s.size * 0.62,
          offset: new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(s.size * 0.18),
          op: s.opacity * 0.45,
          rot: s.rotation + 1.7,
        },
      ].map((l) => {
        const mat = new SpriteMaterial({
          map: textures[l.s.tex].texture,
          color: new Color(l.color),
          transparent: true,
          opacity: l.op,
          depthWrite: false,
          blending: AdditiveBlending,
          rotation: l.rot,
          fog: false,
        })
        const sprite = new Sprite(mat)
        sprite.position.copy(dir).multiplyScalar(s.distance).add(l.offset)
        sprite.scale.set(l.scale, l.scale, 1)
        sprite.renderOrder = -9
        sprite.frustumCulled = false
        return { sprite, base: l.op, drift: (rand() - 0.5) * 0.004 }
      })
    })
  }, [textures])

  useEffect(
    () => () => {
      sprites.forEach(({ sprite }) => sprite.material.dispose())
    },
    [sprites],
  )

  const background = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: backgroundVertex,
        fragmentShader: backgroundFragment,
        uniforms: { uDim: U.uDim },
        side: BackSide,
        depthWrite: false,
      }),
    [],
  )

  useFrame((_, dt) => {
    const reveal = U.uStarReveal.value
    const dim = 0.25 + 0.75 * U.uDim.value
    for (const { sprite, base, drift } of sprites) {
      sprite.material.opacity = base * reveal * dim
      sprite.material.rotation += drift * dt
    }
  })

  return (
    <group>
      <mesh material={background} renderOrder={-10} frustumCulled={false}>
        <sphereGeometry args={[3000, 32, 16]} />
      </mesh>
      {sprites.map(({ sprite }, i) => (
        <primitive key={i} object={sprite} />
      ))}
    </group>
  )
}
