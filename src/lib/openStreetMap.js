const OVERPASS_ENDPOINT = 'https://overpass-api.de/api/interpreter'
const SEARCH_RADIUS_METERS = 5000

function distanceInKm(origin, point) {
  const radians = (degrees) => (degrees * Math.PI) / 180
  const latitudeDelta = radians(point.lat - origin.lat)
  const longitudeDelta = radians(point.lon - origin.lon)
  const value = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(radians(origin.lat)) * Math.cos(radians(point.lat))
    * Math.sin(longitudeDelta / 2) ** 2
  return 6371 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value))
}

function mapCafe(element, origin) {
  const tags = element.tags || {}
  const lat = element.lat ?? element.center?.lat
  const lon = element.lon ?? element.center?.lon
  if (!tags.name || !Number.isFinite(lat) || !Number.isFinite(lon)) return null

  const distance = distanceInKm(origin, { lat, lon })
  const category = tags.cuisine
    ? tags.cuisine.split(';').slice(0, 2).map((item) => item.trim()).join(' · ')
    : 'Cafe'
  const area = tags['addr:neighbourhood'] || tags['addr:suburb'] || tags['addr:quarter'] || tags['addr:city']
  const city = tags['addr:city'] || tags['addr:town'] || tags['addr:village'] || 'Nearby'
  const address = tags['addr:full'] || [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ')

  return {
    id: `osm-${element.type}-${element.id}`,
    name: tags.name,
    neighborhood: area || city,
    city,
    category,
    rating: null,
    reviews: null,
    distance,
    price: null,
    description: tags.cuisine ? `Serves ${tags.cuisine.replaceAll(';', ', ')}. Listed on OpenStreetMap.` : 'Cafe listed on OpenStreetMap.',
    open: null,
    coordinates: { lat, lon },
    address,
    phone: tags['contact:phone'] || tags.phone || '',
    website: tags['contact:website'] || tags.website || '',
    openingHours: tags.opening_hours || '',
    osmUrl: `https://www.openstreetmap.org/${element.type}/${element.id}`,
    source: 'OpenStreetMap',
  }
}

export function getMapPreviewUrl({ lat, lon }) {
  const pad = 0.006
  const bounds = [lon - pad, lat - pad, lon + pad, lat + pad].map((value) => value.toFixed(6)).join('%2C')
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bounds}&layer=mapnik&marker=${lat}%2C${lon}`
}

export function getMapPageUrl({ lat, lon }) {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=18/${lat}/${lon}`
}

export function getSafeWebsiteUrl(website) {
  if (!website) return ''
  const candidate = /^https?:\/\//i.test(website) ? website : `https://${website}`
  try {
    const url = new URL(candidate)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
}

export async function fetchNearbyCafes(origin, { signal } = {}) {
  const { lat, lon } = origin
  const query = `[out:json][timeout:25];(nwr["amenity"="cafe"](around:${SEARCH_RADIUS_METERS},${lat},${lon});nwr["shop"="coffee"](around:${SEARCH_RADIUS_METERS},${lat},${lon}););out center tags;`
  const response = await fetch(OVERPASS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: new URLSearchParams({ data: query }),
    signal,
  })

  if (!response.ok) throw new Error('Nearby cafe data is temporarily unavailable. Please try again later.')

  const payload = await response.json()
  return (payload.elements || [])
    .map((element) => mapCafe(element, origin))
    .filter(Boolean)
    .sort((left, right) => left.distance - right.distance)
    .slice(0, 60)
}

export function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Location is not supported by this browser.'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lon: coords.longitude }),
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? 'Location permission was denied. You can still browse the featured cafes.'
          : 'Unable to get your location. Please try again or browse the featured cafes.'
        reject(new Error(message))
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    )
  })
}
