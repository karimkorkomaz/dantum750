// Film grain: one static 128 px noise tile, generated once, as a fixed overlay (3%, overlay blend).
import { useMemo } from 'react'

export function Grain() {
  const url = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')!
    const img = g.createImageData(128, 128)
    let s = 1234567
    for (let i = 0; i < img.data.length; i += 4) {
      s = (s * 16807) % 2147483647
      const v = (s / 2147483647) * 255
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v
      img.data[i + 3] = 255
    }
    g.putImageData(img, 0, 0)
    return c.toDataURL()
  }, [])
  return <div className="ld-grain" aria-hidden style={{ backgroundImage: `url(${url})` }} />
}
