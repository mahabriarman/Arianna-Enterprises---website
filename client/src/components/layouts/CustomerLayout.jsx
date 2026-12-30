import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../features/auth/context/authContext.js'

function CustomerLayout() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <p className="container">Loading your account...</p>
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />

  if (user.role !== 'customer') return <Navigate to="/admin" replace />

  return (
    <div className="customer-layout">
      <Outlet />
    </div>
  )
}

export default CustomerLayout
