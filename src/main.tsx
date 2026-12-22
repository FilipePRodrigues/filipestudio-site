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

// Preserva os favoritos antigos sem interpretar URLs externas.
async function legacyBlog() {
  const match = location.hash.match(/^#\/blog(?:\/([a-z0-9-]+))?\/?$/)
  if (!match) return
  if (match[1] && !(await import('./lib/blog.ts')).getBlogPost(match[1])) return
  if (location.hash === match[0]) location.replace(import.meta.env.BASE_URL + 'blog/' + (match[1] ? match[1] + '/' : '') + location.search)
}
legacyBlog()
window.addEventListener('hashchange', legacyBlog)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
