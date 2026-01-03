"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { getLayoutCategories } from "../services/layoutService"
import type { LayoutCategory } from "../types/layout"
import { LayoutGrid, AlertCircle, ChevronRight } from "lucide-react"

const REQUIRED_CATEGORIES = ["Nhận diện Online", "Biển hiệu & Bảng hiệu", "Ấn phẩm văn phòng", "Logo chuyên nghiệp"]

export default function LayoutCategoryPage() {
  const [categories, setCategories] = useState<LayoutCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoading(true)
        console.log("[v0] Starting to load layout categories...")
        const response = await getLayoutCategories()
        console.log("[v0] Received response:", response)

        if (response.results && Array.isArray(response.results)) {
          console.log("[v0] Found categories:", response.results.length)
          setCategories(response.results)

          const categoryNames = response.results.map((cat) => cat.categoryName)
          const missingCategories = REQUIRED_CATEGORIES.filter(
            (required) => !categoryNames.some((name) => name.includes(required)),
          )

          if (missingCategories.length > 0) {
            console.warn("[v0] Missing required categories:", missingCategories)
          }
        } else {
          console.warn("[v0] Response does not have results array:", response)
          setError("Không tìm thấy danh mục layout nào")
        }
      } catch (err) {
        console.error("[v0] Failed to load layout categories:", err)
        setError("Không thể tải danh mục layout. Vui lòng thử lại sau.")
      } finally {
        setLoading(false)
      }
    }

    loadCategories()
  }, [])

  const handleSelectCategory = (category: LayoutCategory) => {
    localStorage.setItem("selectedLayoutCategory", JSON.stringify(category))
    navigate("/layout-list")
  }

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto py-4 sm:py-8 px-4 sm:px-6">
        <div className="text-center py-12">Đang tải danh mục layout...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="w-full max-w-4xl mx-auto py-4 sm:py-8 px-4 sm:px-6">
        <div className="text-center py-12">
          <div className="text-red-600 text-base sm:text-lg mb-4">{error}</div>
          <button
            onClick={() => navigate("/color-variant")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 min-h-[44px]"
          >
            Quay lại chọn màu
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-6xl mx-auto py-4 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-4 sm:mb-6 flex items-center justify-between">
        <button
          onClick={() => navigate("/color-variant")}
          className="text-blue-600 hover:text-blue-700 font-medium min-h-[44px]"
        >
          ← Quay lại chọn màu
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center">
            <LayoutGrid size={22} className="text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Chọn danh mục Layout</h1>
            <p className="text-xs sm:text-sm text-gray-600">Chọn một danh mục phù hợp để tiếp tục</p>
          </div>
        </div>
        <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent my-4" />

        {!loading && categories.length > 0 && categories.length !== REQUIRED_CATEGORIES.length && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
              <p className="text-xs sm:text-sm text-yellow-800">
                Lưu ý: Hệ thống yêu cầu 4 nhóm layout chính. Hiện tại có {categories.length} nhóm.
              </p>
            </div>
          </div>
        )}

        {categories.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 mb-4 text-sm sm:text-base">Không có danh mục layout nào.</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {categories.map((category) => (
              <button
                key={category.categoryID}
                onClick={() => handleSelectCategory(category)}
                className="group relative p-4 sm:p-6 rounded-2xl border border-gray-200 bg-gradient-to-br from-white to-gray-50 hover:border-blue-300 hover:shadow-md hover:shadow-blue-50 transition-all text-left"
              >
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-blue-50 flex items-center justify-center group-hover:bg-blue-600 transition-colors flex-shrink-0">
                    <LayoutGrid size={22} className="text-blue-600 group-hover:text-white transition-colors" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900 group-hover:text-blue-700 transition-colors truncate">
                        {category.categoryName}
                      </h3>
                      <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-opacity opacity-0 group-hover:opacity-100" />
                    </div>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1 truncate">Mã: {category.categoryID}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
