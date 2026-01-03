"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { getBranding } from "../services/brandingService"
import type { BrandingProfile } from "../types/branding"
import type { Emblem } from "../types/emblem"
import { extractMainColor } from "../utils/colorAdjustment"

export default function LogoPreviewPage() {
  const [emblem, setEmblem] = useState<Emblem | null>(null)
  const [branding, setBranding] = useState<BrandingProfile | null>(null)
  const [mainColor, setMainColor] = useState<string>("#3B82F6")
  const navigate = useNavigate()

  useEffect(() => {
    const selectedEmblem = localStorage.getItem("selectedEmblem")
    if (selectedEmblem) {
      setEmblem(JSON.parse(selectedEmblem))
    } else {
      navigate("/concepts")
    }

    const session_id = localStorage.getItem("sessionID") || localStorage.getItem("chatUserID") || ""
    if (session_id) {
      getBranding({ session_id })
        .then((profile) => {
          setBranding(profile)
          const color = extractMainColor(profile.main_color || [])
          setMainColor(color)
        })
        .catch((error) => {
          console.error("[v0] Failed to load branding:", error)
        })
    }
  }, [navigate])

  if (!emblem || !branding) {
    return (
      <div className="w-full max-w-4xl mx-auto py-8 px-4">
        <div className="text-center py-12">Đang tải...</div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-4xl mx-auto py-8 px-4">
      <div className="mb-6">
        <button onClick={() => navigate("/concepts")} className="text-blue-600 hover:text-blue-700 font-medium">
          ← Quay lại chọn logo khác
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6 text-center">Logo hoàn chỉnh của bạn</h1>

        <div className="flex flex-col items-center justify-center py-12 bg-gray-50 rounded-xl mb-8">
          <div
            className="w-48 h-48 flex items-center justify-center rounded-2xl mb-6"
            style={{ backgroundColor: `${mainColor}15` }}
          >
            <img
              src={emblem.url || "/placeholder.svg"}
              alt={branding.brand_name_full}
              className="w-32 h-32 object-contain"
              style={{ filter: `drop-shadow(0 0 12px ${mainColor}60)` }}
            />
          </div>

          <h2 className="text-3xl font-bold mb-2" style={{ color: mainColor }}>
            {branding.brand_name_full}
          </h2>

          <p className="text-lg text-gray-600 italic">{branding.slogan || emblem.slogan}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">Thông tin thương hiệu</h3>
            <p className="text-sm text-gray-700">Tên: {branding.brand_name_full}</p>
            <p className="text-sm text-gray-700">Slogan: {branding.slogan}</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">Biểu tượng</h3>
            <p className="text-sm text-gray-700">Loại: {emblem.type}</p>
            <p className="text-sm text-gray-700">Danh mục: {emblem.category}</p>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => navigate("/concepts")}
            className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
          >
            Chọn logo khác
          </button>
          <button
            className="flex-1 px-6 py-3 text-white rounded-lg font-medium"
            style={{ backgroundColor: mainColor }}
            onClick={() => alert("Tính năng tải xuống sẽ được bổ sung sau!")}
          >
            Tải xuống logo
          </button>
        </div>
      </div>
    </div>
  )
}
