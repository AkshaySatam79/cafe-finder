import { Link, useNavigate, useParams, useLocation } from 'react-router'
import { useFavorites } from '../context/FavoritesContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { usePlaces } from '../context/PlacesContext.jsx'
import { getMapPageUrl, getMapPreviewUrl, getSafeWebsiteUrl } from '../lib/openStreetMap.js'

function CafeDetailsPage() {
  const { cafeId } = useParams()
  const { allCafes } = usePlaces()
  const cafe = allCafes.find((item) => item.id === cafeId)
  const websiteUrl = cafe?.website ? getSafeWebsiteUrl(cafe.website) : ''
  const { isFavorite, toggleFavorite } = useFavorites()
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  function handleFavoriteClick() {
    if (!user) {
      navigate('/login', { state: { from: location } })
      return
    }
    toggleFavorite(cafe.id)
  }

  if (!cafe) {
    return (
      <main className="grid min-h-[55vh] place-items-center px-5 text-center">
        <div>
          <h1 className="text-3xl font-semibold text-stone-900">Cafe not found</h1>
          <p className="mt-3 text-stone-600">That cafe may have moved or is not in this guide yet.</p>
          <Link to="/explore" className="mt-6 inline-flex rounded-full bg-emerald-800 px-5 py-3 text-sm font-medium text-white hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">Back to cafes</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-[70vh] bg-stone-50 px-5 py-8 sm:px-6 sm:py-12">
      <article className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
        <div className="relative grid min-h-64 place-items-center overflow-hidden bg-emerald-50 sm:min-h-96">
          <span aria-hidden="true" className="font-serif text-8xl text-emerald-900/70">{cafe.name.slice(0, 1)}</span>
          <Link to="/explore" className="absolute left-5 top-5 rounded-full bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">← All cafes</Link>
        </div>
        <div className="grid gap-8 p-6 sm:grid-cols-[1fr_17rem] sm:p-10">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-800">{cafe.category}</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">{cafe.name}</h1>
            <p className="mt-2 text-stone-500">{cafe.address || [cafe.neighborhood, cafe.city].filter((value) => value && value !== 'Nearby').join(', ') || (cafe.coordinates ? `${cafe.coordinates.lat.toFixed(5)}, ${cafe.coordinates.lon.toFixed(5)}` : 'Location not listed')}</p>
            <button
              type="button"
              aria-pressed={user ? isFavorite(cafe.id) : undefined}
              onClick={handleFavoriteClick}
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-emerald-700 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
            >
              <span aria-hidden="true">{isFavorite(cafe.id) ? '♥' : '♡'}</span>
              {!user ? 'Sign in to save' : isFavorite(cafe.id) ? 'Saved to favorites' : 'Save to favorites'}
            </button>
            <p className="mt-7 max-w-2xl text-base leading-7 text-stone-600">{cafe.description}</p>
            <div className="mt-8 flex flex-wrap gap-3 text-sm">
              {cafe.rating != null && <span className="rounded-full bg-stone-100 px-4 py-2 font-medium text-stone-800">★ {cafe.rating.toFixed(1)}{cafe.reviews ? ` · ${cafe.reviews} reviews` : ''}</span>}
              {Number.isFinite(cafe.distance) && <span className="rounded-full bg-stone-100 px-4 py-2 text-stone-700">{cafe.distance.toFixed(1)} km away</span>}
              {cafe.price && <span className="rounded-full bg-stone-100 px-4 py-2 text-stone-700">{cafe.price}</span>}
            </div>
          </div>
          <aside className="h-fit rounded-2xl bg-stone-50 p-5">
            <h2 className="font-semibold text-stone-900">Plan your visit</h2>
            <p className={`mt-4 text-sm font-medium ${cafe.open == null ? 'text-stone-500' : cafe.open ? 'text-emerald-800' : 'text-stone-500'}`}>{cafe.open == null ? 'Hours not listed' : cafe.open ? 'Open now' : 'Closed now'}</p>
            {cafe.coordinates && <a href={getMapPageUrl(cafe.coordinates)} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-sm font-medium text-emerald-800 underline">Open map</a>}
            {cafe.source === 'OpenStreetMap' ? (
              <>
                {cafe.openingHours && <p className="mt-3 text-sm text-stone-700"><span className="font-medium">Listed hours:</span> {cafe.openingHours}</p>}
                {cafe.phone && <p className="mt-3 text-sm"><a className="font-medium text-emerald-800 underline" href={`tel:${cafe.phone}`}>{cafe.phone}</a></p>}
                {websiteUrl && <p className="mt-3 break-all text-sm"><a className="font-medium text-emerald-800 underline" href={websiteUrl} target="_blank" rel="noreferrer">Visit website</a></p>}
                <p className="mt-3 break-all text-xs text-stone-500">Coordinates: {cafe.coordinates.lat.toFixed(6)}, {cafe.coordinates.lon.toFixed(6)}</p>
                <p className="mt-2 text-xs text-stone-500">Listing details can be incomplete. Source: <a className="underline" href={cafe.osmUrl} target="_blank" rel="noreferrer">OpenStreetMap contributors</a>.</p>
              </>
            ) : <p className="mt-2 text-sm leading-6 text-amber-800">Sample listing. Real hours and directions are not available for this demo entry.</p>}
          </aside>
        </div>
        {cafe.coordinates && <div className="border-t border-stone-200 bg-stone-100 p-3 sm:p-5">
          <h2 className="sr-only">Cafe location map</h2>
          <iframe title={`Map showing ${cafe.name}`} src={getMapPreviewUrl(cafe.coordinates)} className="h-72 w-full rounded-2xl border-0 sm:h-96" loading="lazy" referrerPolicy="no-referrer" />
          <p className="mt-2 text-right text-xs text-stone-500">Map © OpenStreetMap contributors</p>
        </div>}
      </article>
    </main>
  )
}

export default CafeDetailsPage
