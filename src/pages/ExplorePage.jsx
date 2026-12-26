import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import CafeCard from '../components/CafeCard.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { usePlaces } from '../context/PlacesContext.jsx'

const SEARCH_HISTORY_KEY = 'cafefinder:search-history'

function normalize(value = '') {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim()
}

function searchScore(cafe, query) {
  const name = normalize(cafe.name)
  const neighborhood = normalize(cafe.neighborhood)
  const city = normalize(cafe.city)
  const category = normalize(cafe.category)
  const details = normalize(`${cafe.description || ''} ${cafe.address || ''}`)
  if (name === query) return 0
  if (name.startsWith(query)) return 1
  if (neighborhood.startsWith(query) || city.startsWith(query)) return 2
  if (name.includes(query)) return 3
  if (neighborhood.includes(query) || city.includes(query)) return 4
  if (category.includes(query)) return 5
  if (details.includes(query)) return 6
  return -1
}

function ExplorePage() {
  const { user } = useAuth()
  const { cafes, allCafes, nearbyCafes, hasLoadedNearby, loadingNearby, locationError, loadNearbyCafes } = usePlaces()
  const historyKey = `${SEARCH_HISTORY_KEY}:${user?.id || 'guest'}`
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [category, setCategory] = useState('All cafes')
  const [sortBy, setSortBy] = useState('recommended')
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const [activeSuggestion, setActiveSuggestion] = useState(-1)

  const categories = useMemo(() => ['All cafes', ...new Set(allCafes.map((cafe) => cafe.category))], [allCafes])
  const suggestions = useMemo(() => {
    const normalizedQuery = normalize(query)
    if (normalizedQuery.length < 2 || !suggestionsOpen) return []
    return cafes
      .map((cafe) => ({ cafe, score: searchScore(cafe, normalizedQuery) }))
      .filter(({ score }) => score >= 0)
      .sort((left, right) => left.score - right.score || left.cafe.name.localeCompare(right.cafe.name))
      .slice(0, 6)
  }, [cafes, query, suggestionsOpen])

  const visibleCafes = useMemo(() => {
    const normalizedQuery = normalize(query)
    const filtered = cafes
      .map((cafe) => ({ cafe, score: normalizedQuery ? searchScore(cafe, normalizedQuery) : 0 }))
      .filter(({ cafe, score }) => (category === 'All cafes' || cafe.category === category) && (!normalizedQuery || score >= 0))
      .map(({ cafe }) => cafe)

    if (sortBy === 'rating') return filtered.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1))
    if (sortBy === 'distance') return filtered.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity))
    if (normalizedQuery) return filtered.sort((a, b) => searchScore(a, normalizedQuery) - searchScore(b, normalizedQuery))
    return filtered
  }, [cafes, category, query, sortBy])

  function chooseSuggestion(cafe) {
    setQuery(cafe.name)
    setCategory('All cafes')
    setSuggestionsOpen(false)
    setActiveSuggestion(-1)
    setSearchParams({ q: cafe.name })
  }

  function handleSearchKeyDown(event) {
    if (event.key === 'Escape') {
      setSuggestionsOpen(false)
      setActiveSuggestion(-1)
    } else if (event.key === 'ArrowDown' && suggestions.length) {
      event.preventDefault()
      setActiveSuggestion((current) => (current + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp' && suggestions.length) {
      event.preventDefault()
      setActiveSuggestion((current) => current <= 0 ? suggestions.length - 1 : current - 1)
    } else if (event.key === 'Enter' && activeSuggestion >= 0 && suggestions[activeSuggestion]) {
      event.preventDefault()
      chooseSuggestion(suggestions[activeSuggestion].cafe)
    }
  }

  function submitSearch(event) {
    event.preventDefault()
    const normalizedQuery = query.trim()
    setSearchParams(normalizedQuery ? { q: normalizedQuery } : {})
    setSuggestionsOpen(false)
    setActiveSuggestion(-1)
    if (!normalizedQuery) return
    try {
      const previous = JSON.parse(window.localStorage.getItem(historyKey) || '[]')
      const next = [{ query: normalizedQuery, date: new Date().toISOString() },
        ...(Array.isArray(previous) ? previous.filter((item) => (
          item && typeof item.query === 'string' && item.query.toLowerCase() !== normalizedQuery.toLowerCase()
        )) : [])]
      window.localStorage.setItem(historyKey, JSON.stringify(next.slice(0, 10)))
    } catch {
      // Search remains functional when browser storage is unavailable.
    }
  }

  function resetSearch() {
    setQuery('')
    setCategory('All cafes')
    setSearchParams({})
  }

  return (
    <main className="min-h-[70vh] bg-stone-50">
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-800">Your next good cup</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-stone-900 sm:text-5xl">Find your kind of cafe.</h1>
          <p className="mt-3 max-w-xl text-base leading-7 text-stone-600">Search neighborhood favorites, then narrow things down to find just the right corner.</p>

          <form onSubmit={submitSearch} className="mt-8 grid gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-3 sm:grid-cols-[1fr_auto] sm:p-4">
            <div className="relative">
              <label className="flex min-w-0 items-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/20">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 text-stone-400" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="10.8" cy="10.8" r="6.8" /><path strokeLinecap="round" d="m16 16 4.2 4.2" />
                </svg>
                <span className="sr-only">Search by cafe, neighborhood, or city</span>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => { setQuery(event.target.value); setSuggestionsOpen(true); setActiveSuggestion(-1) }}
                  onFocus={() => setSuggestionsOpen(true)}
                  onBlur={() => window.setTimeout(() => setSuggestionsOpen(false), 120)}
                  onKeyDown={handleSearchKeyDown}
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={suggestions.length > 0}
                  aria-controls="cafe-search-suggestions"
                  aria-activedescendant={activeSuggestion >= 0 ? `cafe-suggestion-${activeSuggestion}` : undefined}
                  placeholder="Cafe, neighborhood, or city"
                  className="min-w-0 flex-1 bg-transparent text-sm text-stone-900 outline-none placeholder:text-stone-400"
                />
              </label>
              {suggestions.length > 0 && (
                <ul id="cafe-search-suggestions" role="listbox" aria-label="Cafe suggestions" className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-stone-200 bg-white py-1 shadow-lg">
                  {suggestions.map(({ cafe }, index) => (
                    <li key={cafe.id} id={`cafe-suggestion-${index}`} role="option" aria-selected={activeSuggestion === index}>
                      <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => chooseSuggestion(cafe)} className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-emerald-50 ${activeSuggestion === index ? 'bg-emerald-50' : ''}`}>
                        <span className="min-w-0 truncate text-sm font-medium text-stone-800">{cafe.name}</span>
                        <span className="shrink-0 text-xs text-stone-500">{cafe.neighborhood}, {cafe.city}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <button type="submit" className="rounded-xl bg-emerald-800 px-6 py-3 text-sm font-medium text-white transition hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">Search cafes</button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-12" aria-labelledby="results-title">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="results-title" className="max-w-full break-words text-2xl font-semibold tracking-tight text-stone-900">
              {query.trim() ? `Results for “${query.trim()}”` : nearbyCafes.length ? hasLoadedNearby ? 'Cafes near you' : 'Recently found nearby cafes' : 'A few places to start'}
            </h2>
            <p className="mt-1 text-sm text-stone-500" aria-live="polite">{visibleCafes.length} {visibleCafes.length === 1 ? 'cafe' : 'cafes'} to explore</p>
          </div>
          <label className="flex items-center gap-3 text-sm text-stone-600">
            <span>Sort by</span>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="max-w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
              <option value="recommended">Recommended</option>
              <option value="rating">Top rated</option>
              <option value="distance" disabled={!nearbyCafes.length}>Nearest</option>
            </select>
          </label>
        </div>

        {locationError && <p role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{locationError}</p>}
        {loadingNearby && <p role="status" className="mt-4 text-sm text-stone-600">Finding cafes near you…</p>}
        {nearbyCafes.length > 0 && <p className="mt-3 text-xs text-stone-500">Nearby listings from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline hover:text-emerald-800">OpenStreetMap contributors</a>.</p>}
        {nearbyCafes.length > 0 && !hasLoadedNearby && <p className="mt-1 text-xs text-stone-500">Distances are from your last search. Allow location to refresh nearby results.</p>}
        {!nearbyCafes.length && <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="max-w-2xl text-sm leading-6 text-emerald-950">The cards below are sample entries. Share your location to find real cafes listed near you.</p>
          <button type="button" disabled={loadingNearby} onClick={() => loadNearbyCafes().catch(() => {})} className="rounded-full bg-emerald-800 px-5 py-3 text-sm font-medium text-white hover:bg-emerald-900 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">{loadingNearby ? 'Finding cafes…' : 'Find real cafes nearby'}</button>
        </div>}

        <div className="mt-6 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Filter cafes by category">
          {categories.map((item) => (
            <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 ${category === item ? 'bg-emerald-800 text-white' : 'border border-stone-300 bg-white text-stone-600 hover:border-stone-500 hover:text-stone-900'}`}>
              {item}
            </button>
          ))}
        </div>

        {visibleCafes.length > 0 ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleCafes.map((cafe) => <CafeCard key={cafe.id} cafe={cafe} />)}
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
            <span aria-hidden="true" className="text-4xl">☕</span>
            <h3 className="mt-4 text-lg font-semibold text-stone-900">No cafes found</h3>
            <p className="mt-2 text-sm text-stone-600">Try a different cafe name, neighborhood, city, or category.</p>
            <button type="button" onClick={resetSearch} className="mt-5 text-sm font-semibold text-emerald-800 hover:text-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">Reset filters</button>
          </div>
        )}
      </section>
    </main>
  )
}

export default ExplorePage
