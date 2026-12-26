import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'

const publicNavItems = [
  { label: 'Home', to: '/' },
  { label: 'Explore Cafes', to: '/explore' },
]

const linkClass = ({ isActive }) =>
  `text-sm font-medium transition-colors hover:text-emerald-800 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800 ${
    isActive ? 'text-emerald-800' : 'text-stone-600'
  }`

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const menuButtonRef = useRef(null)
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()
  const navItems = [
    ...publicNavItems,
    ...(user ? [
      { label: 'Favorites', to: '/favorites' },
      { label: 'History', to: '/history' },
      { label: 'Profile', to: '/profile' },
    ] : []),
    ...(!user && !loading ? [{ label: 'Login', to: '/login' }] : []),
  ]

  useEffect(() => {
    if (!menuOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  function closeMenu() {
    setMenuOpen(false)
  }

  async function handleLogout() {
    setLogoutError('')
    try {
      await logout()
      closeMenu()
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(error.message || 'Unable to sign out. Please try again.')
    }
  }

  return (
    <header className="relative z-10 border-b border-stone-200 bg-white">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-6"
      >
        <Link
          to="/"
          onClick={closeMenu}
          className="text-xl font-semibold tracking-tight text-stone-900 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800"
        >
          CafeFinder<span className="text-emerald-700">.</span>
        </Link>

        <div className="hidden items-center gap-5 lg:flex xl:gap-7">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
          {user ? (
            <button type="button" onClick={handleLogout} className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-medium text-stone-700 transition hover:border-stone-500 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">Sign out</button>
          ) : !loading && (
            <Link to="/register" className="rounded-full bg-emerald-800 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">Register</Link>
          )}
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-lg text-stone-800 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 lg:hidden"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
        >
          <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
          {menuOpen ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" d="m6 6 12 12M18 6 6 18" />
            </svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </nav>

      <div
        id="mobile-navigation"
        className={`${menuOpen ? 'block' : 'hidden'} border-t border-stone-100 bg-white px-5 py-3 lg:hidden`}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-stretch gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3 py-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-900'
                    : 'text-stone-700 hover:bg-stone-50'
                }`
              }
              onClick={closeMenu}
            >
              {item.label}
            </NavLink>
          ))}
          {user ? (
            <button type="button" onClick={handleLogout} className="mt-2 rounded-full border border-stone-300 px-5 py-3 text-center text-sm font-medium text-stone-700 hover:border-stone-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">Sign out</button>
          ) : !loading && (
            <Link to="/register" onClick={closeMenu} className="mt-2 rounded-full bg-emerald-800 px-5 py-3 text-center text-sm font-medium text-white hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">Register</Link>
          )}
        </div>
      </div>
      {logoutError && <p role="alert" className="mx-auto max-w-6xl px-5 pb-3 text-sm text-red-700 sm:px-6">{logoutError}</p>}
    </header>
  )
}

export default Navbar
