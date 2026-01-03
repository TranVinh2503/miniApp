"use client"

import { useEffect, useState } from "react"
import type { Background } from "../types/background"
import { getBackgrounds } from "../services/backgroundService"
import { CheckCircle2 } from "lucide-react"

interface BackgroundPickerProps {
  selectedBackground: Background | null
  onSelectBackground: (bg: Background | null) => void
  selectedColor: string
  onChangeColor: (color: string) => void
}

export default function BackgroundPicker({
  selectedBackground,
  onSelectBackground,
  selectedColor,
  onChangeColor,
}: BackgroundPickerProps) {
  const [backgrounds, setBackgrounds] = useState<Background[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const res = await getBackgrounds()
        if (res?.results && Array.isArray(res.results)) {
          setBackgrounds(res.results)
        } else {
          setError("Không tìm thấy ảnh nền")
        }
      } catch (e) {
        setError("Không thể tải ảnh nền")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Màu nền</label>
        <input
          type="color"
          value={selectedColor}
          onChange={(e) => onChangeColor(e.target.value)}
          className="w-full h-10 rounded-lg border border-gray-300"
        />
      </div>

      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">Ảnh nền (tùy chọn)</label>
        {selectedBackground && (
          <button
            onClick={() => onSelectBackground(null)}
            className="text-xs text-red-600 hover:text-red-700"
          >
            Bỏ chọn ảnh nền
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-sm text-gray-500">Đang tải ảnh nền...</div>
      ) : error ? (
        <div className="text-sm text-red-600">{error}</div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {backgrounds.map((bg) => {
            const isSelected = selectedBackground?.backgroundID === bg.backgroundID
            return (
              <button
                key={bg.backgroundID}
                onClick={() => onSelectBackground(bg)}
                className={`group relative rounded-lg border-2 overflow-hidden aspect-square transition-all ${
                  isSelected
                    ? "border-blue-600 ring-2 ring-blue-200"
                    : "border-gray-200 hover:border-blue-400"
                }`}
              >
                {isSelected && (
                  <div className="absolute top-1 right-1 z-10">
                    <CheckCircle2 className="w-5 h-5 text-blue-600 bg-white rounded-full" />
                  </div>
                )}
                <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                  <img
                    src={bg.backgroundURL}
                    alt={`Background ${bg.backgroundID}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = "none"
                      target.parentElement!.innerHTML = `
                        <div class=\"flex flex-col items-center justify-center gap-2 text-gray-400\">
                          <svg width=\"36\" height=\"36\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\">
                            <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" ry=\"2\"></rect>
                            <circle cx=\"8.5\" cy=\"8.5\" r=\"1.5\"></circle>
                            <polyline points=\"21 15 16 10 5 21\"></polyline>
                          </svg>
                          <span class=\"text-xs\">Background</span>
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
  )
}
