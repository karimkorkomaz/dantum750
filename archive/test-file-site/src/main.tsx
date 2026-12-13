import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/newsreader/latin-300.css'
import '@fontsource/newsreader/latin-300-italic.css'
import '@fontsource/newsreader/latin-400.css'
import '@fontsource/newsreader/latin-400-italic.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './styles.css'
import { applyLayout } from './layout'
import App from './App'

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
window.scrollTo(0, 0)
applyLayout()

// Dev-only hook for QA (qa/frame.html): read state, jump to points of the scroll.
if (import.meta.env.DEV) {
  void Promise.all([import('./store'), import('./motion/scroll')]).then(([st, sc]) => {
    ;(window as unknown as { __datum: unknown }).__datum = { store: st.store, go: sc.scrollToScreens }
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
