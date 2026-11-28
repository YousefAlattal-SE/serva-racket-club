import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './auth'
import { AuthProvider } from './AuthContext'
import Layout from './Layout'
import Home from './pages/Home'
import Book from './pages/Book'
import Login from './pages/Login'
import MyBookings from './pages/MyBookings'
import Register from './pages/Register'
import ClubPage from './pages/ClubPage'
import MatchmakingPage from './pages/Matchmaking'
import MyMatchmaking from './pages/MyMatchmaking'
import AdminLogin from './pages/AdminLogin'
import AdminLayout from './admin/AdminLayout'
import { AdminBookingsPage, AdminCourtsPage, AdminCustomersPage, AdminContactMessagesPage, AdminOverviewPage, AdminPricingPage } from './admin/AdminPages'
import { AdminMatchmakingPage } from './admin/AdminMatchmakingPage'
import Toaster from './ui/Toaster'

function Protected({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="page route-loading" role="status"><span className="spinner" /><span className="sr-only">Loading</span></div>
  // Remember where the visitor was going (with ?sport=&date=) so login can send them back.
  return user ? children : <Navigate to="/login" replace state={{ from: location }} />
}

function AdminProtected() {
  const { user, loading } = useAuth()
  if (loading) return <div className="admin-state-panel"><span className="admin-spinner" /><strong>Checking administrator access…</strong></div>
  if (!user) return <Navigate to="/admin/login" replace />
  if (String(user.role).toLowerCase() !== 'admin') return <Navigate to="/admin/login?unauthorized=1" replace />
  return <AdminLayout />
}

export default function App() {
  return (
      <BrowserRouter>
        <AuthProvider>
          <Toaster />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/courts" element={<ClubPage />} />
            <Route path="/pricing" element={<ClubPage />} />
            <Route path="/membership" element={<ClubPage />} />
            <Route path="/gallery" element={<ClubPage />} />
            <Route path="/contact" element={<ClubPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            {/* Public page hosted by the Outlet-based layout (do not pass it as ignored children). */}
            <Route element={<Layout />}>
              <Route path="/matchmaking" element={<MatchmakingPage />} />
            </Route>

            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminProtected />}>
              <Route index element={<AdminOverviewPage />} />
              <Route path="bookings" element={<AdminBookingsPage />} />
              <Route path="courts" element={<AdminCourtsPage />} />
              <Route path="matchmaking" element={<AdminMatchmakingPage />} />
              <Route path="messages" element={<AdminContactMessagesPage />} />
              <Route path="pricing" element={<AdminPricingPage />} />
              <Route path="customers" element={<AdminCustomersPage />} />
            </Route>

            <Route element={<Protected><Layout /></Protected>}>
              <Route path="/book" element={<Book />} />
              <Route path="/bookings" element={<MyBookings />} />
              <Route path="/my-matchmaking" element={<MyMatchmaking />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
  )
}
