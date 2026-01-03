import type { CustomizationSettings } from '../types/customization'
import type { Background } from '../types/background'
import { stripStyleProps, setStyleProps } from './svg-utils'

export const computeBaseSizeFromSvg = (
  svg: SVGSVGElement,
  fallback: { w: number; h: number }
): { w: number; h: number } => {
  let nextW = fallback.w
  let nextH = fallback.h
  const vb = svg.getAttribute('viewBox')
  if (vb) {
    const parts = vb.split(/\s+/).map((v) => Number(v))
    if (parts.length === 4 && parts.every((n) => !isNaN(n))) {
      nextW = parts[2]
      nextH = parts[3]
    }
  } else {
    const w = Number(svg.getAttribute('width'))
    const h = Number(svg.getAttribute('height'))
    if (!isNaN(w) && !isNaN(h) && w > 0 && h > 0) {
      nextW = w
      nextH = h
    }
  }
  return { w: nextW, h: nextH }
}

export const applyTextCustomizations = (
  svg: SVGSVGElement,
  customization: CustomizationSettings,
  fontFamilyByField: Record<string, string>,
  preserveOriginalStyles: boolean
) => {
  const allTextNodes = Array.from(svg.querySelectorAll('text')) as SVGTextElement[]

  const findTextByHints = (hints: string[]): SVGTextElement | null => {
    for (const el of allTextNodes) {
      const id = (el.getAttribute('id') || '').toLowerCase()
      const cls = (el.getAttribute('class') || '').toLowerCase()
      if (hints.some((h) => id.includes(h) || cls.includes(h))) return el
    }
    for (const el of allTextNodes) {
      const txt = (el.textContent || '').toLowerCase()
      if (hints.some((h) => txt.includes(h))) return el
    }
    return null
  }

  const applyText = (el: SVGTextElement | null, value: string, color: string, size: number, fieldKey: string) => {
    if (!el) return
    if (value) el.textContent = value
    el.setAttribute('fill', color)
    const tspans = Array.from(el.querySelectorAll('tspan')) as SVGTSpanElement[]
    tspans.forEach((t) => t.setAttribute('fill', color))

    const ff = fontFamilyByField[fieldKey] || customization.fontFamily
    el.setAttribute('font-family', ff)
    tspans.forEach((t) => t.setAttribute('font-family', ff))

    const KEYS = ['fill', 'font-family', 'font-size']
    const cleaned = stripStyleProps(el.getAttribute('style'), KEYS)
    if (!preserveOriginalStyles) {
      const merged = setStyleProps(cleaned, {
        fill: color,
        'font-family': ff,
        'font-size': `${size}px`,
      })
      el.setAttribute('style', merged)
    } else {
      el.setAttribute('style', cleaned)
    }

    tspans.forEach((t) => {
      const tpClean = stripStyleProps(t.getAttribute('style'), KEYS)
      if (!preserveOriginalStyles) {
        const merged = setStyleProps(tpClean, {
          fill: color,
          'font-family': ff,
          'font-size': `${size}px`,
        })
        t.setAttribute('style', merged)
      } else {
        t.setAttribute('style', tpClean)
      }
    })
  }

  const brandNode = findTextByHints(['brand', 'branding', 'name', 'title']) || allTextNodes[0] || null
  const sloganNode = findTextByHints(['slogan', 'tagline', 'subtitle']) || allTextNodes[1] || null
  const addressNode = findTextByHints(['address', 'addr', 'location']) || allTextNodes[2] || null
  const phoneNode = findTextByHints(['phone', 'tel', 'hotline']) || allTextNodes[3] || null

  applyText(brandNode, customization.brandName, customization.colors.brandName, customization.fontSize.brandName, 'brandName')
  applyText(sloganNode, customization.slogan, customization.colors.slogan, customization.fontSize.slogan, 'slogan')
  applyText(addressNode, customization.address, customization.colors.address, customization.fontSize.address, 'address')
  applyText(phoneNode, customization.phone, customization.colors.phone, customization.fontSize.phone, 'phone')
}

export const applyBackgroundAndLogo = (
  svg: SVGSVGElement,
  selectedBackground: Background | null,
  baseSize: { w: number; h: number },
  emblemUrl: string | null,
  solidBgColor: string
) => {
  const rects = Array.from(svg.querySelectorAll('rect')) as SVGRectElement[]
  const bgRectById = rects.find((r) => (
    (r.getAttribute('id') || '').toLowerCase().includes('background') ||
    (r.getAttribute('id') || '').toLowerCase().includes('bg')
  ))
  const bgRectBySize = rects.find((r) => {
    const w = r.getAttribute('width') || ''
    const h = r.getAttribute('height') || ''
    return w.includes('%') || h.includes('%')
  })
  const bgRect = bgRectById || bgRectBySize || rects[0] || null

  if (bgRect) {
    if (selectedBackground) {
      const bx = 0, by = 0, bw = baseSize.w, bh = baseSize.h
      let bgImg = svg.querySelector('image#cascade-bg-image') as SVGImageElement | null
      if (!bgImg) {
        bgImg = document.createElementNS('http://www.w3.org/2000/svg', 'image') as SVGImageElement
        bgImg.setAttribute('id', 'cascade-bg-image')
        svg.insertBefore(bgImg, svg.firstChild)
      }
      let bgUrl = selectedBackground.backgroundURL
      try {
        const u = new URL(bgUrl)
        if (u.hostname.endsWith('.r2.dev')) bgUrl = `/r2${u.pathname}${u.search}`
      } catch {}
      bgImg.setAttribute('x', String(bx))
      bgImg.setAttribute('y', String(by))
      bgImg.setAttribute('width', String(bw))
      bgImg.setAttribute('height', String(bh))
      ;(bgImg as any).setAttribute('preserveAspectRatio', 'xMidYMid slice')
      bgImg.setAttribute('href', bgUrl)
      bgImg.setAttributeNS('http://www.w3.org/1999/xlink', 'href', bgUrl)
      rects.forEach((r) => {
        const w = (r.getAttribute('width') || '').toString()
        const h = (r.getAttribute('height') || '').toString()
        const wn = Number(w)
        const hn = Number(h)
        const coverAll = w.includes('%') || h.includes('%') || (wn && hn && wn >= baseSize.w * 0.9 && hn >= baseSize.h * 0.9)
        if (coverAll) r.setAttribute('fill', 'none')
      })
      const bgLike = Array.from(svg.querySelectorAll('rect, path, polygon')) as SVGElement[]
      bgLike.forEach((el) => {
        const id = (el.getAttribute('id') || '').toLowerCase()
        const cls = (el.getAttribute('class') || '').toLowerCase()
        if (id.includes('background') || id.includes('bg') || cls.includes('background') || cls.includes('bg')) {
          el.setAttribute('fill', 'none')
        }
      })
    } else {
      const old = svg.querySelector('image#cascade-bg-image')
      if (old) old.remove()
      bgRect.setAttribute('fill', solidBgColor)
    }
  }

  if (emblemUrl) {
    const logoImg = svg.querySelector('image#logo') as SVGImageElement | null
    if (logoImg) {
      let url = emblemUrl
      try {
        const u = new URL(emblemUrl)
        if (u.hostname.endsWith('.r2.dev')) url = `/r2${u.pathname}${u.search}`
      } catch {}
      logoImg.setAttribute('href', url)
      logoImg.setAttributeNS('http://www.w3.org/1999/xlink', 'href', url)
    }
  }
}
