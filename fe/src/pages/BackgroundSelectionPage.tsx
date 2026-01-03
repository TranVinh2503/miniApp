"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { getBackgrounds } from "../services/backgroundService"
import type { Background } from "../types/background"
import { ImageIcon, CheckCircle2 } from "lucide-react"

export default function BackgroundSelectionPage() {
  const [backgrounds, setBackgrounds] = useState<Background[]>([])
  const [selectedBackground, setSelectedBackground] = useState<Background | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const loadBackgrounds = async () => {
      try {
        setLoading(true)
        console.log("[v0] Loading backgrounds...")

        const response = await getBackgrounds()
        console.log("[v0] Received backgrounds response:", response)

        if (response.results && Array.isArray(response.results)) {
          console.log("[v0] Found backgrounds:", response.results.length)
          setBackgrounds(response.results)
        } else {
          console.warn("[v0] Response does not have results array:", response)
          setError("Không tìm thấy ảnh nền nào")
        }
      } catch (err) {
        console.error("[v0] Failed to load backgrounds:", err)
        setError("Không thể tải danh sách ảnh nền. Vui lòng thử lại sau.")
      } finally {
        setLoading(false)
      }
    }

    loadBackgrounds()
  }, [])

  const handleSelectBackground = (background: Background) => {
    setSelectedBackground(background)
  }

  const handleContinue = () => {
    if (!selectedBackground) {
      alert("Vui lòng chọn một ảnh nền")
      return
    }

    // Save selected background to localStorage
    localStorage.setItem("selectedBackground", JSON.stringify(selectedBackground))
    console.log("[v0] Saved selected background:", selectedBackground)

    // Navigate to layout editor page
    navigate("/layout-editor")
  }

  const handleSkip = () => {
    // Remove any previously selected background
    localStorage.removeItem("selectedBackground")
    console.log("[v0] Skipped background selection")

    // Navigate to layout editor page
    navigate("/layout-editor")
  }

  if (loading) {
    return (
      <div className="w-full max-w-6xl mx-auto py-4 sm:py-8 px-4 sm:px-6 lg:px-8">
        <div className="text-center py-12">Đang tải danh sách ảnh nền...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="w-full max-w-6xl mx-auto py-4 sm:py-8 px-4 sm:px-6 lg:px-8">
        <div className="text-center py-12">
          <div className="text-red-600 text-base sm:text-lg mb-4">{error}</div>
          <button
            onClick={() => navigate("/layout-list")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 min-h-[44px]"
          >
            Quay lại chọn layout
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-6xl mx-auto py-4 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <button
          onClick={() => navigate("/layout-list")}
          className="text-blue-600 hover:text-blue-700 font-medium min-h-[44px]"
        >
          ← Quay lại chọn layout
        </button>
        <div className="flex gap-2 sm:gap-3 w-full sm:w-auto">
          <button
            onClick={handleSkip}
            className="flex-1 sm:flex-none px-4 sm:px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium min-h-[44px]"
          >
            Bỏ qua
          </button>
          {selectedBackground && (
            <button
              onClick={handleContinue}
              className="flex-1 sm:flex-none px-4 sm:px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium min-h-[44px]"
            >
              Tiếp tục
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8">
        <div className="flex items-center gap-2 sm:gap-3 mb-2">
          <ImageIcon size={24} className="text-blue-600 sm:w-7 sm:h-7" />
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Chọn ảnh nền</h1>
        </div>
        <p className="text-sm sm:text-base text-gray-600 mb-6 sm:mb-8">
          Chọn một ảnh nền phù hợp cho các layout của bạn (hoặc bỏ qua bước này)
        </p>

        {backgrounds.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 mb-4 text-sm sm:text-base">Không có ảnh nền nào.</div>
            <button
              onClick={handleSkip}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 min-h-[44px]"
            >
              Tiếp tục không có ảnh nền
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {backgrounds.map((background) => {
              const isSelected = selectedBackground?.backgroundID === background.backgroundID
              return (
                <button
                  key={background.backgroundID}
                  onClick={() => handleSelectBackground(background)}
                  className={`group relative rounded-xl border-2 transition-all overflow-hidden aspect-square ${
                    isSelected
                      ? "border-blue-600 shadow-lg ring-2 ring-blue-200"
                      : "border-gray-200 hover:border-blue-400 hover:shadow-md"
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-1 right-1 sm:top-2 sm:right-2 z-10">
                      <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 bg-white rounded-full" />
                    </div>
                  )}

                  <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                    <img
                      src={background.backgroundURL || "/placeholder.svg"}
                      alt={`Background ${background.backgroundID}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.style.display = "none"
                        target.parentElement!.innerHTML = `
                        <div class="flex flex-col items-center justify-center gap-2 text-gray-400">
                          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                            <circle cx="8.5" cy="8.5" r="1.5"></circle>
                            <polyline points="21 15 16 10 5 21"></polyline>
                          </svg>
                          <span class="text-sm">Background</span>
                        </div>
                      `
                      }}
                    />
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
