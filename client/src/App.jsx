import './App.css'
import ContactForm from './ContactForm'
function App() {
  return (
    <div>
      <nav className="navbar">
        <h2>Arianna Enterprises</h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#services">Services</a>
          <a href="#contact">Contact</a>
        </div>
      </nav>

      <section className="hero" id="home">
        <h1>Welcome to Arianna Enterprises</h1>
        <p>Delivering quality solutions for your business.</p>
        <button>Get Started</button>
        <div>
            <ContactForm />
        </div>
      </section>
    </div>
  )
}

export default App