import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'

const STORAGE_KEY = 'cafefinder:search-history'

function readHistory(key) {
  try {
    const items = JSON.parse(window.localStorage.getItem(key) || '[]')
    return Array.isArray(items)
      ? items.filter((item) => item && typeof item.query === 'string' && item.query.trim() && Number.isFinite(Date.parse(item.date)))
      : []
  } catch {
    return []
  }
}

function SearchHistoryPage() {
  const { user } = useAuth()
  const historyKey = `${STORAGE_KEY}:${user.id}`
  const [history, setHistory] = useState(() => readHistory(historyKey))

  function clearHistory() {
    try { window.localStorage.removeItem(historyKey) } catch { /* Keep current view when storage is unavailable. */ }
    setHistory([])
  }

  return (
    <main className="min-h-[65vh] bg-stone-50 px-5 py-10 sm:px-6 sm:py-14">
      <section className="mx-auto max-w-4xl">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-800">Pick up where you left off</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div><h1 className="text-3xl font-semibold tracking-tight text-stone-900">Search history</h1><p className="mt-2 text-stone-600">Recent searches are saved on this device.</p></div>
          {history.length > 0 && <button type="button" onClick={clearHistory} className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:border-stone-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">Clear history</button>}
        </div>
        {history.length ? (
          <ul className="mt-7 divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white">
            {history.map((item) => <li key={`${item.query}-${item.date}`} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4"><Link to={`/explore?q=${encodeURIComponent(item.query)}`} className="min-w-0 flex-1 break-words font-medium text-stone-800 hover:text-emerald-800">⌕ {item.query}</Link><time className="shrink-0 text-sm text-stone-500" dateTime={item.date}>{new Date(item.date).toLocaleDateString()}</time></li>)}
          </ul>
        ) : (
          <div className="mt-7 rounded-2xl border border-stone-200 bg-white px-6 py-12 text-center"><h2 className="text-lg font-semibold text-stone-900">No searches yet</h2><p className="mt-2 text-sm text-stone-600">Search for a cafe or neighborhood and your recent searches will show up here.</p><Link to="/explore" className="mt-5 inline-flex rounded-full bg-emerald-800 px-5 py-3 text-sm font-medium text-white">Explore cafes</Link></div>
        )}
      </section>
    </main>
  )
}

export default SearchHistoryPage
