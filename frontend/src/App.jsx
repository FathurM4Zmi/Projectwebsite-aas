import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext'

// Layouts
import PublicLayout from './components/layout/PublicLayout'
import AppLayout from './components/layout/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'

// Pages
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import PublicLaporanPage from './pages/PublicLaporanPage'

// User pages
import DashboardPage from './pages/user/DashboardPage'
import LaporanListPage from './pages/user/LaporanListPage'
import LaporanPublikPage from './pages/user/LaporanPublikPage'
import BuatLaporanPage from './pages/user/BuatLaporanPage'
import DetailLaporanPage from './pages/user/DetailLaporanPage'

// Admin pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminLaporanPage from './pages/admin/AdminLaporanPage'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import AdminChatPage from './pages/admin/AdminChatPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { fontSize: 13, fontWeight: 600, borderRadius: 10 },
          }}
        />

        <Routes>
          {/* ── Public routes ── */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/laporan/publik" element={<PublicLaporanPage />} />
          </Route>

          {/* ── User routes (semua role) ── */}
          <Route element={<ProtectedRoute roles={['user', 'admin', 'super_admin']} />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/laporan" element={<LaporanListPage />} />
              <Route path="/laporan/semua" element={<LaporanPublikPage />} />
              <Route path="/laporan/buat" element={<BuatLaporanPage />} />
              <Route path="/laporan/:id" element={<DetailLaporanPage />} />
            </Route>
          </Route>

          {/* ── Admin routes (admin + super_admin) ── */}
          <Route element={<ProtectedRoute roles={['admin', 'super_admin']} />}>
            <Route element={<AppLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
              <Route path="/admin/laporan" element={<AdminLaporanPage />} />
              <Route path="/admin/chat" element={<AdminChatPage />} />
            </Route>
          </Route>

          {/* ── Super Admin routes ── */}
          <Route element={<ProtectedRoute roles={['super_admin']} />}>
            <Route element={<AppLayout />}>
              <Route path="/admin/users" element={<AdminUsersPage />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
