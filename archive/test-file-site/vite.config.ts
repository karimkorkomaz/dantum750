import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Preload the fonts the first screen paints with (h1 Newsreader 300 + its italic, and Plex Mono 400 for
// the header, readings, title block and axis). The model is NOT preloaded: it loads after first paint.
const preloadFonts = (): Plugin => ({
  name: 'preload-fonts',
  transformIndexHtml: {
    order: 'post',
    handler(html, ctx) {
      if (!ctx.bundle || !ctx.filename.endsWith('index.html')) return html // main site only
      const fonts = Object.keys(ctx.bundle).filter((f) =>
        /newsreader-latin-300-(normal|italic).*\.woff2$|ibm-plex-mono-latin-400-normal.*\.woff2$/.test(f),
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
  // Two entries: the site (index.html) and the look-dev frames (lookdev.html, checkpoint 1b).
  build: {
    rollupOptions: {
      input: { main: 'index.html', lookdev: 'lookdev.html' },
    },
  },
})
