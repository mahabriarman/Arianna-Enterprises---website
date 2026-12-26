import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from './context/authContext.js'
import './App.css'

function App() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
    } catch {
      // The context still clears the local session if the request fails.
    }

    navigate('/login')
  }

  return (
    <div>
      <nav className="navbar">
        <h2>Arianna Enterprises</h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#services">Services</a>
          <a href="#contact">Contact</a>

          {!loading &&
            (user ? (
              <>
                <span>Welcome, {user.name}</span>
                <Link to="/customer/profile">My profile</Link>
                <button type="button" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/register">Register</Link>
              </>
            ))}
        </div>
      </nav>

      <section className="hero" id="home">
        <h1>Welcome to Arianna Enterprises</h1>
        <p>Delivering quality solutions for your business.</p>
        <button>Get Started</button>
      </section>
    </div>
  )
}

export default App
