"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { getBranding } from "../services/brandingService"
import { getLayoutDetails } from "../services/layoutService"
import { exportJob } from "../services/jobService"
import type { BrandingProfile } from "../types/branding"
import type { SelectedLayout, LayoutDetails } from "../types/layout"
import type { Emblem } from "../types/emblem"
import { Package, Download, ArrowLeft, Edit, Info } from "lucide-react"

interface LayoutWithDetails extends SelectedLayout {
  details?: LayoutDetails
}

export default function BrandingKitPage() {
  const [branding, setBranding] = useState<BrandingProfile | null>(null)
  const [selectedLayouts, setSelectedLayouts] = useState<LayoutWithDetails[]>([])
  const [selectedEmblem, setSelectedEmblem] = useState<Emblem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)
  const navigate = useNavigate()

  const getElementByType = (elements: any[], type: string) => {
    return elements.find((el) => el.type === type)
  }

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)

        // Load session ID
        const sessionId = localStorage.getItem("sessionID")
        if (!sessionId) {
          setError("Không tìm thấy session ID")
          return
        }

        // Load branding profile
        const brandingData = await getBranding({ session_id: sessionId })
        setBranding(brandingData)

        // Load selected layouts
        const layoutsData = localStorage.getItem("selectedLayouts")
        if (!layoutsData) {
          setError("Không tìm thấy layout đã chọn")
          return
        }
        const layouts: SelectedLayout[] = JSON.parse(layoutsData)

        const layoutsWithDetails = await Promise.all(
          layouts.map(async (layout) => {
            try {
              const details = await getLayoutDetails(layout.layout.layoutID)
              return { ...layout, details }
            } catch (err) {
              console.error(`[v0] Failed to load details for layout ${layout.layout.layoutID}:`, err)
              return layout
            }
          }),
        )
        setSelectedLayouts(layoutsWithDetails)

        // Load selected emblem
        const emblemData = localStorage.getItem("selectedEmblem")
        if (emblemData) {
          setSelectedEmblem(JSON.parse(emblemData))
        }
      } catch (err) {
        console.error("[v0] Failed to load branding kit data:", err)
        setError("Không thể tải thông tin. Vui lòng thử lại sau.")
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const handleDownloadPNG = async () => {
    try {
      setExporting(true)

      const jobId = localStorage.getItem("jobID")
      if (!jobId) {
        alert("Không tìm thấy job ID. Vui lòng thử lại.")
        return
      }

      const result = await exportJob({ jobID: jobId })

      // Open PNG download link
      window.open(result.results.png, "_blank")

      alert("Đã tạo file PNG thành công!")
    } catch (err) {
      console.error("[v0] Failed to export PNG:", err)
      alert("Không thể xuất file PNG. Vui lòng thử lại sau.")
    } finally {
      setExporting(false)
    }
  }

  const handleDownloadFull = async () => {
    try {
      setExporting(true)

      const jobId = localStorage.getItem("jobID")
      if (!jobId) {
        alert("Không tìm thấy job ID. Vui lòng thử lại.")
        return
      }

      const result = await exportJob({ jobID: jobId })

      // Open all download links
      window.open(result.results.png, "_blank")
      window.open(result.results.pdf, "_blank")

      alert("Đã tạo gói đầy đủ thành công! Kiểm tra tab mới.")
    } catch (err) {
      console.error("[v0] Failed to export full package:", err)
      alert("Không thể xuất gói đầy đủ. Vui lòng thử lại sau.")
    } finally {
      setExporting(false)
    }
  }

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto py-8 px-4">
        <div className="text-center py-12">Đang tải bộ ấn phẩm...</div>
      </div>
    )
  }

  if (error || !branding) {
    return (
      <div className="w-full max-w-7xl mx-auto py-8 px-4">
        <div className="text-center py-12">
          <div className="text-red-600 text-lg mb-4">{error || "Không tìm thấy thông tin thương hiệu"}</div>
          <button
            onClick={() => navigate("/layout-category")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Quay lại chọn layout
          </button>
        </div>
      </div>
    )
  }

  // Format address from location object
  const fullAddress = branding.location
    ? `${branding.location.number} ${branding.location.street}, ${branding.location.ward}, ${branding.location.city}`
    : ""

  return (
    <div className="w-full max-w-7xl mx-auto py-8 px-4">
      <div className="mb-6 flex items-center justify-between">
        <button onClick={() => navigate("/layout-list")} className="text-blue-600 hover:text-blue-700 font-medium">
          <ArrowLeft className="inline w-4 h-4 mr-1" />
          Quay lại chọn layout
        </button>
        <div className="flex gap-3">
          <button
            onClick={() => navigate("/layout-editor")}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center gap-2"
          >
            <Edit className="w-4 h-4" />
            Chỉnh sửa layout
          </button>
          <div className="relative group">
            <button
              onClick={handleDownloadPNG}
              disabled={exporting}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              {exporting ? "Đang xuất..." : "Tải ảnh PNG"}
            </button>
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 hidden group-hover:block w-48 p-2 bg-gray-900 text-white text-xs rounded shadow-lg z-10">
              Tải toàn bộ job dạng file PNG
            </div>
          </div>
          <div className="relative group">
            <button
              onClick={handleDownloadFull}
              disabled={exporting}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Package className="w-4 h-4" />
              {exporting ? "Đang xuất..." : "Tải gói đầy đủ"}
            </button>
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 hidden group-hover:block w-56 p-2 bg-gray-900 text-white text-xs rounded shadow-lg z-10">
              Tải cả PNG và PDF CMYK (mở trong 2 tab riêng)
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start gap-2">
          <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-blue-800">
            <p className="font-semibold mb-2">Tùy chọn xuất file:</p>
            <ul className="space-y-1">
              <li>
                <strong>Tải ảnh PNG:</strong> Tải toàn bộ job dạng file PNG
              </li>
              <li>
                <strong>Tải gói đầy đủ:</strong> Tải cả PNG và PDF CMYK (mở trong 2 tab riêng)
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Package size={28} className="text-blue-600" />
          <h1 className="text-2xl font-semibold text-gray-900">Bộ Ấn Phẩm Thương Hiệu</h1>
        </div>
        <p className="text-gray-600 mb-6">
          Xem trước các layout đã chọn với thông tin thương hiệu của bạn được áp dụng
        </p>

        <div className="bg-blue-50 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Thông tin thương hiệu</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-600">Tên thương hiệu:</span>
              <p className="font-medium text-gray-900">{branding.brand_name_full}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Slogan:</span>
              <p className="font-medium text-gray-900">{branding.slogan || "Chưa có slogan"}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Màu chính:</span>
              <p className="font-medium text-gray-900">{branding.main_color.join(", ")}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Layout Previews with Brand Info Applied */}
      <div className="space-y-8">
        {selectedLayouts.map((selectedLayout) => (
          <div key={selectedLayout.layout.layoutID} className="bg-white rounded-2xl shadow-lg p-8">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">
                  Layout #{selectedLayout.layout.layoutID} - {selectedLayout.categoryName}
                </h3>
                {selectedLayout.details && (
                  <div className="mt-2 text-sm text-gray-600">
                    <p className="font-medium">Các thành phần trong layout:</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {selectedLayout.details.editable_elements.map((element) => (
                        <span key={element.id} className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                          {element.label || element.type}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="border-2 border-gray-200 rounded-xl overflow-hidden bg-gray-50">
              <div className="aspect-video relative">
                {/* Background layout image */}
                <img
                  src={selectedLayout.details?.svg_url || selectedLayout.layout.layoutURL || "/placeholder.svg"}
                  alt={`Layout ${selectedLayout.layout.layoutID}`}
                  className="absolute inset-0 w-full h-full object-cover"
                />

                {selectedLayout.details && (
                  <div className="absolute inset-0">
                    {(() => {
                      const logoElement = getElementByType(selectedLayout.details.editable_elements, "logo")
                      return (
                        logoElement &&
                        selectedEmblem && (
                          <div
                            className="absolute"
                            style={{
                              left: `${logoElement.x || 0}px`,
                              top: `${logoElement.y || 0}px`,
                            }}
                          >
                            <img
                              src={selectedEmblem.url || "/placeholder.svg"}
                              alt="Logo"
                              className="w-16 h-16 object-contain"
                              style={{
                                filter: `drop-shadow(0 0 4px ${branding.main_color[0] || "#3b82f6"})`,
                              }}
                            />
                          </div>
                        )
                      )
                    })()}

                    {(() => {
                      const brandingElement = getElementByType(selectedLayout.details.editable_elements, "branding")
                      return (
                        brandingElement && (
                          <div
                            className="absolute text-xl font-bold text-gray-900"
                            style={{
                              left: `${brandingElement.x || 0}px`,
                              top: `${brandingElement.y || 0}px`,
                            }}
                          >
                            {branding.brand_name_full}
                          </div>
                        )
                      )
                    })()}

                    {(() => {
                      const sloganElement = getElementByType(selectedLayout.details.editable_elements, "slogan")
                      return (
                        sloganElement &&
                        branding.slogan && (
                          <div
                            className="absolute text-sm italic text-gray-700"
                            style={{
                              left: `${sloganElement.x || 0}px`,
                              top: `${sloganElement.y || 0}px`,
                            }}
                          >
                            {branding.slogan}
                          </div>
                        )
                      )
                    })()}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
