"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import ConceptGrid from "../components/ConceptGrid"
import { searchEmblems } from "../services/emblemService"
import { generateAILogos } from "../services/aiLogoService"
import { getBranding } from "../services/brandingService"
import type { BrandingProfile } from "../types/branding"
import type { Emblem } from "../types/emblem"
import { extractMainColor, generateSloganSuggestions } from "../utils/colorAdjustment"

type ConceptMode = "library" | "ai"

export default function ConceptsPage() {
  const [emblems, setEmblems] = useState<Emblem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [brandingProfile, setBrandingProfile] = useState<BrandingProfile | null>(null)
  const [keywords, setKeywords] = useState<string[]>([])
  const [mode, setMode] = useState<ConceptMode>("library")
  const [mainColor, setMainColor] = useState<string>("#3B82F6")
  const [selectedKeyword, setSelectedKeyword] = useState<string>("window")
  const navigate = useNavigate()

  const session_id = localStorage.getItem("sessionID") || localStorage.getItem("chatUserID") || ""

  useEffect(() => {
    const loadBrandingProfile = async () => {
      if (session_id) {
        try {
          console.log("[v0] Loading branding profile for session:", session_id)
          const profile = await getBranding({ session_id })
          setBrandingProfile(profile)
          const color = extractMainColor(profile.main_color || [])
          setMainColor(color)
          console.log("[v0] Branding profile loaded:", profile)
        } catch (error) {
          console.error("[v0] Failed to load branding profile:", error)
        }
      }
    }

    loadBrandingProfile()
  }, [session_id])

  useEffect(() => {
    let mounted = true
    setLoading(true)
    setError(null)

    const loadEmblems = async () => {
      try {
        if (mode === "library") {
          // Gọi API với 1 keyword tương ứng nút filter
          const searchKeywords = [selectedKeyword || "window"]
          console.log("[v0] Searching library emblems with keyword:", searchKeywords)
          const data = await searchEmblems(searchKeywords)
          const emblemArray = Array.isArray(data) ? data : []

          const sloganSuggestions = brandingProfile
            ? generateSloganSuggestions(brandingProfile.brand_name_full, brandingProfile.main_services || [])
            : ["Chất lượng hàng đầu", "Đồng hành cùng bạn", "Giải pháp tối ưu"]

          const emblemsWithSlogans = emblemArray.map((emblem, index) => ({
            ...emblem,
            slogan: sloganSuggestions[index % sloganSuggestions.length],
          }))

          if (mounted) {
            const uniqueByUid = (() => {
              const seen = new Set<string>()
              const out: any[] = []
              for (const e of emblemsWithSlogans) {
                const id = String((e as any).uid || '')
                if (!seen.has(id)) {
                  seen.add(id)
                  out.push(e)
                }
              }
              return out
            })()
            setEmblems(uniqueByUid as any)
            try {
              const norm = (s: any) => String(s || "").toLowerCase().trim()
              const counts = (uniqueByUid as any[]).reduce((acc: Record<string, number>, e: any) => {
                const t = norm(e.type)
                acc[t] = (acc[t] || 0) + 1
                return acc
              }, {})
              console.log("[v0] Emblem type counts:", counts)
              console.log("[v0] Total emblems fetched (unique):", uniqueByUid.length)
            } catch {}
          }
        } else {
          console.log("[v0] Generating AI logos...")
          const brandingInfo = brandingProfile
            ? `Brand: ${brandingProfile.brand_name_full}, Services: ${brandingProfile.main_services?.join(", ")}, Style: ${brandingProfile.logo_style?.join(", ")}, Colors: ${brandingProfile.main_color?.join(", ")}`
            : "Modern tech company logo"

          const aiLogos = await generateAILogos(session_id, brandingInfo)

          const aiEmblems: Emblem[] = aiLogos.map((logo, index) => ({
            uid: logo.uid || `ai-${index}`,
            type: "AI Generated",
            category: "ai",
            url: logo.url,
            slogan: brandingProfile?.slogan || "Logo được tạo bởi AI",
          }))

          if (mounted) {
            setEmblems(aiEmblems)
          }
        }
      } catch (error) {
        console.error("[v0] Failed to load emblems:", error)
        if (mounted) {
          setError("Không thể tải biểu tượng. Vui lòng thử lại sau.")
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    loadEmblems()

    return () => {
      mounted = false
    }
  }, [brandingProfile, mode, session_id, selectedKeyword])

  const handleSelectEmblem = (emblem: Emblem) => {
    console.log("[v0] Selected emblem:", emblem)
    localStorage.setItem("selectedEmblem", JSON.stringify(emblem))
    navigate("/color-variant")
  }

  const filteredEmblems = (() => {
    if (!selectedKeyword) return emblems
    const norm = (s: any) => String(s || "").toLowerCase().trim()
    const kw = norm(selectedKeyword)
    const out = emblems.filter((e: any) => {
      const t = norm((e as any).type)
      const c = norm((e as any).category)
      const u = norm((e as any).url)
      return t === kw || t.includes(kw) || c.includes(kw) || u.includes(kw)
    })
    try {
      console.log("[v0] Filter:", { kw, total: emblems.length, matched: out.length })
    } catch {}
    return out
  })()

  if (error) {
    return (
      <div className="w-full max-w-4xl mx-auto py-4 sm:py-8 px-4 sm:px-6">
        <div className="text-center py-12">
          <div className="text-red-600 text-base sm:text-lg mb-4">{error}</div>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 min-h-[44px]"
          >
            Tải lại trang
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-6xl mx-auto py-4 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-4 sm:mb-6 gap-3">
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setMode("library")}
            className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors text-sm sm:text-base min-h-[40px] ${
              mode === "library"
                ? "bg-gray-900 text-white"
                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
            }`}
          >
            Thư viện
          </button>
          <div className="flex flex-col items-stretch">
            <button
              type="button"
              disabled
              aria-disabled="true"
              className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-lg font-medium text-sm sm:text-base min-h-[40px] cursor-not-allowed bg-gray-100 text-gray-400 border border-gray-200`}
              title="Sắp Ra Mắt"
            >
              Tạo Logo Nghệ Thuật
            </button>
            <span className="text-[10px] text-gray-400 text-center mt-1">Sắp Ra Mắt</span>
          </div>
        </div>
      </div>

      {mode === "library" && (
        <div className="mb-4 sm:mb-6 flex flex-wrap gap-2">
          {[
            { label: "Cửa Sổ", kw: "window" },
            { label: "Trìu Tượng", kw: "abstract" },
            { label: "Cánh Cửa", kw: "door" },
            { label: "Bánh Răng", kw: "gear" },
            { label: "Ngôi Nhà", kw: "building" },
            { label: "Khóa", kw: "lock" },
            { label: "Khiên", kw: "shield" },
            { label: "Cửa Cuốn", kw: "roller" },
            { label: "Mái Nhà", kw: "roof" },
          ].map((b) => (
            <button
              key={b.kw}
              onClick={() => setSelectedKeyword(b.kw)}
              className={`px-3 py-2 rounded-lg text-sm font-medium border min-h-[40px] ${
                selectedKeyword === b.kw
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="text-gray-500 text-center py-12 text-sm sm:text-base">
          {mode === "ai" ? "Đang tạo logo bằng AI..." : "Đang tìm kiếm biểu tượng…"}
        </div>
      ) : emblems.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 mb-4 text-sm sm:text-base">Không tìm thấy biểu tượng nào.</div>
          <button
            onClick={() => setMode(mode === "library" ? "ai" : "library")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 min-h-[44px]"
          >
            Thử {mode === "library" ? "AI" : "thư viện"}
          </button>
        </div>
      ) : (
        <ConceptGrid
          emblems={emblems}
          onSelect={handleSelectEmblem}
          mainColor={mainColor}
          mode={mode}
          brandName={brandingProfile?.brand_name_full}
        />
      )}
    </div>
  )
}
