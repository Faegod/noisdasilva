import { ColorManagement } from 'three'
// Cores em hex são usadas como estão (sem conversão para espaço linear).
ColorManagement.enabled = false

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { handleResetParam } from './lib/store'
import App from './App'
import './styles/global.css'

handleResetParam()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Acesso de depuração apenas em desenvolvimento (usado pelos testes visuais).
if (import.meta.env.DEV) {
  Promise.all([import('./lib/store'), import('./lib/registry')]).then(([{ useStore }, { cameraRef }]) => {
    Object.assign(window, { __nu: useStore, __cam: cameraRef })
  })
}
