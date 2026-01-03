import './App.css'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import ProtectedRoute from './routes/ProtectedRoute'
import DashboardLayout from './layouts/DashboardLayout'
import BrandProfileReport from './pages/BrandProfileReport'
import AiLogoSloganScenario from './pages/settings/AiLogoSloganScenario'
import LogoTemplateManager from './pages/settings/LogoTemplateManager'
import GenerateImageProductManager from './pages/settings/GenerateImageProductManager'
import AiPhotoReport from './pages/AiPhotoReport'
import AiPhotoFieldMergeReport from './pages/AiPhotoFieldMergeReport'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute /> }>
        <Route element={<DashboardLayout />}>
          <Route index element={<BrandProfileReport />} />
          <Route path="ai-photo-report" element={<AiPhotoReport />} />
          <Route path="ai-photo-field-merge" element={<AiPhotoFieldMergeReport />} />
          <Route path="settings">
            <Route path="ai-logo-slogan" element={<AiLogoSloganScenario />} />
            <Route path="logo-templates" element={<LogoTemplateManager />} />
            <Route path="generate-image-products" element={<GenerateImageProductManager />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
