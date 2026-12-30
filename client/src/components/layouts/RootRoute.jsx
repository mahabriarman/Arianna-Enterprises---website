import {
  CartContext,
  useCartState,
} from '../../features/cart/context/cartContext.js'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../features/auth/context/authContext.js'
import LoadingSpinner from '../common/LoadingSpinner.jsx'

function RootRoute() {
  const { user, loading } = useAuth()
  if (loading) return <LoadingSpinner label="Checking your account…" />
  // Reset all cart state on account changes, including pending responses.
  return <Session key={user?.id ?? 'guest'} />
}

function Session() {
  const { user, logout } = useAuth()
  const cartState = useCartState(user?.role === 'customer')
  const { pathname } = useLocation()
  const navigate = useNavigate()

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
                  <Link to="/admin/orders">Orders</Link>
                  <Link to="/admin/bulk-orders">Bulk Orders</Link>
                </>
              ) : (
                <>
                  <Link to="/customer/profile">My Profile</Link>
                  <Link to="/customer/orders">My Orders</Link>
                  <Link to="/customer/bulk-orders">Bulk Order Request</Link>
                  <Link to="/customer/cart">
                    Cart
                    {cartState.cart &&
                      ' (' + cartState.cart.totalQuantity + ')'}
                  </Link>
                </>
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
      <CartContext.Provider value={cartState}>
        <Outlet />
      </CartContext.Provider>
    </>
  )
}

export default RootRoute
