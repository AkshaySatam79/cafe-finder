import { useEffect, useState } from 'react'
import { usePlaces } from '../context/PlacesContext.jsx'

const DISMISSED_KEY = 'cafefinder:location-prompt-dismissed'

function LocationPrompt() {
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const { loadNearbyCafes, loadingNearby, hasLoadedNearby } = usePlaces()

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(DISMISSED_KEY) === 'true') return undefined
    } catch {
      // Continue with a one-time prompt if session storage is unavailable.
    }
    const timer = window.setTimeout(() => setVisible(true), 5000)
    return () => window.clearTimeout(timer)
  }, [])

  function dismiss() {
    try { window.sessionStorage.setItem(DISMISSED_KEY, 'true') } catch { /* Dismiss for this render only. */ }
    setVisible(false)
  }

  async function enableLocation() {
    setError('')
    try {
      await loadNearbyCafes()
      dismiss()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  if (!visible || hasLoadedNearby) return null

  return (
    <aside aria-label="Location request" className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-lg rounded-2xl border border-stone-200 bg-white p-5 shadow-xl sm:inset-x-auto sm:bottom-6 sm:right-6">
      <div className="flex items-start gap-4">
        <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-emerald-50 text-xl">📍</span>
        <div className="min-w-0 flex-1">
          <h2 id="location-prompt-title" className="font-semibold text-stone-900">Find cafes near you?</h2>
          <p id="location-prompt-copy" className="mt-1 text-sm leading-5 text-stone-600">Your location is sent to OpenStreetMap to find cafes nearby. CafeFinder does not store your precise coordinates.</p>
          {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" disabled={loadingNearby} onClick={enableLocation} className="rounded-full bg-emerald-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-900 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
              {loadingNearby ? 'Finding cafes…' : 'Use my location'}
            </button>
            <button type="button" onClick={dismiss} className="rounded-full px-4 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">Not now</button>
          </div>
        </div>
        <button type="button" aria-label="Dismiss location prompt" onClick={dismiss} className="-mr-2 -mt-2 rounded-full p-2 text-stone-500 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">×</button>
      </div>
    </aside>
  )
}

export default LocationPrompt
