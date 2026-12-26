import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import { usePlaces } from './PlacesContext.jsx'

const FavoritesContext = createContext(null)
const STORAGE_KEY = 'cafefinder:favorites'

function readFavorites(key, cafes) {
  try {
    const savedIds = JSON.parse(window.localStorage.getItem(key) || '[]')
    return Array.isArray(savedIds) ? savedIds.filter((id) => cafes.some((cafe) => cafe.id === id)) : []
  } catch {
    return []
  }
}

function UserFavorites({ children, ownerId }) {
  const { allCafes } = usePlaces()
  const storageKey = `${STORAGE_KEY}:${ownerId}`
  const [favoriteIds, setFavoriteIds] = useState(() => readFavorites(storageKey, allCafes))

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(favoriteIds))
    } catch {
      // Favorites remain available for this session if browser storage is disabled.
    }
  }, [favoriteIds, storageKey])

  const value = useMemo(() => ({
    favoriteIds,
    favoriteCafes: allCafes.filter((cafe) => favoriteIds.includes(cafe.id)),
    isFavorite: (id) => favoriteIds.includes(id),
    toggleFavorite: (id) => setFavoriteIds((current) => (
      current.includes(id) ? current.filter((favoriteId) => favoriteId !== id) : [...current, id]
    )),
  }), [allCafes, favoriteIds])

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export function FavoritesProvider({ children }) {
  const { user } = useAuth()
  const ownerId = user?.id || 'guest'
  return <UserFavorites key={ownerId} ownerId={ownerId}>{children}</UserFavorites>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFavorites() {
  const context = useContext(FavoritesContext)
  if (!context) throw new Error('useFavorites must be used inside FavoritesProvider')
  return context
}
