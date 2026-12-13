import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Preload the font the first screen paints with (Archivo, variable width: the h1, kicker and nav;
// JetBrains Mono only appears later, on the labels and counters). The model is NOT preloaded: it loads after first paint.
const preloadFonts = (): Plugin => ({
  name: 'preload-fonts',
  transformIndexHtml: {
    order: 'post',
    handler(html, ctx) {
      if (!ctx.bundle || !ctx.filename.endsWith('index.html')) return html // main site only
      const fonts = Object.keys(ctx.bundle).filter((f) =>
        /archivo-latin-wdth-normal.*\.woff2$/.test(f),
      )
      return {
        html,
        tags: fonts.map((f) => ({
          tag: 'link',
          attrs: { rel: 'preload', href: '/' + f, as: 'font', type: 'font/woff2', crossorigin: '' },
          injectTo: 'head' as const,
        })),
      }
    },
  },
})

export default defineConfig({
  plugins: [react(), preloadFonts()],
  server: { port: 5180, strictPort: true },
  // The build ships the site only (review 19, N7). The look-dev frames still run on the dev server at
  // /lookdev.html (Vite serves any html in dev); set LOOKDEV=1 to build them too.
  build: {
    rollupOptions: {
      input: (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.LOOKDEV ? { main: 'index.html', lookdev: 'lookdev.html' } : { main: 'index.html' },
    },
  },
})
