import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/authContext.js'

const AdminGuard = () => {
  const { user, loading } = useAuth()

  if (loading) {
    return <p>Checking your account...</p>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default AdminGuard
