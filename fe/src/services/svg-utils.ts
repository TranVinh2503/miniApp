// Utility functions for SVG manipulation and style handling

export const stripStyleProps = (style: string | null | undefined, keys: string[]): string => {
  const lower = keys.map((k) => k.toLowerCase())
  const parts = (style || "")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean)
    .filter((decl) => {
      const k = decl.split(":")[0]?.trim().toLowerCase()
      return !lower.includes(k)
    })
  return parts.join("; ")
}

export const setStyleProps = (style: string | null | undefined, entries: Record<string, string>): string => {
  const keys = Object.keys(entries)
  const base = stripStyleProps(style, keys)
  const additions = Object.entries(entries)
    .map(([k, v]) => `${k}: ${v}`)
    .join("; ")
  if (!base) return additions
  if (!additions) return base
  return `${base}; ${additions}`
}

export const minifySvg = (src: string): string => {
  try {
    let s = src
    s = s.replace(/<\?xml[^>]*>/gi, "")
    s = s.replace(/<!DOCTYPE[^>]*>/gi, "")
    s = s.replace(/<!--([\s\S]*?)-->/g, "")
    s = s.replace(/>\s+</g, "><")
    s = s.replace(/\s{2,}/g, " ")
    s = s.trim()
    return s
  } catch {
    return src
  }
}

export const getImageHref = (img: SVGImageElement): string | null => {
  const XLINK = 'http://www.w3.org/1999/xlink'
  return (
    img.getAttribute('href') ||
    img.getAttributeNS(XLINK, 'href') ||
    img.getAttribute('xlink:href')
  )
}

export const setImageHref = (img: SVGImageElement, href: string) => {
  // Prefer 'href' but set xlink:href for compatibility
  const XLINK = 'http://www.w3.org/1999/xlink'
  try { img.removeAttributeNS(XLINK, 'href') } catch {}
  try { img.removeAttribute('xlink:href') } catch {}
  img.setAttribute('href', href)
  try { img.setAttributeNS(XLINK, 'href', href) } catch {}
}
