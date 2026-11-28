import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { apiError } from '../lib/api.js'

const links = [
  ['Home', 'home'], ['About', 'about'], ['Programs', 'programs'], ['Videos', 'videos'], ['Trainers', 'trainers'], ['Membership', 'membership'], ['Gallery', 'gallery'], ['Contact', 'contact'],
]

export function SiteLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [activeSection, setActiveSection] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const { user, logout } = useAuth()

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 24)
    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    const sections = links.map(([, id]) => document.getElementById(id)).filter(Boolean)
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible) setActiveSection(visible.target.id)
    }, { rootMargin: '-25% 0px -62% 0px', threshold: [0, 0.15, 0.4] })
    sections.forEach((section) => observer.observe(section))
    return () => { window.removeEventListener('scroll', updateScroll); observer.disconnect() }
  }, [])
  const navigate = useNavigate()

  async function handleLogout() {
    setLogoutError('')
    try { await logout(); navigate('/') }
    catch (error) { setLogoutError(apiError(error, 'Could not sign out.')) }
  }

  return (
    <>
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <div className="nav-wrap">
          <Link to="/" className="brand" aria-label="FitZone home">
            <span className="brand-mark">FZ</span><span className="brand-lockup"><strong>FITZONE</strong><small>NEON ATHLETIC EDITION</small></span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {links.map(([label, id]) => <a key={id} href={`/#${id}`} className={activeSection === id ? 'active' : ''} aria-current={activeSection === id ? 'location' : undefined}>{label}</a>)}
            {user && <NavLink to={user.role === 'admin' ? '/admin' : '/dashboard'}>Portal</NavLink>}
          </nav>
          <div className="nav-actions">
            {user ? <button className="login-link nav-logout" type="button" onClick={handleLogout}>Sign out</button> : <Link to="/login" className="login-link">Log in</Link>}
            <Link to={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/register'} className="button button-orange nav-join">
              {user ? 'My account' : 'Join FitZone'} <ArrowUpRight size={16} />
            </Link>
            <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
        {menuOpen && <nav className="mobile-nav" aria-label="Mobile navigation">
          {links.map(([label, id]) => <a key={id} href={`/#${id}`} onClick={() => setMenuOpen(false)}>{label}</a>)}
          {user ? <button type="button" onClick={handleLogout}>Sign out</button> : <Link to="/login" onClick={() => setMenuOpen(false)}>Log in</Link>}
          <Link to={user ? '/dashboard' : '/register'} onClick={() => setMenuOpen(false)}>{user ? 'Member portal' : 'Join FitZone'}</Link>
        </nav>}
      </header>
      {logoutError && <div role="alert" className="global-message">{logoutError}</div>}
      {children}
      <footer className="site-footer">
        <div className="page-width footer-main">
          <Link to="/" className="brand"><span className="brand-mark">FZ</span><span className="brand-lockup"><strong>FITZONE</strong><small>NEON ATHLETIC EDITION</small></span></Link>
          <p>Train with purpose.<br />Live with strength.</p>
          <div className="footer-links">
            <a href="/#about">About</a><a href="/#programs">Programs</a><a href="/#videos">Videos</a><a href="/#trainers">Trainers</a><a href="/#membership">Membership</a><a href="/#gallery">Gallery</a><a href="/#contact">Contact</a>
          </div>
          {import.meta.env.VITE_FITZONE_INSTAGRAM && <a className="social-link" href={import.meta.env.VITE_FITZONE_INSTAGRAM} target="_blank" rel="noreferrer" aria-label="FitZone Instagram">IG</a>}
        </div>
        <div className="page-width footer-bottom"><span>© {new Date().getFullYear()} FITZONE</span><span>BUILT FOR THE WORK.</span></div>
      </footer>
    </>
  )
}
