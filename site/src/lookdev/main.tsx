// Look-dev entry (checkpoint 1b): /lookdev.html?dir=1|2&frame=a|b[&motion=1][&demo=1]
// Separate from the main site; nothing here is imported by src/main.tsx.
import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { DIR } from './shared/params'
import './lookdev.css'

const D1App = lazy(async () => {
  await Promise.all([
    import('@fontsource/instrument-serif/latin-400.css'),
    import('@fontsource/geist/latin-400.css'),
    import('@fontsource/geist/latin-500.css'),
    import('@fontsource/geist-mono/latin-400.css'),
    import('@fontsource/geist-mono/latin-500.css'),
  ])
  return import('./d1/D1App')
})
const D2App = lazy(async () => {
  await Promise.all([
    import('@fontsource-variable/archivo/wdth.css'),
    import('@fontsource/jetbrains-mono/latin-400.css'),
  ])
  return import('./d2/D2App')
})

document.documentElement.dataset.dir = String(DIR)
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={null}>{DIR === 1 ? <D1App /> : <D2App />}</Suspense>
  </StrictMode>,
)
