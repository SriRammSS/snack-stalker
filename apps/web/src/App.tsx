import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { UniversityProvider } from '@/context/UniversityContext'
import { ThemeProvider } from '@/context/ThemeContext'
import Layout from '@/components/Layout'
import ProtectedRoute from '@/components/ProtectedRoute'
import Login from '@/routes/Login'
import StudentDashboard from '@/routes/StudentDashboard'
import AdminDashboard from '@/routes/AdminDashboard'
import MapView from '@/routes/MapView'
import SustainabilityDashboard from '@/routes/SustainabilityDashboard'

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <UniversityProvider>
          <Routes>
            <Route element={<Layout />}>
              {/* Public route */}
              <Route path="/login" element={<Login />} />

              {/* Protected student route */}
              <Route
                path="/student"
                element={
                  <ProtectedRoute>
                    <StudentDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Sustainability dashboard — students */}
              <Route
                path="/sustainability"
                element={
                  <ProtectedRoute>
                    <SustainabilityDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Campus map — any authenticated user */}
              <Route
                path="/map"
                element={
                  <ProtectedRoute>
                    <MapView />
                  </ProtectedRoute>
                }
              />

              {/* Protected admin route */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all — redirect to login */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Route>
          </Routes>
        </UniversityProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
