"use client"

import type { Emblem } from "../types/emblem"

export default function ConceptGrid({
  emblems,
  onSelect,
  mainColor = "#3B82F6",
  mode = "library",
  brandName,
}: {
  emblems: Emblem[]
  onSelect?: (e: Emblem) => void
  mainColor?: string
  mode?: "library" | "ai"
  brandName?: string
}) {
  const GENERIC_PLACEHOLDER =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
        <rect width="128" height="128" rx="12" ry="12" fill="#f3f4f6"/>
        <g fill="#9ca3af">
          <circle cx="64" cy="52" r="20"/>
          <rect x="28" y="80" width="72" height="24" rx="6"/>
        </g>
      </svg>`
    )
  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-2 gap-3 sm:gap-4">
      {emblems.map((emblem) => (
        <label
          key={emblem.uid}
          className="relative block border border-gray-200 rounded-xl p-2 bg-white shadow-sm hover:shadow-md transition-all cursor-pointer"
          title={emblem.category}
        >
          <div
            className="aspect-square border border-gray-200 rounded-lg flex items-center justify-center overflow-hidden"
            style={{ backgroundColor: `${mainColor}10` }}
            onClick={() => onSelect?.(emblem)}
          >
            <img
              src={emblem.url || GENERIC_PLACEHOLDER}
              alt={emblem.type}
              className="w-3/4 h-3/4 object-contain"
              style={{ filter: `drop-shadow(0 0 8px ${mainColor}40)` }}
              loading="lazy"
              onError={(e) => {
                const img = e.currentTarget
                if (img.src !== GENERIC_PLACEHOLDER) {
                  img.onerror = null
                  img.src = GENERIC_PLACEHOLDER
                }
              }}
            />
          </div>
          <input
            type="checkbox"
            className="absolute top-2 right-2 h-4 w-4 accent-blue-600 cursor-pointer"
            onChange={() => onSelect?.(emblem)}
          />
        </label>
      ))}
    </div>
  )
}
