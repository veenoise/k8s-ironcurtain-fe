import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import CRTOverlay from './components/CRTOverlay'
import Scanlines from './components/Scanlines'
import Header from './components/Header'
import Footer from './components/Footer'
import Login from './pages/Login'
import Challenges from './pages/Challenges'
import Scoreboard from './pages/Scoreboard'
import AdminPanel from './pages/AdminPanel'

function ProtectedAdminRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/challenges" replace />
  return <>{children}</>
}

function AppLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary-fixed selection:text-background">
      <CRTOverlay className="opacity-20 z-0" />
      <Scanlines />
      <Header />
      <div className="flex-1 flex flex-col relative z-10">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/challenges" element={<Challenges />} />
          <Route path="/scoreboard" element={<Scoreboard />} />
          <Route path="/admin" element={<ProtectedAdminRoute><AdminPanel /></ProtectedAdminRoute>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppLayout />
    </AuthProvider>
  )
}
