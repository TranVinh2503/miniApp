"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { getEmblemVariants } from "../services/variantService"
import { updateJob } from "../services/jobService"
import type { Emblem, EmblemVariant } from "../types/emblem"
import { Check } from "lucide-react"

export default function ColorVariantPage() {
  const [variants, setVariants] = useState<EmblemVariant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedVariant, setSelectedVariant] = useState<EmblemVariant | null>(null)
  const [originalEmblem, setOriginalEmblem] = useState<Emblem | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const loadVariants = async () => {
      const selectedEmblem = localStorage.getItem("selectedEmblem")
      if (!selectedEmblem) {
        navigate("/concepts")
        return
      }

      const emblem: Emblem = JSON.parse(selectedEmblem)
      setOriginalEmblem(emblem)

      try {
        setLoading(true)
        const response = await getEmblemVariants(emblem.uid)

        if (response.results && Array.isArray(response.results)) {
          setVariants(response.results)
        } else {
          setError("Không tìm thấy biến thể màu nào")
        }
      } catch (err) {
        console.error("[v0] Failed to load variants:", err)
        setError("Không thể tải các biến thể màu. Vui lòng thử lại sau.")
      } finally {
        setLoading(false)
      }
    }

    loadVariants()
  }, [navigate])

  const handleConfirmSelection = async () => {
    if (selectedVariant && originalEmblem) {
      const updatedEmblem: Emblem = {
        ...originalEmblem,
        uid: selectedVariant.variantID,
        url: selectedVariant.url,
      }
      localStorage.setItem("selectedEmblem", JSON.stringify(updatedEmblem))

      try {
        const sessionID = localStorage.getItem("sessionID")
        const jobID = localStorage.getItem("jobID")

        if (sessionID && jobID) {
          await updateJob({
            sessionID,
            jobID,
            components: {
              emblem: {
                id: originalEmblem.uid,
                variant: selectedVariant.name,
                variantURL: selectedVariant.url,
              }
            },
            status: "working",
          })
          console.log("[v0] Job updated with emblem selection (emblem only)")
        }
      } catch (err) {
        console.error("[v0] Failed to update job with emblem:", err)
        // Continue anyway - don't block user flow
      }

      navigate("/layout-category")
    }
  }

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto py-4 sm:py-8 px-4 sm:px-6">
        <div className="text-center py-12">Đang tải các biến thể màu...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="w-full max-w-4xl mx-auto py-4 sm:py-8 px-4 sm:px-6">
        <div className="text-center py-12">
          <div className="text-red-600 text-base sm:text-lg mb-4">{error}</div>
          <button
            onClick={() => navigate("/concepts")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 min-h-[44px]"
          >
            Quay lại chọn logo
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-6xl mx-auto py-4 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-4 sm:mb-6">
        <button
          onClick={() => navigate("/concepts")}
          className="text-blue-600 hover:text-blue-700 font-medium min-h-[44px]"
        >
          ← Quay lại chọn logo khác
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8">
        <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-2">Chọn màu sắc cho logo</h1>
        <p className="text-sm sm:text-base text-gray-600 mb-6 sm:mb-8">Chọn một trong các biến thể màu dưới đây</p>

        {variants.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 mb-4 text-sm sm:text-base">Không có biến thể màu nào cho logo này.</div>
            <button
              onClick={() => navigate("/layout-category")}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 min-h-[44px]"
            >
              Tiếp tục với logo gốc
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
              {variants.map((variant) => (
                <button
                  key={variant.variantID}
                  onClick={() => setSelectedVariant(variant)}
                  className={`relative p-3 sm:p-6 rounded-xl border-2 transition-all hover:shadow-lg ${
                    selectedVariant && selectedVariant.variantID && variant.variantID && selectedVariant.variantID === variant.variantID
                      ? "border-blue-600 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  {selectedVariant && selectedVariant.variantID && variant.variantID && selectedVariant.variantID === variant.variantID && (
                    <div className="absolute top-1 right-1 sm:top-2 sm:right-2 w-5 h-5 sm:w-6 sm:h-6 bg-blue-600 rounded-full flex items-center justify-center">
                      <Check size={14} className="text-white sm:w-4 sm:h-4" />
                    </div>
                  )}
                  <div className="aspect-square bg-gray-50 rounded-lg mb-2 sm:mb-3 flex items-center justify-center p-2 sm:p-4">
                    <img
                      src={variant.url || "/placeholder.svg"}
                      alt={variant.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-gray-900 capitalize text-center truncate">
                    {variant.name}
                  </p>
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <button
                onClick={() => navigate("/concepts")}
                className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium min-h-[44px]"
              >
                Chọn logo khác
              </button>
              <button
                onClick={handleConfirmSelection}
                disabled={!selectedVariant}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
              >
                Xác nhận màu đã chọn
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
