"use client"

import { useEffect, useState } from "react"
import { Routes, Route, useSearchParams, useLocation } from "react-router-dom"
import { ChatContainer } from "./components/ChatContainer"
import ConceptsPage from "./pages/ConceptsPage.tsx"
import ColorVariantPage from "./pages/ColorVariantPage.tsx"
import LayoutCategoryPage from "./pages/LayoutCategoryPage.tsx"
import LayoutListPage from "./pages/LayoutListPage.tsx"
import BrandingKitPage from "./pages/BrandingKitPage.tsx"
import LogoPreviewPage from "./pages/LogoPreviewPage.tsx"
import BackgroundSelectionPage from "./pages/BackgroundSelectionPage.tsx"
import LayoutEditorPage from "./pages/LayoutEditorPage.tsx"
import { ErrorBoundary } from "./components/ErrorBoundary"
import AiPhotoEditorPage from "./pages/AiPhotoEditorPage"
import AiPhotoUploadPage from "./pages/AiPhotoUploadPage"

function App() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const tokenFromUrl = searchParams.get("user")

  const [userID, setUserID] = useState<string | null>(null)
  const isPhotoEditor = location.pathname.startsWith("/aiPhotoEditor")

  useEffect(() => {
    if (tokenFromUrl) {
      setUserID(tokenFromUrl)
      localStorage.setItem("chatUserID", tokenFromUrl)
    } else {
      setUserID(null)
    }
  }, [tokenFromUrl])

  if (!userID && !isPhotoEditor && location.pathname === "/") {
    return (
      <ErrorBoundary>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="text-red-600 text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Thiếu tham số bắt buộc</h2>
            <p className="text-gray-600 mb-4">
              Vui lòng truy cập kèm tham số user, ví dụ: <code>?user=abc123</code>
            </p>
          </div>
        </div>
      </ErrorBoundary>
    )
  }

  return (
    <ErrorBoundary>
      {isPhotoEditor ? (
        <div className="min-h-screen">
          <Routes>
            <Route path="/aiPhotoEditor" element={<AiPhotoEditorPage />} />
            <Route path="/aiPhotoEditor/upload" element={<AiPhotoUploadPage />} />
          </Routes>
        </div>
      ) : (
        <div className="h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50">
          <div className="h-full flex flex-col">
            <main className="flex-1 overflow-y-auto">
              <div className="h-full max-w-4xl mx-auto bg-white rounded-2xl shadow-lg border border-gray-200">
                <Routes>
                  <Route path="/" element={<ChatContainer userID={userID!} />} />
                  <Route path="/concepts" element={<ConceptsPage />} />
                  <Route path="/color-variant" element={<ColorVariantPage />} />
                  <Route path="/layout-category" element={<LayoutCategoryPage />} />
                  <Route path="/layout-list" element={<LayoutListPage />} />
                  <Route path="/background-selection" element={<BackgroundSelectionPage />} />
                  <Route path="/layout-editor" element={<LayoutEditorPage />} />
                  <Route path="/branding-kit" element={<BrandingKitPage />} />
                  <Route path="/logo-preview" element={<LogoPreviewPage />} />
                </Routes>
              </div>
            </main>
          </div>
        </div>
      )}
    </ErrorBoundary>
  )
}

export default App

