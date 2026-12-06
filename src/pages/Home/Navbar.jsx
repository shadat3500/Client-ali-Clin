

import { useState, useEffect } from "react"

const Navbar = () => {
  const [activeSection, setActiveSection] = useState("")
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY
      const navbar = document.getElementById("navbar")
      const navbarHeight = navbar?.offsetHeight || 60

      // Handle scrolled state
      if (scrollPosition > 50) {
        setIsScrolled(true)
      } else {
        setIsScrolled(false)
      }

      // Handle active section detection
      const sections = document.querySelectorAll("section")
      let currentSection = ""

      sections.forEach((section) => {
        const sectionTop = section.offsetTop - (navbarHeight + 80)
        const sectionHeight = section.offsetHeight
        const sectionId = section.getAttribute("id")

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
          currentSection = sectionId
        }
      })

      setActiveSection(currentSection)
    }

    // Set initial state
    handleScroll()

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const scrollToSection = (id) => {
    const targetElement = document.querySelector(`#${id}`)
    if (targetElement) {
      const navbarHeight = document.getElementById("navbar")?.offsetHeight || 60
      const elementPosition = targetElement.getBoundingClientRect().top + window.pageYOffset
      const offsetPosition = elementPosition - navbarHeight

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      })

      setMobileMenuOpen(false)
    }
  }

  return (
    <>
      <style>{`
        .nav-bar {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 60px;
          background-color: rgba(15, 23, 42, 0.95);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          z-index: 100;
          display: flex;
          align-items: center;
          padding: 0 40px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .nav-bar.scrolled {
          height: 55px;
          background-color: rgba(15, 23, 42, 0.98);
        }

        .nav-logo {
          display: flex;
          align-items: center;
        }

        .nav-logo-symbol {
          width: 34px;
          height: 34px;
          position: relative;
          margin-right: 12px;
        }

        .brain-container {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          animation: pulse 5s infinite;
          filter: drop-shadow(0 0 15px rgba(96, 165, 250, 0.5));
        }

        .circuit-lines {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          animation: glow 3s infinite;
        }

        @keyframes pulse {
          0% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.05); opacity: 1; }
          100% { transform: scale(1); opacity: 0.8; }
        }

        @keyframes glow {
          0% { filter: drop-shadow(0 0 3px rgba(255,255,255,0.5)); }
          50% { filter: drop-shadow(0 0 8px rgba(255,255,255,0.8)); }
          100% { filter: drop-shadow(0 0 3px rgba(255,255,255,0.5)); }
        }

        .nav-logo-text {
          font-size: 1.44rem;
          font-weight: 700;
          color: #ffffff;
          letter-spacing: -0.01em;
        }

        .nav-links {
          display: flex;
          margin-left: auto;
          margin-right: 40px;
          gap: 35px;
        }

        .nav-link {
          color: #94a3b8;
          text-decoration: none;
          font-size: 1rem;
          font-weight: 500;
          letter-spacing: 0.01em;
          transition: all 0.3s ease;
          position: relative;
          cursor: pointer;
          background: none;
          border: none;
        }

        .nav-link:after {
          content: '';
          position: absolute;
          width: 0;
          height: 2px;
          bottom: -6px;
          left: 0;
          background-color: #60a5fa;
          transition: width 0.3s ease;
        }

        .nav-link:hover,
        .nav-link.active {
          color: #ffffff;
        }

        .nav-link:hover:after,
        .nav-link.active:after {
          width: 100%;
        }

        .mobile-menu-button {
          display: none;
          background: none;
          border: none;
          color: white;
          cursor: pointer;
        }

        .mobile-menu {
          display: none;
          position: absolute;
          top: 100%;
          left: 0;
          width: 100%;
          background-color: rgba(15, 23, 42, 0.98);
          backdrop-filter: blur(12px);
          padding: 20px 40px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
        }

        .mobile-menu.open {
          display: block;
        }

        .mobile-nav-link {
          display: block;
          color: #94a3b8;
          text-decoration: none;
          font-size: 1rem;
          font-weight: 500;
          padding: 10px 0;
          transition: color 0.3s ease;
          cursor: pointer;
          background: none;
          border: none;
          width: 100%;
          text-align: left;
        }

        .mobile-nav-link:hover,
        .mobile-nav-link.active {
          color: #ffffff;
        }

        @media (max-width: 768px) {
          .nav-links {
            display: none;
          }

          .mobile-menu-button {
            display: block;
          }

          .nav-bar {
            padding: 0 20px;
          }
        }
      `}</style>

      <div id="navbar" className={`nav-bar ${isScrolled ? "scrolled" : ""}`}>
        <div className="nav-logo">
          <div className="nav-logo-symbol">
            <svg className="brain-container" viewBox="0 0 100 100">
              <path
                d="M20 40 C20 25, 40 15, 50 15 C60 15, 80 25, 80 40
                   C80 50, 70 60, 60 65 C70 70, 80 80, 80 90
                   C80 105, 60 115, 50 115 C40 115, 20 105, 20 90
                   C20 80, 30 70, 40 65 C30 60, 20 50, 20 40 Z"
                fill="none"
                stroke="#60a5fa"
                strokeWidth="2"
              />
            </svg>
            <svg className="circuit-lines" viewBox="0 0 100 100">
              <path
                d="M35 40 H65 M50 40 V80
                   M35 60 H65 M25 50 H75"
                stroke="#93c5fd"
                strokeWidth="1.5"
                fill="none"
              />
              <circle cx="35" cy="80" r="2" fill="#93c5fd" />
              <circle cx="65" cy="80" r="2" fill="#93c5fd" />
            </svg>
          </div>
          <span className="nav-logo-text">Clin</span>
        </div>

        <div className="nav-links">
          <button
            onClick={() => scrollToSection("about")}
            className={`nav-link ${activeSection === "about" ? "active" : ""}`}
          >
            About
          </button>
          <button
            onClick={() => scrollToSection("features")}
            className={`nav-link ${activeSection === "features" ? "active" : ""}`}
          >
            Our Solutions
          </button>
          <button
            onClick={() => scrollToSection("solutions-in-action")}
            className={`nav-link ${activeSection === "solutions-in-action" ? "active" : ""}`}
          >
            In Action
          </button>
          <button
            onClick={() => scrollToSection("technology")}
            className={`nav-link ${activeSection === "technology" ? "active" : ""}`}
          >
            Technology
          </button>
          <button
            onClick={() => scrollToSection("benefits")}
            className={`nav-link ${activeSection === "benefits" ? "active" : ""}`}
          >
            Benefits
          </button>
          <button
            onClick={() => scrollToSection("case-use")}
            className={`nav-link ${activeSection === "case-use" ? "active" : ""}`}
          >
            Case Use
          </button>
        </div>

        <button className="mobile-menu-button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            width="24"
            height="24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className={`mobile-menu ${mobileMenuOpen ? "open" : ""}`}>
          <button
            onClick={() => scrollToSection("about")}
            className={`mobile-nav-link ${activeSection === "about" ? "active" : ""}`}
          >
            About
          </button>
          <button
            onClick={() => scrollToSection("features")}
            className={`mobile-nav-link ${activeSection === "features" ? "active" : ""}`}
          >
            Our Solutions
          </button>
          <button
            onClick={() => scrollToSection("solutions-in-action")}
            className={`mobile-nav-link ${activeSection === "solutions-in-action" ? "active" : ""}`}
          >
            In Action
          </button>
          <button
            onClick={() => scrollToSection("technology")}
            className={`mobile-nav-link ${activeSection === "technology" ? "active" : ""}`}
          >
            Technology
          </button>
          <button
            onClick={() => scrollToSection("benefits")}
            className={`mobile-nav-link ${activeSection === "benefits" ? "active" : ""}`}
          >
            Benefits
          </button>
          <button
            onClick={() => scrollToSection("case-use")}
            className={`mobile-nav-link ${activeSection === "case-use" ? "active" : ""}`}
          >
            Case Use
          </button>
        </div>
      </div>
    </>
  )
}

export default Navbar
