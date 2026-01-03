"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { getLayoutList } from "../services/layoutService"
import type { Layout } from "../types/layout"
import { ImageIcon, CheckCircle2, Circle } from "lucide-react"

export default function LayoutListPage() {
  const [layouts, setLayouts] = useState<Layout[]>([])
  const [categoryInfo, setCategoryInfo] = useState<{ categoryID: string; categoryName: string } | null>(null)
  const [selectedLayoutId, setSelectedLayoutId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const loadLayouts = async () => {
      try {
        setLoading(true)

        const categoryData = localStorage.getItem("selectedLayoutCategory")
        if (!categoryData) {
          setError("Không tìm thấy danh mục đã chọn")
          return
        }

        const category = JSON.parse(categoryData)
        console.log("[v0] Loading layouts for category:", category)

        const response = await getLayoutList(category.categoryID)
        console.log("[v0] Received layout list response:", response)

        setCategoryInfo({
          categoryID: response.categoryID,
          categoryName: response.categoryName,
        })

        if (response.results && Array.isArray(response.results)) {
          console.log("[v0] Found layouts:", response.results.length)
          setLayouts(response.results)
        } else {
          console.warn("[v0] Response does not have results array:", response)
          setError("Không tìm thấy layout nào trong danh mục này")
        }
      } catch (err) {
        console.error("[v0] Failed to load layouts:", err)
        setError("Không thể tải danh sách layout. Vui lòng thử lại sau.")
      } finally {
        setLoading(false)
      }
    }

    loadLayouts()
  }, [])

  const toggleLayoutSelection = (layoutID: string) => {
    setSelectedLayoutId((prev) => (prev === layoutID ? null : layoutID))
  }

  const handleContinue = () => {
    if (!selectedLayoutId) {
      alert("Vui lòng chọn 1 layout")
      return
    }

    const found = layouts.find((l) => l.layoutID === selectedLayoutId)
    if (!found) {
      alert("Layout không hợp lệ, vui lòng chọn lại")
      return
    }

    const selectedLayoutsData = [
      {
        layout: found,
        categoryName: categoryInfo?.categoryName || "",
      },
    ]

    localStorage.setItem("selectedLayouts", JSON.stringify(selectedLayoutsData))
    console.log("[v0] Saved selected layout:", selectedLayoutsData)

    navigate("/layout-editor")
  }

  if (loading) {
    return (
      <div className="w-full max-w-6xl mx-auto py-4 sm:py-8 px-4 sm:px-6 lg:px-8">
        <div className="text-center py-12">Đang tải danh sách layout...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="w-full max-w-6xl mx-auto py-4 sm:py-8 px-4 sm:px-6 lg:px-8">
        <div className="text-center py-12">
          <div className="text-red-600 text-base sm:text-lg mb-4">{error}</div>
          <button
            onClick={() => navigate("/layout-category")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 min-h-[44px]"
          >
            Quay lại chọn danh mục
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-6xl mx-auto py-4 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <button
          onClick={() => navigate("/layout-category")}
          className="text-blue-600 hover:text-blue-700 font-medium min-h-[44px]"
        >
          ← Quay lại chọn danh mục
        </button>
        {selectedLayoutId && (
          <button
            onClick={handleContinue}
            className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium min-h-[44px]"
          >
            Tiếp tục
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8">
        <div className="flex items-center gap-2 sm:gap-3 mb-2">
          <ImageIcon size={24} className="text-blue-600 sm:w-7 sm:h-7" />
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 truncate">
            Chọn Layout - {categoryInfo?.categoryName || ""}
          </h1>
        </div>
        <p className="text-sm sm:text-base text-gray-600 mb-6 sm:mb-8">
          Chọn một layout phù hợp với thương hiệu của bạn
        </p>

        {layouts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 mb-4 text-sm sm:text-base">Không có layout nào trong danh mục này.</div>
            <button
              onClick={() => navigate("/layout-category")}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 min-h-[44px]"
            >
              Chọn danh mục khác
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {layouts.map((layout) => {
              const isSelected = selectedLayoutId === layout.layoutID
              return (
                <button
                  key={layout.layoutID}
                  onClick={() => toggleLayoutSelection(layout.layoutID)}
                  className={`group relative rounded-xl border-2 transition-all overflow-hidden ${
                    isSelected
                      ? "border-blue-600 shadow-lg ring-2 ring-blue-200"
                      : "border-gray-200 hover:border-blue-400 hover:shadow-md"
                  }`}
                >
                  <div className="absolute top-2 sm:top-3 right-2 sm:right-3 z-10">
                    {isSelected ? (
                      <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 bg-white rounded-full" />
                    ) : (
                      <Circle className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400 bg-white rounded-full" />
                    )}
                  </div>

                  <div className="aspect-video bg-gray-100 flex items-center justify-center">
                    <img
                      src={layout.layoutURL || "/placeholder.svg"}
                      alt={`Layout ${layout.layoutID}`}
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
                          <span class="text-sm">Layout Preview</span>
                        </div>
                      `
                      }}
                    />
                  </div>
                  <div className="p-3 sm:p-4 bg-white">
                    <p
                      className={`text-sm font-medium transition-colors ${
                        isSelected ? "text-blue-600" : "text-gray-900 group-hover:text-blue-600"
                      }`}
                    >
                      Layout #{layout.layoutID}
                    </p>
                    {layout.fields && layout.fields.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {layout.fields.map((field) => (
                          <span key={field} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                            {field}
                          </span>
                        ))}
                      </div>
                    )}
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
