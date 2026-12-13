// Model download with progress, started on demand after first paint (snippets/deferred-3d.md).
// Never <link rel=preload> the GLB: it would compete with the fonts.
export const MODEL_PATH = '/models/datum-750.glb'

let progress = 0
const listeners = new Set<(p: number) => void>()
const set = (p: number) => {
  progress = Math.min(1, p)
  listeners.forEach((fn) => fn(progress))
}
export const onModelProgress = (fn: (p: number) => void) => {
  listeners.add(fn)
  fn(progress)
  return () => void listeners.delete(fn)
}

let pending: Promise<string> | null = null
export const loadModel = () => (pending ??= download())
async function download(): Promise<string> {
  try {
    const res = await fetch(MODEL_PATH)
    if (!res.ok) throw new Error(String(res.status))
    const total = Number(res.headers.get('content-length')) || 0
    if (!res.body || !total) {
      const b = await res.blob()
      set(1)
      return URL.createObjectURL(b)
    }
    const reader = res.body.getReader()
    const chunks: BlobPart[] = []
    let got = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      chunks.push(value)
      got += value.length
      set(Math.min(0.99, got / total))
    }
    set(1)
    return URL.createObjectURL(new Blob(chunks, { type: 'model/gltf-binary' }))
  } catch {
    set(1)
    return MODEL_PATH
  }
}
