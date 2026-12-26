import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import sampleCafes from '../data/cafes.js'
import { fetchNearbyCafes, getCurrentPosition } from '../lib/openStreetMap.js'

const CACHE_KEY = 'cafefinder:nearby-cafes'
const PlacesContext = createContext(null)

function readCachedCafes() {
  try {
    const cached = JSON.parse(window.localStorage.getItem(CACHE_KEY) || '[]')
    return Array.isArray(cached) ? cached.filter((cafe) => cafe?.source === 'OpenStreetMap'
      && typeof cafe.id === 'string' && typeof cafe.name === 'string'
      && Number.isFinite(cafe.distance) && Number.isFinite(cafe.coordinates?.lat)
      && Number.isFinite(cafe.coordinates?.lon)) : []
  } catch {
    return []
  }
}

export function PlacesProvider({ children }) {
  const [nearbyCafes, setNearbyCafes] = useState(readCachedCafes)
  const [hasLoadedNearby, setHasLoadedNearby] = useState(false)
  const [loadingNearby, setLoadingNearby] = useState(false)
  const [locationError, setLocationError] = useState('')

  const loadNearbyCafes = useCallback(async () => {
    setLoadingNearby(true)
    setLocationError('')
    try {
      const location = await getCurrentPosition()
      const cafes = await fetchNearbyCafes(location)
      setNearbyCafes(cafes)
      setHasLoadedNearby(true)
      try {
        window.localStorage.setItem(CACHE_KEY, JSON.stringify(cafes))
      } catch {
        // Results remain available for the current app session.
      }
      return cafes
    } catch (error) {
      setLocationError(error.message || 'Unable to load nearby cafes.')
      throw error
    } finally {
      setLoadingNearby(false)
    }
  }, [])

  const allCafes = useMemo(() => [...nearbyCafes, ...sampleCafes], [nearbyCafes])
  const cafes = hasLoadedNearby || nearbyCafes.length ? nearbyCafes : sampleCafes

  const value = useMemo(() => ({ cafes, allCafes, nearbyCafes, hasLoadedNearby, loadingNearby, locationError, loadNearbyCafes }), [cafes, allCafes, nearbyCafes, hasLoadedNearby, loadingNearby, locationError, loadNearbyCafes])
  return <PlacesContext.Provider value={value}>{children}</PlacesContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePlaces() {
  const context = useContext(PlacesContext)
  if (!context) throw new Error('usePlaces must be used inside PlacesProvider')
  return context
}
