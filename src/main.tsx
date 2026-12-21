import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'

// A folha externa não deve bloquear o primeiro desenho nem exigir JS inline na CSP.
const fonts = document.querySelector<HTMLLinkElement>('#studio-fonts')
if (fonts) {
  const activate = () => { fonts.media = 'all' }
  if (fonts.sheet) activate()
  else fonts.addEventListener('load', activate, { once: true })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
