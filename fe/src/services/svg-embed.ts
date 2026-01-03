import { getImageHref, setImageHref, minifySvg } from './svg-utils'

// Fetch URL -> { dataUrl, contentType } (PNG/JPEG/SVG)
export const fetchAsDataURL = async (origUrl: string): Promise<{ dataUrl: string; contentType: string }> => {
  const tryFetch = async (u: string) => {
    console.log('[export] tryFetch:', u)
    const res = await fetch(u, { credentials: 'omit', mode: 'cors' })
    if (!res.ok) throw new Error('Failed to fetch image: ' + u)
    const ct = (res.headers.get('Content-Type') || '').toLowerCase()
    console.log('[export] fetched:', u, 'content-type:', ct)
    const blob = await res.blob()
    const dataUrl: string = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
    if (!dataUrl.startsWith('data:image/')) {
      throw new Error('Non-image content fetched: ' + ct)
    }
    return { dataUrl, contentType: ct }
  }

  try {
    return await tryFetch(origUrl)
  } catch (e) {
    try {
      const u = new URL(origUrl, window.location.origin)
      if (u.hostname.endsWith('.r2.dev')) {
        console.warn('[export] try fallback /r2 for', origUrl)
        return await tryFetch(`/r2${u.pathname}`)
      }
    } catch {}
    throw e
  }
}

// Raster một SVG dataURL (hoặc blob) thành PNG dataURL ở kích thước w/h
export const rasterSvgToPngDataUrl = async (svgDataUrl: string, w: number, h: number): Promise<string> => {
  console.log('[export] rasterSvgToPngDataUrl start, size=', w, h)
  const res = await fetch(svgDataUrl)
  const blob = await res.blob()
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.floor(w))
  canvas.height = Math.max(1, Math.floor(h))
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high' as any
  let drawn = false
  if ('createImageBitmap' in window) {
    try {
      const bmp = await createImageBitmap(blob)
      ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height)
      drawn = true
      console.log('[export] raster via createImageBitmap OK')
    } catch {}
  }
  if (!drawn) {
    const img = new Image()
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = (e) => reject(e)
      img.src = URL.createObjectURL(blob)
    })
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    console.log('[export] raster via <img> fallback OK')
  }
  return canvas.toDataURL('image/png')
}

// Nhúng toàn bộ ảnh (<image>) trong SVG thành data URL, set width/height rõ ràng rồi trả về markup đã minify
export const embedExternalImages = async (svgEl: SVGSVGElement, size: { w: number; h: number }): Promise<string> => {
  const clone = svgEl.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  if (!clone.getAttribute('xmlns:xlink')) {
    clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink')
  }
  clone.setAttribute('width', String(size.w))
  clone.setAttribute('height', String(size.h))
  const images = Array.from(clone.querySelectorAll('image')) as SVGImageElement[]
  console.log('[export] embedExternalImages: found images =', images.length)
  for (const img of images) {
    try { img.removeAttribute('xlink:href') } catch {}
    try { img.removeAttributeNS('http://www.w3.org/1999/xlink', 'href') } catch {}
    const href = getImageHref(img)
    if (!href) continue
    if (href.startsWith('data:')) continue
    console.log('[export] inlining image href=', href)
    try {
      const { dataUrl, contentType } = await fetchAsDataURL(href)
      if (dataUrl.startsWith('data:image/')) {
        if (contentType.includes('image/svg+xml') || dataUrl.startsWith('data:image/svg+xml')) {
          const iw = Number(img.getAttribute('width')) || size.w
          const ih = Number(img.getAttribute('height')) || size.h
          try {
            const pngUrl = await rasterSvgToPngDataUrl(dataUrl, iw, ih)
            setImageHref(img, pngUrl)
            console.log('[export] inlined SVG->PNG, size=', iw, ih)
          } catch (e) {
            setImageHref(img, dataUrl)
            console.warn('[export] fallback keep SVG dataUrl for image')
          }
        } else {
          setImageHref(img, dataUrl)
          console.log('[export] inlined image as data:', contentType)
        }
      }
    } catch (e) {
      console.warn('[v0] Failed to inline image:', href, e)
    }
  }
  const serializer = new XMLSerializer()
  return minifySvg(serializer.serializeToString(clone))
}
