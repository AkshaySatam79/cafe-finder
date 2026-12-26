import { Link, Route, Routes } from 'react-router'
import Footer from './components/Footer.jsx'
import Navbar from './components/Navbar.jsx'
import CafeDetailsPage from './pages/CafeDetailsPage.jsx'
import ExplorePage from './pages/ExplorePage.jsx'
import FavoritesPage from './pages/FavoritesPage.jsx'
import { FavoritesProvider } from './context/FavoritesContext.jsx'
import AuthPage from './pages/AuthPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import SearchHistoryPage from './pages/SearchHistoryPage.jsx'
import CafeCard from './components/CafeCard.jsx'
import cafes from './data/cafes.js'
import { AuthProvider } from './context/AuthContext.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import LocationPrompt from './components/LocationPrompt.jsx'
import { PlacesProvider } from './context/PlacesContext.jsx'

function HomePage() {
  return (
    <main>
      <section className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-800">
          A good day starts nearby
        </p>
        <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-stone-900 sm:text-6xl">
          Discover cafes worth staying a little longer for.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-stone-600">
          Explore cozy corners, great coffee, and welcoming places around you.
          Find a quiet table, meet a friend, or make your next cup a little more memorable.
        </p>
        <Link
          to="/explore"
          className="mt-9 inline-flex rounded-full bg-emerald-800 px-6 py-3 text-sm font-medium text-white transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
        >
          Explore cafes
        </Link>
      </section>
      <section className="bg-stone-50 px-5 py-12 sm:px-6 sm:py-16" aria-labelledby="featured-cafes-title">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-800">A few places to start</p>
              <h2 id="featured-cafes-title" className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">Featured cafes</h2>
            </div>
            <Link to="/explore" className="text-sm font-semibold text-emerald-800 hover:text-emerald-950 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
              View all cafes <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cafes.slice(0, 3).map((cafe) => <CafeCard key={cafe.id} cafe={cafe} />)}
          </div>
        </div>
      </section>
    </main>
  )
}

function NotFoundPage() {
  return (
    <main className="grid min-h-[50vh] place-items-center px-6 text-center">
      <div>
        <h1 className="text-3xl font-semibold text-stone-900">Page not found</h1>
        <p className="mt-3 text-stone-600">That CafeFinder page does not exist yet.</p>
        <Link
          to="/explore"
          className="mt-6 inline-flex rounded-full bg-emerald-800 px-5 py-3 text-sm font-medium text-white hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
        >
          Explore cafes
        </Link>
      </div>
    </main>
  )
}

function App() {
  return (
    <AuthProvider>
      <PlacesProvider>
        <FavoritesProvider>
          <div className="flex min-h-screen flex-col">
            <a
              href="#main-content"
              className="sr-only z-50 rounded-md bg-white px-4 py-3 text-sm font-semibold text-emerald-900 focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:outline-2 focus:outline-offset-2 focus:outline-emerald-800"
            >
              Skip to main content
            </a>
            <Navbar />
            <LocationPrompt />
            <div id="main-content" tabIndex={-1} className="flex-1 outline-none">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/cafes/:cafeId" element={<CafeDetailsPage />} />
                <Route path="/favorites" element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />
                <Route path="/login" element={<AuthPage />} />
                <Route path="/register" element={<AuthPage />} />
                <Route path="/forgot-password" element={<AuthPage />} />
                <Route path="/reset-password" element={<AuthPage />} />
                <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                <Route path="/history" element={<ProtectedRoute><SearchHistoryPage /></ProtectedRoute>} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </div>
            <Footer />
          </div>
        </FavoritesProvider>
      </PlacesProvider>
    </AuthProvider>
  )
}

export default App
