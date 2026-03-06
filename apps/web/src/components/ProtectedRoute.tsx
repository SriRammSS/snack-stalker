import { Navigate } from 'react-router-dom'
import { useAppSelector } from '@/store'
import type { UserRole } from '@/store/slices/authSlice'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: UserRole
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // super_admin can access admin routes; admin can access admin routes
  if (requiredRole === 'admin' && user?.role !== 'admin' && user?.role !== 'super_admin') {
    return <Navigate to="/student" replace />
  }

  if (requiredRole && requiredRole !== 'admin' && user?.role !== requiredRole) {
    return <Navigate to="/student" replace />
  }

  return <>{children}</>
}
