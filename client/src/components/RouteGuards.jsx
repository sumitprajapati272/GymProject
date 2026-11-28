import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export function RouteGuard({ admin = false }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) return <div className="page-width loading-state" role="status">Checking your FitZone session…</div>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (admin && user.role !== 'admin') return <Navigate to="/dashboard" replace />
  if (!admin && user.role === 'admin' && location.pathname === '/dashboard') return <Navigate to="/admin" replace />
  return <Outlet />
}
