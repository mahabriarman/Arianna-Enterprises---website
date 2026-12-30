import { Link } from 'react-router-dom'
import './App.css'

function App() {
  return (
    <main>
      <section className="hero" id="home">
        <h1>Welcome to Arianna Enterprises</h1>
        <p>Delivering quality solutions for your business.</p>
        <Link className="hero-action" to="/products">
          Get Started
        </Link>
      </section>
      <div className="container home-info">
        <section id="about">
          <h2>About</h2>
          <p>
            Arianna Enterprises offers clothing for individual and bulk orders.
          </p>
        </section>
        <section id="services">
          <h2>Services</h2>
          <p>
            <Link to="/products">Browse clothing</Link> by size, colour and
            price, or order for a group.
          </p>
        </section>
        <section id="contact">
          <h2>Contact</h2>
          <Link to="/customer/bulk-orders">Send a bulk enquiry</Link>
        </section>
      </div>
    </main>
  )
}

export default App
