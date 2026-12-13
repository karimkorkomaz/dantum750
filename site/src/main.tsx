// Datum 750 · the D2 "In hand" site. Fonts are self-hosted (Fontsource), so the footer's
// "collects nothing and sends nothing" stays true: no third-party requests at runtime.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import './styles.css'
import { CSS_DUR, CSS_EASE } from './motion/curves'
import App from './App'

// the motion module's curves, for the CSS transitions
for (const [k, v] of Object.entries({ ...CSS_EASE, ...CSS_DUR })) document.documentElement.style.setProperty(`--${k}`, v)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
