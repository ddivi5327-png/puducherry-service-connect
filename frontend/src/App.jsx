
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from "react-router-dom";

import CustomerServices from "./pages/CustomerServices";
import ServiceDetails from "./pages/ServiceDetails";
import "./App.css";
import ProviderRegister from "./pages/providers/ProviderRegister";
import ProviderLogin from "./pages/providers/ProviderLogin";
import ProviderDashboard from "./pages/providers/ProviderDashboard";
import ProviderServices from "./pages/providers/ProviderServices";
import ProviderAddService from "./pages/providers/ProviderAddService";
import ProviderProfile from "./pages/providers/ProviderProfile";
import ProviderDetails from "./pages/ProviderDetails";
function ServiceLogo({ className = "" }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`service-logo ${className}`}
      role="img"
      aria-label="Puducherry Service Connect logo"
    >
      <path
        d="M50 7 C28 7 13 24 13 45 C13 66 39 89 50 95 C61 89 87 66 87 45 C87 24 72 7 50 7Z"
        fill="#F97316"
      />
      <path
        d="M29 47 L50 29 L71 47 V69 H29Z"
        fill="none"
        stroke="white"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="M44 69 V53 H56 V69"
        fill="none"
        stroke="white"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="70" cy="29" r="7" fill="white" />
    </svg>
  );
}

const services = [
  {
    icon: "⚡",
    title: "Electrical Services",
    description: "Wiring, installation, repairs and electrical maintenance.",
  },
  {
    icon: "🔧",
    title: "Plumbing",
    description: "Tap repairs, pipe fitting, leakage and plumbing work.",
  },
  {
    icon: "🏠",
    title: "Home Building",
    description: "Find skilled workers for construction and renovation.",
  },
  {
    icon: "🍳",
    title: "Cooking Services",
    description: "Find cooks for everyday needs and special occasions.",
  },
  {
    icon: "🌳",
    title: "Tree Cutting",
    description: "Connect with workers for tree cutting and garden work.",
  },
  {
    icon: "🧱",
    title: "Tiles Work",
    description: "Tile installation, flooring and repair services.",
  },
];

