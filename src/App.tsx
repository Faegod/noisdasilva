import { Component, lazy, Suspense, useCallback, useState, type ReactNode } from 'react'
import { useStore } from './lib/store'
import { audio } from './lib/audio'
import { hasWebGL } from './lib/webgl'
import { Gate, Intro } from './ui/Intro'
import { Hud } from './ui/Hud'
import { Labels } from './ui/Labels'
import { Panels } from './ui/Panels'
import { MoonFinale } from './ui/MoonFinale'
import { MapOverlay } from './ui/MapOverlay'
import { DiscoveryToast } from './ui/Toast'
import { Fallback } from './ui/Fallback'

// A cena 3D (three.js) é carregada sob demanda, depois da página inicial.
const Experience = lazy(() => import('./scene/Experience'))

/** Se a cena 3D falhar (driver, memória), cai para a versão 2D. */
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.warn('[Nosso Universo] cena 3D indisponível, usando versão 2D.', error)
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function App() {
  const [webgl, setWebgl] = useState(hasWebGL)
  const [ready, setReady] = useState(false)
  const phase = useStore((s) => s.phase)
  const startIntro = useStore((s) => s.startIntro)
  const onReady = useCallback(() => setReady(true), [])

  if (!webgl) return <Fallback />

  const enter = (sound: boolean) => {
    audio.unlock()
    if (!sound) audio.setMuted(true)
    audio.startIntro()
    startIntro()
  }

  return (
    <>
      <SceneBoundary onError={() => setWebgl(false)}>
        <Suspense fallback={null}>
          <Experience onReady={onReady} />
        </Suspense>
      </SceneBoundary>
      <div className="loader" style={{ opacity: ready ? 0 : 1 }} aria-hidden={ready}>
        <div className="loader__line" role="progressbar" aria-label="Carregando o universo" />
      </div>
      <Gate ready={ready} onEnter={enter} />
      {phase !== 'explore' && <Intro />}
      <Labels />
      <Hud />
      <Panels />
      <MoonFinale />
      <MapOverlay />
      <DiscoveryToast />
    </>
  )
}
