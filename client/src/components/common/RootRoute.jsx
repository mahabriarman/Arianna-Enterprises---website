import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/authContext.js'
import LoadingSpinner from './LoadingSpinner.jsx'

function RootRoute() {
  const { user, loading, logout } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  if (loading) return <LoadingSpinner label="Checking your account…" />

  const handleLogout = async () => {
    try {
      await logout()
    } catch {
      // The context clears the local session even if the request fails.
    }
    navigate('/login', { replace: true })
  }

  return (
    <>
      <nav className="navbar" aria-label="Main">
        <h2>Arianna Enterprises</h2>
        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          {pathname === '/' && (
            <>
              <a href="#about">About</a>
              <a href="#services">Services</a>
              <a href="#contact">Contact</a>
            </>
          )}
          {user ? (
            <>
              <span>Welcome, {user.name}</span>
              {user.role === 'admin' ? (
                <>
                  <Link to="/admin">Admin Dashboard</Link>
                  <Link to="/admin/products">Manage Products</Link>
                </>
              ) : (
                <Link to="/customer/profile">My Profile</Link>
              )}
              <button type="button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </nav>
      <Outlet />
    </>
  )
}

export default RootRoute
