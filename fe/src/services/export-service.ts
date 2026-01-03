// Export PNG from SVG markup to a downloaded file, using Blob URL. No window.open.
export const exportPNG = async (
  svgMarkup: string,
  size: { w: number; h: number },
  filename = 'layout.png'
) => {
  console.log('[export] exportPNG start, canvas size=', size)
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' })
  const canvas = document.createElement('canvas')
  canvas.width = size.w
  canvas.height = size.h
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high' as any

  // Prefer createImageBitmap for stability
  let ok = false
  if ('createImageBitmap' in window) {
    try {
      const bmp = await createImageBitmap(blob)
      ctx.drawImage(bmp, 0, 0, size.w, size.h)
      ok = true
      console.log('[export] draw via createImageBitmap OK')
    } catch {}
  }

  if (!ok) {
    const blobUrl = URL.createObjectURL(blob)
    const img = new Image()
    try {
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve()
        img.onerror = (e) => reject(e)
        img.src = blobUrl
      })
      ctx.drawImage(img, 0, 0, size.w, size.h)
      ok = true
    } catch (e) {
      console.warn('[export] <img> path failed, will try canvg')
    } finally {
      try { URL.revokeObjectURL(blobUrl) } catch {}
    }
  }

  if (!ok) {
    // Final fallback: render with canvg UMD
    console.warn('[export] fallback to canvg renderer')
    const loadCanvg = async () => {
      const w: any = window as any
      if (w.canvg?.Canvg) return w.canvg.Canvg
      let s = document.getElementById('canvg-cdn') as HTMLScriptElement | null
      if (!s) {
        s = document.createElement('script')
        s.id = 'canvg-cdn'
        s.src = 'https://cdn.jsdelivr.net/npm/canvg@3.0.10/lib/umd.min.js'
        s.crossOrigin = 'anonymous'
        document.head.appendChild(s)
        await new Promise<void>((resolve, reject) => {
          s!.onload = () => resolve()
          s!.onerror = () => reject(new Error('Failed to load canvg CDN'))
        })
      }
      return (window as any).canvg.Canvg
    }
    try {
      const CanvgCtor = await loadCanvg()
      const v = CanvgCtor.fromString(ctx, svgMarkup)
      await v.render()
      ok = true
      console.log('[export] canvg render OK')
    } catch (e) {
      console.error('[export] canvg render error:', e)
    }
  }

  // Download via Blob URL to avoid window.open
  await new Promise<void>((resolve, reject) => {
    try {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('toBlob returned null'))
          return
        }
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = filename
        a.style.display = 'none'
        document.body.appendChild(a)
        a.click()
        a.remove()
        setTimeout(() => {
          try { URL.revokeObjectURL(url) } catch {}
          resolve()
        }, 0)
      }, 'image/png')
    } catch (e) {
      reject(e as any)
    }
  })
  console.log('[export] exportPNG done, file=', filename)
}
