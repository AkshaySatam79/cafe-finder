import { Link, useLocation, useNavigate } from 'react-router'
import { useFavorites } from '../context/FavoritesContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getMapPageUrl } from '../lib/openStreetMap.js'

function CafeCard({ cafe }) {
  const { isFavorite, toggleFavorite } = useFavorites()
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const favorite = isFavorite(cafe.id)
  const area = [cafe.neighborhood, cafe.city].filter((value, index, values) => value && value !== 'Nearby' && values.indexOf(value) === index).join(', ')
  const locationLabel = cafe.address || area || (cafe.coordinates ? `${cafe.coordinates.lat.toFixed(5)}, ${cafe.coordinates.lon.toFixed(5)}` : 'Location not listed')

  function handleFavoriteClick() {
    if (!user) {
      navigate('/login', { state: { from: location } })
      return
    }
    toggleFavorite(cafe.id)
  }

  return (
    <article className="group overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:border-stone-300 hover:shadow-sm">
      <div className="relative grid h-44 place-items-center overflow-hidden bg-emerald-50">
        <span aria-hidden="true" className="font-serif text-6xl text-emerald-900/70">{cafe.name.slice(0, 1)}</span>
        <span className="absolute left-4 top-4 max-w-[calc(100%_-_4.5rem)] truncate rounded-full bg-white px-3 py-1 text-xs font-medium text-stone-700">
          {cafe.category}
        </span>
        <button
          type="button"
          onClick={handleFavoriteClick}
          aria-label={!user ? `Sign in to save ${cafe.name}` : favorite ? `Remove ${cafe.name} from favorites` : `Add ${cafe.name} to favorites`}
          aria-pressed={user ? favorite : undefined}
          className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white text-xl text-stone-700 shadow-sm transition hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
        >
          <span aria-hidden="true">{favorite ? '♥' : '♡'}</span>
        </button>
        <span className={`absolute bottom-3 left-4 rounded-full bg-white px-3 py-1 text-xs font-medium ${cafe.open === true ? 'text-emerald-800' : 'text-stone-600'}`}>
          {cafe.open == null ? 'Hours unknown' : cafe.open ? 'Open now' : 'Closed now'}
        </span>
      </div>

        <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-stone-900">{cafe.name}</h2>
            <p className="mt-1 text-sm text-stone-500">{locationLabel}</p>
          </div>
          {cafe.rating != null && <p className="shrink-0 rounded-lg bg-stone-100 px-2.5 py-1 text-sm font-semibold text-stone-800" aria-label={`${cafe.rating} out of 5 stars`}>
            ★ {cafe.rating.toFixed(1)}
          </p>}
        </div>
        <p className="mt-4 min-h-10 text-sm leading-5 text-stone-600">{cafe.description}</p>
        {cafe.source === 'OpenStreetMap' ? (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
            <span>{cafe.coordinates.lat.toFixed(5)}, {cafe.coordinates.lon.toFixed(5)}</span>
            <a href={getMapPageUrl(cafe.coordinates)} target="_blank" rel="noreferrer" className="font-medium text-emerald-800 underline">View location</a>
          </div>
        ) : <p className="mt-3 text-xs font-medium text-amber-800">Sample listing · demo data</p>}
        <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4 text-sm">
          <span className="text-stone-500">{Number.isFinite(cafe.distance) ? `${cafe.distance.toFixed(1)} km` : cafe.price || 'Cafe'}</span>
          <Link
            to={`/cafes/${cafe.id}`}
            className="font-medium text-emerald-800 transition hover:text-emerald-950 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          >
            View cafe <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  )
}

export default CafeCard
