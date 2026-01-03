 "use client"

import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import type { SelectedLayout } from "../types/layout"
import type { CustomizationSettings } from "../types/customization"
import { APPROVED_FONTS } from "../types/customization"
import { ArrowLeft, Type, Save, Info } from "lucide-react"
import BackgroundPicker from "../components/BackgroundPicker"
import type { Background } from "../types/background"
// jsPDF sẽ được nạp động từ CDN khi cần để tránh thêm dependency npm
import { stripStyleProps, setStyleProps, minifySvg } from "../services/svg-utils"
import { embedExternalImages } from "../services/svg-embed"
import { exportPNG } from "../services/export-service"

// helper definitions moved to services (svg-utils, svg-embed, export-service)

export default function LayoutEditorPage() {
  const [selectedLayouts, setSelectedLayouts] = useState<SelectedLayout[]>([])
  const [currentLayoutIndex, _setCurrentLayoutIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activePanel, setActivePanel] = useState<"text" | "background">("text")
  const [selectedBackground, setSelectedBackground] = useState<Background | null>(null)
  const [svgSource, setSvgSource] = useState<string | null>(null)
  const svgRef = useRef<HTMLDivElement | null>(null)
  const [zoom, setZoom] = useState(0.1)
  const [baseSize, setBaseSize] = useState<{ w: number; h: number }>({ w: 1024, h: 1024 })
  const initializedFromSvg = useRef(false)
  const [preserveOriginalStyles, setPreserveOriginalStyles] = useState(true)
  const [fontFamilyByField, setFontFamilyByField] = useState<Record<string, string>>({})
  const [emblemUrl, setEmblemUrl] = useState<string | null>(null)
  const navigate = useNavigate()

  

  

  // Customization settings
  const [customization, setCustomization] = useState<CustomizationSettings>({
    brandName: "",
    slogan: "",
    address: "",
    phone: "",
    fontFamily: "Arial, sans-serif",
    fontSize: {
      brandName: 24,
      slogan: 16,
      address: 14,
      phone: 14,
    },
    colors: {
      background: "#ffffff",
      brandName: "#000000",
      slogan: "#374151",
      address: "#6b7280",
      phone: "#6b7280",
      logo: "#3b82f6",
    },
  })

  // current layout computed early for hooks deps
  const currentLayout = selectedLayouts[currentLayoutIndex]

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)

        const sessionId = localStorage.getItem("sessionID")
        if (!sessionId) {
          console.warn("[v0] Missing sessionID, continue with defaults")
        }

        // BE bảo trì: không gọi getBranding. Nếu có cache local thì áp dụng, nếu không dùng mặc định.
        try {
          const cached = localStorage.getItem("brandingProfile")
          if (cached) {
            const brandingData = JSON.parse(cached)
            const fullAddress = brandingData?.location
              ? `${brandingData.location.number || ''} ${brandingData.location.street || ''}, ${brandingData.location.ward || ''}, ${brandingData.location.city || ''}`.trim()
              : ""
            const logoColor = Array.isArray(brandingData?.main_color) && brandingData.main_color.length > 0
              ? brandingData.main_color[0]
              : "#3b82f6"
            setCustomization((prev) => ({
              ...prev,
              brandName: brandingData?.brand_name_full || prev.brandName,
              slogan: brandingData?.slogan || prev.slogan,
              address: fullAddress,
              phone: prev.phone,
              colors: {
                ...prev.colors,
                logo: logoColor,
              },
            }))
          } else {
            // giữ customization mặc định
          }
        } catch (e) {
          console.warn("[v0] skip getBranding and no valid cache:", e)
        }

        const layoutsData = localStorage.getItem("selectedLayouts")
        if (!layoutsData) {
          setError("Không tìm thấy layout đã chọn")
          return
        }
        const layouts: SelectedLayout[] = JSON.parse(layoutsData)
        setSelectedLayouts(layouts)

        // Đọc emblem variant để áp vào <image id="logo">
        const emblemData = localStorage.getItem("selectedEmblem")
        if (emblemData) {
          try {
            const parsed = JSON.parse(emblemData)
            if (parsed?.url) setEmblemUrl(parsed.url)
          } catch {}
        }

        const bgData = localStorage.getItem("selectedBackground")
        if (bgData) {
          try {
            setSelectedBackground(JSON.parse(bgData))
          } catch {}
        }
      } catch (err) {
        console.error("[v0] Failed to load editor data:", err)
        setError("Không thể tải thông tin. Vui lòng thử lại sau.")
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // Fetch SVG từ layoutURL cho layout hiện tại (top-level hook)
  useEffect(() => {
    const fetchSvg = async () => {
      try {
        const url = currentLayout?.layout.layoutURL
        if (!url) {
          // Không clear svgSource để tránh fallback ảnh khi tạm thời thiếu URL
          return
        }
        // Dùng proxy cùng origin để vượt CORS khi nguồn là R2 (giữ nguyên query string)
        let fetchUrl = url
        try {
          const u = new URL(url)
          if (u.hostname.endsWith('.r2.dev')) {
            fetchUrl = `/r2${u.pathname}${u.search}`
          }
        } catch {}
        const res = await fetch(fetchUrl, {
          method: "GET",
        })
        if (!res.ok) {
          throw new Error(`Failed to load SVG: ${res.status}`)
        }
        const text = await res.text()
        setSvgSource(text)
      } catch (e) {
        console.warn("[v0] Failed to fetch SVG from layoutURL:", e)
        // Giữ svgSource hiện tại để không rơi về <img>
      }
    }
    fetchSvg()
  }, [currentLayoutIndex, currentLayout?.layout.layoutURL])

  // Áp dụng customization vào inline SVG (heuristic nếu không có metadata)
  useEffect(() => {
    const root = svgRef.current
    if (!root) return
    const svg = root.querySelector('svg') as SVGSVGElement | null
    if (!svg) return

    try {
      // Cập nhật kích thước cơ sở từ viewBox/width/height để zoom chính xác
      let nextW = baseSize.w
      let nextH = baseSize.h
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
      if (nextW !== baseSize.w || nextH !== baseSize.h) {
        setBaseSize({ w: nextW, h: nextH })
      }

      const allTextNodes = Array.from(svg.querySelectorAll('text')) as SVGTextElement[]

      const findTextByHints = (hints: string[]): SVGTextElement | null => {
        // Ưu tiên match theo id/class
        for (const el of allTextNodes) {
          const id = (el.getAttribute('id') || '').toLowerCase()
          const cls = (el.getAttribute('class') || '').toLowerCase()
          if (hints.some((h) => id.includes(h) || cls.includes(h))) return el
        }
        // Fallback: match theo nội dung placeholder
        for (const el of allTextNodes) {
          const txt = (el.textContent || '').toLowerCase()
          if (hints.some((h) => txt.includes(h))) return el
        }
        return null
      }

      const applyText = (el: SVGTextElement | null, value: string, color: string, size: number, fieldKey: string) => {
        if (!el) return
        if (value) el.textContent = value
        // Luôn áp dụng màu chữ (fill), cả khi giữ nguyên style gốc
        el.setAttribute('fill', color)
        const tspans = Array.from(el.querySelectorAll('tspan')) as SVGTSpanElement[]
        tspans.forEach((t) => t.setAttribute('fill', color))

        // Luôn cho phép đổi font-family
        const ff = fontFamilyByField[fieldKey] || customization.fontFamily
        el.setAttribute('font-family', ff)
        tspans.forEach((t) => t.setAttribute('font-family', ff))

        // Làm sạch style hiện có khỏi các props liên quan để tránh lặp
        const KEYS = ['fill', 'font-family', 'font-size']
        const cleaned = stripStyleProps(el.getAttribute('style'), KEYS)
        if (!preserveOriginalStyles) {
          // Khi tắt giữ style: thêm fill, font-family, font-size một lần gọn gàng
          const merged = setStyleProps(cleaned, {
            fill: color,
            'font-family': ff,
            'font-size': `${size}px`,
          })
          el.setAttribute('style', merged)
        } else {
          // Khi giữ style: không thêm lại vào style, chỉ giữ cleaned (bỏ các props gây lặp)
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

      // Khởi tạo từ SVG gốc một lần nếu state đang trống
      if (!initializedFromSvg.current) {
        const parseSize = (el: SVGTextElement | null, fallback: number) => {
          if (!el) return fallback
          const attr = el.getAttribute('font-size') || ''
          const num = parseFloat(attr)
          return isNaN(num) ? fallback : num
        }
        setCustomization((prev) => ({
          ...prev,
          brandName: prev.brandName || (brandNode?.textContent?.trim() || prev.brandName),
          slogan: prev.slogan || (sloganNode?.textContent?.trim() || prev.slogan),
          address: prev.address || (addressNode?.textContent?.trim() || prev.address),
          phone: prev.phone || (phoneNode?.textContent?.trim() || prev.phone),
          fontSize: {
            brandName: prev.fontSize.brandName || parseSize(brandNode, prev.fontSize.brandName),
            slogan: prev.fontSize.slogan || parseSize(sloganNode, prev.fontSize.slogan),
            address: prev.fontSize.address || parseSize(addressNode, prev.fontSize.address),
            phone: prev.fontSize.phone || parseSize(phoneNode, prev.fontSize.phone),
          },
        }))
        initializedFromSvg.current = true
      }

      // Áp dụng theo state hiện tại
      applyText(brandNode, customization.brandName, customization.colors.brandName, customization.fontSize.brandName, 'brandName')
      applyText(sloganNode, customization.slogan, customization.colors.slogan, customization.fontSize.slogan, 'slogan')
      applyText(addressNode, customization.address, customization.colors.address, customization.fontSize.address, 'address')
      applyText(phoneNode, customization.phone, customization.colors.phone, customization.fontSize.phone, 'phone')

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
          // Dùng kích thước viewBox đã tính (baseSize) để tránh sai số khi getBBox/zoom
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
          bgImg.setAttribute('preserveAspectRatio', 'xMidYMid slice')
          bgImg.setAttribute('href', bgUrl)
          bgImg.setAttributeNS('http://www.w3.org/1999/xlink', 'href', bgUrl)
          // Ẩn mọi rect nền có khả năng phủ toàn bộ để tránh che ảnh nền
          rects.forEach((r) => {
            const w = (r.getAttribute('width') || '').toString()
            const h = (r.getAttribute('height') || '').toString()
            const wn = Number(w)
            const hn = Number(h)
            const coverAll = w.includes('%') || h.includes('%') || (wn && hn && wn >= baseSize.w * 0.9 && hn >= baseSize.h * 0.9)
            if (coverAll) r.setAttribute('fill', 'none')
          })
          // Ẩn thêm các phần tử được đánh dấu background/bg theo id/class (rect/path/polygon)
          const bgLike = Array.from(svg.querySelectorAll('rect, path, polygon')) as (SVGElement)[]
          bgLike.forEach((el) => {
            const id = (el.getAttribute('id') || '').toLowerCase()
            const cls = (el.getAttribute('class') || '').toLowerCase()
            if (id.includes('background') || id.includes('bg') || cls.includes('background') || cls.includes('bg')) {
              el.setAttribute('fill', 'none')
            }
          })
        } else {
          // Không có ảnh nền -> dùng màu
          const old = svg.querySelector('image#cascade-bg-image')
          if (old) old.remove()
          bgRect.setAttribute('fill', customization.colors.background)
        }
      }

      // Thay href của <image id="logo"> bằng emblem variant đã chọn
      if (emblemUrl) {
        const logoImg = svg.querySelector('image#logo') as SVGImageElement | null
        if (logoImg) {
          let url = emblemUrl
          try {
            const u = new URL(emblemUrl)
            if (u.hostname.endsWith('.r2.dev')) url = `/r2${u.pathname}${u.search}`
          } catch {}
          // set cả href và xlink:href để tương thích
          logoImg.setAttribute('href', url)
          logoImg.setAttributeNS('http://www.w3.org/1999/xlink', 'href', url)
        }
      }
    } catch (e) {
      console.warn('[v0] Failed to apply customization to SVG:', e)
    }
  }, [svgSource, customization, preserveOriginalStyles, selectedBackground, baseSize, emblemUrl, activePanel, zoom])

  

  const handleExport = async () => {
    try {
      console.log('[export] handleExport start')
      if (!currentLayout) {
        alert('Không có layout để xuất')
        return
      }

      // Serialize DOM SVG hiện tại, đồng thời NHÚNG toàn bộ ảnh để export canvas không bị mất nền/logo
      let sourceToSave: string | undefined = undefined
      const svg = svgRef.current?.querySelector('svg') as SVGSVGElement | null
      if (svg) {
        try {
          console.log('[export] begin embedExternalImages, baseSize=', baseSize)
          sourceToSave = await embedExternalImages(svg, baseSize)
          console.log('[export] embedExternalImages OK, length=', sourceToSave?.length)
        } catch (e) {
          console.warn('[v0] Failed to inline images, fallback to raw serialize:', e)
          try {
            const serializer = new XMLSerializer()
            sourceToSave = minifySvg(serializer.serializeToString(svg))
            console.log('[export] fallback raw serialize length=', sourceToSave?.length)
          } catch (err) {
            sourceToSave = svgSource ? minifySvg(svgSource) : undefined
          }
        }
      } else {
        sourceToSave = svgSource ? minifySvg(svgSource) : undefined
      }

      if (!sourceToSave) {
        alert('Chưa có SVG để xuất. Vui lòng đợi SVG tải xong hoặc thử lại.')
        return
      }

      // FE export PNG trực tiếp từ SVG hiện tại
      const stamped = minifySvg(sourceToSave)
      console.log('[export] call exportPNG, stampedLen=', stamped.length)
      await exportPNG(stamped, baseSize, `layout_${currentLayout.layout.layoutID}.png`)
      console.log('[export] exportPNG OK')

      // Lưu lại customization local để khôi phục nếu cần
      localStorage.setItem("layoutCustomization", JSON.stringify(customization))
      console.log('[export] localStorage set OK')
      console.log('[export] export finished, stay on editor')
    } catch (err) {
      console.error("[v0] Failed to export job:", err)
      alert("Không thể xuất. Vui lòng thử lại.")
    }
  }
  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto py-8 px-4">
        <div className="text-center py-12">Đang tải trình chỉnh sửa...</div>
      </div>
    )
  }

  if (error || selectedLayouts.length === 0) {
    return (
      <div className="w-full max-w-7xl mx-auto py-8 px-4">
        <div className="text-center py-12">
          <div className="text-red-600 text-lg mb-4">{error || "Không tìm thấy layout"}</div>
          <button
            onClick={() => navigate("/layout-list")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Quay lại chọn layout
          </button>
        </div>
      </div>
    )
  }

  // Render SVG inline, không dùng metadata nữa

  return (
    <div className="w-full h-screen flex flex-col bg-gray-50 overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 relative z-10 sticky top-0">
        <div className="flex items-center justify-between">
          <button onClick={() => navigate("/layout-list")} className="text-blue-600 hover:text-blue-700 font-medium">
            <ArrowLeft className="inline w-4 h-4 mr-1" />
            Quay lại
          </button>
          <div className="flex items-center gap-4">
            <button
              onClick={handleExport}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Xuất ảnh
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Panel - Editing Controls */}
        <div className="w-full md:w-80 bg-white md:border-r border-gray-200 overflow-y-auto order-2 md:order-1 relative z-10 h-full">
          <div className="p-4 md:p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Tùy chỉnh Layout</h2>

            <div className="mb-6 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-yellow-800">
                  <p className="font-semibold mb-1">Giới hạn chỉnh sửa:</p>
                  <ul className="list-disc list-inside space-y-0.5">
                    <li>Chỉ có thể chỉnh sửa văn bản, font chữ và màu sắc</li>
                    <li>Không thể di chuyển vị trí các thành phần</li>
                    <li>Không thể thay đổi kích thước</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Panel Tabs */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setActivePanel("text")}
                className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium ${
                  activePanel === "text" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-700"
                }`}
              >
                <Type className="inline w-4 h-4 mr-1" />
                Văn bản
              </button>
              <button
                onClick={() => setActivePanel("background")}
                className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium ${
                  activePanel === "background" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-700"
                }`}
              >
                Nền
              </button>
              <button className="hidden" />
            </div>

            <div className="mb-4 flex items-center justify-between hidden">
              <label className="text-sm text-gray-700">Giữ nguyên style gốc</label>
              <input
                type="checkbox"
                checked={preserveOriginalStyles}
                onChange={(e) => setPreserveOriginalStyles(e.target.checked)}
                className="h-4 w-4"
              />
            </div>

            {/* Text Editing Panel: mỗi field có Nội dung + Màu (ô tròn) + Font riêng + Size */}
            {activePanel === "text" && (
              <div className="space-y-4">
                {/* Brand Name */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tên thương hiệu</label>
                  <input
                    type="text"
                    value={customization.brandName}
                    onChange={(e) => setCustomization({ ...customization, brandName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={customization.colors.brandName}
                      onChange={(e) =>
                        setCustomization({
                          ...customization,
                          colors: { ...customization.colors, brandName: e.target.value },
                        })
                      }
                      className="h-8 w-8 rounded-full border border-gray-300 p-0"
                    />
                    <select
                      value={fontFamilyByField['brandName'] || customization.fontFamily}
                      onChange={(e) => setFontFamilyByField((m) => ({ ...m, brandName: e.target.value }))}
                      className={"flex-1 px-3 py-2 border border-gray-300 rounded-lg"}
                    >
                      {APPROVED_FONTS.map((font) => (
                        <option key={font.value} value={font.value}>
                          {font.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                {/* Slogan */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Slogan</label>
                  <input
                    type="text"
                    value={customization.slogan}
                    onChange={(e) => setCustomization({ ...customization, slogan: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={customization.colors.slogan}
                      onChange={(e) =>
                        setCustomization({
                          ...customization,
                          colors: { ...customization.colors, slogan: e.target.value },
                        })
                      }
                      className="h-8 w-8 rounded-full border border-gray-300 p-0"
                    />
                    <select
                      value={fontFamilyByField['slogan'] || customization.fontFamily}
                      onChange={(e) => setFontFamilyByField((m) => ({ ...m, slogan: e.target.value }))}
                      className={"flex-1 px-3 py-2 border border-gray-300 rounded-lg"}
                    >
                      {APPROVED_FONTS.map((font) => (
                        <option key={font.value} value={font.value}>
                          {font.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                {/* Address */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Địa chỉ</label>
                  <textarea
                    value={customization.address}
                    onChange={(e) => setCustomization({ ...customization, address: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={customization.colors.address}
                      onChange={(e) =>
                        setCustomization({
                          ...customization,
                          colors: { ...customization.colors, address: e.target.value },
                        })
                      }
                      className="h-8 w-8 rounded-full border border-gray-300 p-0"
                    />
                    <select
                      value={fontFamilyByField['address'] || customization.fontFamily}
                      onChange={(e) => setFontFamilyByField((m) => ({ ...m, address: e.target.value }))}
                      className={"flex-1 px-3 py-2 border border-gray-300 rounded-lg"}
                    >
                      {APPROVED_FONTS.map((font) => (
                        <option key={font.value} value={font.value}>
                          {font.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                {/* Phone */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Số điện thoại</label>
                  <input
                    type="text"
                    value={customization.phone}
                    onChange={(e) => setCustomization({ ...customization, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={customization.colors.phone}
                      onChange={(e) =>
                        setCustomization({
                          ...customization,
                          colors: { ...customization.colors, phone: e.target.value },
                        })
                      }
                      className="h-8 w-8 rounded-full border border-gray-300 p-0"
                    />
                    <select
                      value={fontFamilyByField['phone'] || customization.fontFamily}
                      onChange={(e) => setFontFamilyByField((m) => ({ ...m, phone: e.target.value }))}
                      className={"flex-1 px-3 py-2 border border-gray-300 rounded-lg"}
                    >
                      {APPROVED_FONTS.map((font) => (
                        <option key={font.value} value={font.value}>
                          {font.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Font Panel */}
            {activePanel === "background" && (
              <div className="space-y-6">
                <BackgroundPicker
                  selectedBackground={selectedBackground}
                  onSelectBackground={(bg) => {
                    setSelectedBackground(bg)
                    if (bg) {
                      localStorage.setItem("selectedBackground", JSON.stringify(bg))
                    } else {
                      localStorage.removeItem("selectedBackground")
                    }
                  }}
                  selectedColor={customization.colors.background}
                  onChangeColor={(value) =>
                    setCustomization({
                      ...customization,
                      colors: { ...customization.colors, background: value },
                    })
                  }
                />
              </div>
            )}

          </div>
        </div>

        {/* Center - Preview Canvas */}
        <div className="flex-1 flex flex-col bg-gray-100 order-1 md:order-2 relative z-0">
          {/* Navigation */}
          <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-2 md:py-3 flex items-center justify-between">
            <div className="text-sm font-medium text-gray-700">
              {currentLayout?.categoryName} - Layout #{currentLayout?.layout.layoutID}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setZoom((z) => Math.max(0.1, +(z - 0.01).toFixed(2)))}
                className="px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded"
              >
                -
              </button>
              <input
                type="range"
                min={0.01}
                max={0.25}
                step={0.005}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
              />
              <button
                onClick={() => setZoom((z) => Math.min(0.25, +(z + 0.01).toFixed(2)))}
                className="px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded"
              >
                +
              </button>
            </div>
          </div>

          {/* Preview */}
          <div className="flex-1 overflow-hidden p-4 md:p-8">
            <div className="max-w-4xl mx-auto">
              <div
                className="border-2 border-gray-300 rounded-xl overflow-hidden shadow-lg"
              >
                <div className="aspect-video relative overflow-auto">
                  {/* Inline SVG Canvas */}
                  {svgSource ? (
                    <div className="absolute inset-0 p-2">
                      <div
                        className="mx-auto"
                        style={{
                          width: `${baseSize.w}px`,
                          height: `${baseSize.h}px`,
                          transform: `scale(${zoom})`,
                          transformOrigin: 'top left',
                        }}
                      >
                        <div
                          ref={svgRef}
                          // Chú ý: render inline SVG để có thể chỉnh sửa DOM trực tiếp
                          dangerouslySetInnerHTML={{ __html: svgSource }}
                        />
                      </div>
                    </div>
                  ) : (
                    <img
                      src={currentLayout?.layout.layoutURL || "/placeholder.svg"}
                      alt={`Layout ${currentLayout?.layout.layoutID}`}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