function LandingPage() {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className={darkMode ? "app dark-theme" : "app"}>
      <header className="navbar">
        <a href="#home" className="brand">
          <ServiceLogo />
          <span className="brand-name">
            Service<span>Connect</span>
            <small>PUDUCHERRY</small>
          </span>
        </a>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <Link to="/services">Services</Link>
          <a href="#how-it-works">How It Works</a>
        </nav>

        <div className="nav-actions">
          <button
            className="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle theme"
            title="Toggle theme"
          >
            {darkMode ? "☀" : "☾"}
          </button>

    <Link to="/provider/register" className="nav-provider">
  Join as Provider <span>↗</span>
</Link>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="eyebrow">
              {/* <span className="eyebrow-dot"></span> */}
            
            </div>

            <h1>
              Local skills.
              <br />
              <span>Right around</span>
              <br />
              the corner.
            </h1>

            <p className="hero-description">
              Find trusted local service providers in Puducherry.
              From everyday repairs to home projects, connect with
              the right people in your neighbourhood.
            </p>

            <div className="hero-buttons">
              <Link to="/services" className="primary-button">
                Explore Services <span>↗</span>
              </Link>
<Link to="/provider/register" className="secondary-button">
  Become a Provider
</Link>
            </div>

            <div className="hero-note">
              <span className="note-icon">⌖</span>
              Built for the people of Puducherry
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-label label-top">
              <span className="label-dot"></span>
              LOCAL SERVICES
            </div>

            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>

            <div className="hero-center">
              <ServiceLogo className="hero-logo" />
            </div>

            <div className="floating-card card-electric">
              <span className="floating-icon">⚡</span>
              <div>
                <strong>Electrical</strong>
                <small>Local experts</small>
              </div>
            </div>

            <div className="floating-card card-plumbing">
              <span className="floating-icon">🔧</span>
              <div>
                <strong>Plumbing</strong>
                <small>Nearby workers</small>
              </div>
            </div>

            <div className="floating-card card-home">
              <span className="floating-icon">🏠</span>
              <div>
                <strong>Home Services</strong>
                <small>Made simple</small>
              </div>
            </div>

            <div className="visual-bottom-text">
              CONNECTING LOCAL PEOPLE
              <span> • </span>
              SUPPORTING LOCAL SKILLS
            </div>
          </div>
        </section>

        <section className="intro-strip">
          <div>
            <span className="strip-number">01</span>
            <p>Discover local services</p>
          </div>
          <div>
            <span className="strip-number">02</span>
            <p>Connect with providers</p>
          </div>
          <div>
            <span className="strip-number">03</span>
            <p>Support your neighbourhood</p>
          </div>
        </section>

        <section className="services-section section-container" id="services">
          <div className="section-heading">
            <div>
              <span className="section-label">WHAT YOU CAN FIND</span>
              <h2>
                Services for your
                <br />
                <span>everyday needs.</span>
              </h2>
            </div>

            <p>
              Explore different services offered by local
              professionals across Puducherry.
            </p>
          </div>

          <div className="services-grid">
            {services.map((service, index) => (
              <article className="service-card" key={service.title}>
                <div className="service-card-top">
                  <span className="service-icon">{service.icon}</span>
                  <span className="service-index">
                    0{index + 1}
                  </span>
                </div>

                <h3>{service.title}</h3>
                <p>{service.description}</p>

                <Link to="/services" className="service-link">
                  Explore service <span>↗</span>
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section className="join-section" id="customer">
          <div className="join-content">
            <span className="section-label light-label">
              TWO WAYS TO CONNECT
            </span>

            <h2>
              A network that
              <br />
              works both ways.
            </h2>

            <p>
              Whether you need a service or provide one,
              there is a place for you in your local network.
            </p>

            <div className="join-cards">
              <article className="join-card customer-card">
                <div className="join-card-icon">⌕</div>
                <span className="join-card-label">FOR CUSTOMERS</span>
                <h3>Find the right help.</h3>
                <p>
                  Browse local services, compare details and
                  contact providers directly.
                </p>
                <Link to="/services">
                  Find a Service <span>↗</span>
                </Link>
              </article>

              <article className="join-card provider-card" id="provider">
                <div className="join-card-icon">✳</div>
                <span className="join-card-label">FOR PROVIDERS</span>
                <h3>Grow your local work.</h3>
                <p>
                  Showcase your skills, list your services and
                  reach customers nearby.
                </p>
                <a href="#provider">
                  Join the Network <span>↗</span>
                </a>
              </article>
            </div>
          </div>
        </section>

        <section
          className="how-section section-container"
          id="how-it-works"
        >
          <div className="section-heading">
            <div>
              <span className="section-label">SIMPLE AND LOCAL</span>
              <h2>
                How it
                <br />
                <span>works.</span>
              </h2>
            </div>

            <p>
              Getting connected with local service providers
              should be simple. Here is how to get started.
            </p>
          </div>

          <div className="steps-grid">
            <article className="step-card">
              <span className="step-number">01</span>
              <div className="step-icon">⌕</div>
              <h3>Explore</h3>
              <p>Browse services and find the work you need.</p>
            </article>

            <article className="step-card">
              <span className="step-number">02</span>
              <div className="step-icon">◎</div>
              <h3>Choose</h3>
              <p>Check provider information and service details.</p>
            </article>

            <article className="step-card">
              <span className="step-number">03</span>
              <div className="step-icon">↗</div>
              <h3>Connect</h3>
              <p>Contact the provider directly to discuss your needs.</p>
            </article>
          </div>
        </section>

        <section className="bottom-cta">
          <div>
            <span className="section-label light-label">
              YOUR NEIGHBOURHOOD. YOUR NETWORK.
            </span>
            <h2>
              Let's make local
              <br />
              connections stronger.
            </h2>
          </div>

          <Link to="/services" className="cta-button">
            Explore the Network <span>↗</span>
          </Link>
        </section>
      </main>

      <footer className="footer">
        <a href="#home" className="footer-brand">
          <ServiceLogo />
          <span>
            ServiceConnect
            <small>PUDUCHERRY</small>
          </span>
        </a>

        <p>Connecting local people with local skills.</p>

        <span className="copyright">
          © {new Date().getFullYear()} Puducherry Service Connect
        </span>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/services" element={<CustomerServices />} />
        <Route path="/services/:id" element={<ServiceDetails />} />
        <Route path="*" element={<LandingPage />} />
        <Route
  path="/provider/register"
  element={<ProviderRegister />}
/>
<Route path="/provider/login" element={<ProviderLogin />} />
<Route
  path="/provider/dashboard"
  element={<ProviderDashboard />}
/>
<Route
  path="/provider/services"
  element={<ProviderServices />}
/>

<Route
  path="/provider/services/add"
  element={<ProviderAddService />}
/>
<Route
  path="/provider/profile"
  element={<ProviderProfile />}
/>
<Route
  path="/provider/:providerId"
  element={<ProviderDetails />}
/>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
