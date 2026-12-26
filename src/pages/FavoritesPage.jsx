import { Link } from 'react-router'
import CafeCard from '../components/CafeCard.jsx'
import { useFavorites } from '../context/FavoritesContext.jsx'

function FavoritesPage() {
  const { favoriteCafes } = useFavorites()

  return (
    <main className="min-h-[70vh] bg-stone-50 px-5 py-10 sm:px-6 sm:py-14">
      <section className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-800">Your personal shortlist</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">Favorite cafes</h1>
        <p className="mt-3 text-stone-600">Keep the places you want to come back to close at hand.</p>
        {favoriteCafes.length ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {favoriteCafes.map((cafe) => <CafeCard key={cafe.id} cafe={cafe} />)}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-stone-200 bg-white px-6 py-14 text-center">
            <span aria-hidden="true" className="text-4xl text-emerald-800">♡</span>
            <h2 className="mt-4 text-lg font-semibold text-stone-900">Your list is ready when you are</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-stone-600">Save a cafe with the heart button and it will be waiting here next time.</p>
            <Link to="/explore" className="mt-6 inline-flex rounded-full bg-emerald-800 px-5 py-3 text-sm font-medium text-white transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">Explore cafes</Link>
          </div>
        )}
      </section>
    </main>
  )
}

export default FavoritesPage
