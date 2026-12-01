import { useFrame, useThree } from '@react-three/fiber'
import { useStore } from '../lib/store'
import { INTRO, INTRO_REDUCED, U, damp, orbit, smooth } from './shared'

const DIM: Record<string, number> = {
  overview: 1,
  constellation: 0.85,
  memory: 0.5,
  planet: 0.72,
  moon: 0.22,
  secret: 0.6,
}

/** Avança o tempo e conduz os uniforms globais de acordo com a fase e o foco. */
export function Director() {
  const gl = useThree((s) => s.gl)

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const st = useStore.getState()
    U.uTime.value += dt
    U.uPixelRatio.value = gl.getPixelRatio()

    const timeline = st.reducedMotion ? INTRO_REDUCED : INTRO
    if (st.phase === 'intro' && !st.introSkipped) {
      const t = st.introStartedAt === null ? 0 : (performance.now() - st.introStartedAt) / 1000
      U.uStarReveal.value = smooth(timeline.stars[0], timeline.stars[1], t)
      U.uFormation.value = smooth(timeline.galaxy[0], timeline.galaxy[1], t)
    } else {
      U.uStarReveal.value = damp(U.uStarReveal.value, 1, 2.5, dt)
      U.uFormation.value = damp(U.uFormation.value, 1, 1.6, dt)
    }

    let bodies = 0
    if (st.phase === 'travel') bodies = 1
    if (st.phase === 'explore') bodies = st.focus.kind === 'moon' ? 0 : 1
    U.uBodies.value = damp(U.uBodies.value, bodies, st.phase === 'travel' ? 0.9 : 1.6, dt)

    const dimTarget = st.phase === 'explore' ? DIM[st.focus.kind] ?? 1 : 1
    U.uDim.value = damp(U.uDim.value, dimTarget, st.focus.kind === 'moon' ? 0.7 : 2, dt)

    // Órbitas param ao visitar um planeta ou a Lua, para a câmera poder "pousar".
    const frozen = st.focus.kind === 'planet' || st.focus.kind === 'moon'
    orbit.scale = frozen ? 0 : damp(orbit.scale, 1, 0.8, dt)
    orbit.clock += dt * orbit.scale
  }, -10)

  return null
}
