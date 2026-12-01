import './colorSetup'
import { useEffect, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { LinearSRGBColorSpace, NoToneMapping } from 'three'
import { constellations, planets } from '../content'
import { useStore } from '../lib/store'
import { initialQuality } from '../lib/webgl'
import { Director } from './Director'
import { CameraRig } from './CameraRig'
import { Starfield } from './Starfield'
import { Galaxy } from './Galaxy'
import { Nebulae } from './Nebulae'
import { Planet } from './Planet'
import { Moon } from './Moon'
import { Constellation } from './Constellation'
import { Secrets } from './Secrets'
import { LabelProjector } from './LabelProjector'

/** Pré-compila shaders antes de iniciar a abertura (evita engasgos no meio dela). */
function Ready({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    gl.compile(scene, camera)
    let raf = 0
    let frames = 0
    const tick = () => {
      frames += 1
      if (frames > 3) onReady()
      else raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [gl, scene, camera, onReady])
  return null
}

const DPR_CAP = { high: 2, medium: 1.6, low: 1.25 }

export default function Experience({ onReady }: { onReady: () => void }) {
  const [quality] = useState(initialQuality)
  const setQuality = useStore((s) => s.setQuality)
  const deviceDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
  const cap = Math.min(deviceDpr, DPR_CAP[quality])
  const [dpr, setDpr] = useState(cap)

  useEffect(() => setQuality(quality), [quality, setQuality])

  const segments = quality === 'high' ? 128 : quality === 'medium' ? 96 : 56

  return (
    <Canvas
      className="universe-canvas"
      dpr={dpr}
      gl={{
        antialias: quality !== 'low',
        powerPreference: 'high-performance',
        alpha: false,
        stencil: false,
        toneMapping: NoToneMapping,
        outputColorSpace: LinearSRGBColorSpace,
      }}
      camera={{ fov: 45, near: 0.05, far: 7000, position: [0, 40, 600] }}
      onCreated={({ gl }) => gl.setClearColor('#010207', 1)}
      aria-hidden
    >
      <PerformanceMonitor
        bounds={() => [42, 58]}
        flipflops={3}
        onDecline={() => setDpr((d) => Math.max(0.85, +(d - 0.25).toFixed(2)))}
        onIncline={() => setDpr((d) => Math.min(cap, +(d + 0.25).toFixed(2)))}
        onFallback={() => setDpr(1)}
      />
      <Director />
      <CameraRig />
      <Nebulae />
      <Starfield quality={quality} />
      <Galaxy quality={quality} />
      {planets.map((p) => (
        <Planet key={p.id} data={p} segments={segments} />
      ))}
      <Moon quality={quality} />
      {constellations.map((c) => (
        <Constellation key={c.id} c={c} />
      ))}
      <Secrets />
      <LabelProjector />
      <Ready onReady={onReady} />
    </Canvas>
  )
}
