'use client'

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, Tooltip } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Coordinate dictionary for major Moroccan cities (mock geocoding)
const CITIES: Record<string, [number, number]> = {
  'Casablanca': [33.5731, -7.5898],
  'Rabat': [34.0209, -6.8416],
  'Tanger': [35.7595, -5.8340],
  'Marrakech': [31.6295, -7.9811],
  'Agadir': [30.4278, -9.5981],
  'Fes': [34.0331, -5.0003],
  'Meknes': [33.8935, -5.5473],
  'Oujda': [34.6814, -1.9086],
  'Kenitra': [34.2541, -6.5890],
  'Tetouan': [35.5785, -5.3684],
  'Safi': [32.2994, -9.2372],
  'El Jadida': [33.2316, -8.5007],
  'Nador': [35.1681, -2.9335],
  'Taza': [34.2259, -4.0155],
  'Laayoune': [27.1253, -13.1625],
  'Dakhla': [23.6848, -15.9580]
}

// Case insensitive matching with fallback
const getCoordinates = (city: string): [number, number] => {
  if (!city) return [33.5731, -7.5898] // Default Casa
  const cleanCity = city.trim().toLowerCase()
  const key = Object.keys(CITIES).find(k => k.toLowerCase().includes(cleanCity) || cleanCity.includes(k.toLowerCase()))
  return key ? CITIES[key] : [33.5731, -7.5898] // Defaults to Casa if unknown
}

// Component to dynamically fit bounds of the map when a trip is selected
function MapBounds({ bounds }: { bounds: L.LatLngBoundsExpression }) {
  const map = useMap()
  useEffect(() => {
    if (bounds) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 8 })
    }
  }, [bounds, map])
  return null
}

export default function MapView({ selectedTrip }: { selectedTrip?: any }) {
  const [mounted, setMounted] = useState(false)
  const [routePath, setRoutePath] = useState<[number, number][] | null>(null)

  useEffect(() => {
    if (selectedTrip) {
      const origin = getCoordinates(selectedTrip.origin)
      const dest = getCoordinates(selectedTrip.destination)
      if (origin && dest) {
        const url = `https://router.project-osrm.org/route/v1/driving/${origin[1]},${origin[0]};${dest[1]},${dest[0]}?overview=full&geometries=geojson`
        fetch(url)
          .then(res => res.json())
          .then(data => {
            if (data.routes && data.routes[0]) {
              setRoutePath(data.routes[0].geometry.coordinates.map((c: [number, number]) => [c[1], c[0]]))
            } else {
              setRoutePath(null)
            }
          })
          .catch(() => setRoutePath(null))
      } else {
        setRoutePath(null)
      }
    } else {
      setRoutePath(null)
    }
  }, [selectedTrip])


  useEffect(() => {
    setMounted(true)
    
    // Fix default icon issue with webpack/turbopack in React Leaflet
    delete (L.Icon.Default.prototype as any)._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    })
  }, [])

  if (!mounted) return null

  // Determine markers and bounds based on selected trip
  let originCoords: [number, number] | null = null
  let destCoords: [number, number] | null = null
  let bounds: L.LatLngBoundsExpression | null = null

  if (selectedTrip) {
    originCoords = getCoordinates(selectedTrip.origin)
    destCoords = getCoordinates(selectedTrip.destination)
    if (originCoords && destCoords) {
      bounds = L.latLngBounds(originCoords, destCoords)
    }
  }

  return (
    <div style={{ height: '100%', width: '100%', zIndex: 0 }}>
      <MapContainer 
        center={originCoords || [31.7917, -7.0926]} // Default center config (Morocco)
        zoom={selectedTrip ? undefined : 5} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; Google Maps'
          url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}" 
        />
        
        {bounds && <MapBounds bounds={bounds} />}

        {selectedTrip ? (
          <>
            {originCoords && (
              <Marker 
                position={originCoords}
                icon={new L.DivIcon({
                  html: `
                    <div class="flex items-center justify-center w-full h-full relative">
                      <div class="absolute -top-12 whitespace-nowrap bg-slate-900/90 backdrop-blur-md text-white px-4 py-2 rounded-xl font-bold text-xs shadow-2xl border border-white/10 flex items-center gap-2 transform transition-all duration-300">
                        <span class="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
                        <span class="text-blue-200/80 font-medium tracking-wide uppercase text-[10px]">Départ</span>
                        <span class="tracking-wide">${selectedTrip.origin}</span>
                        <div class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-900/90 border-b border-r border-white/10 rotate-45"></div>
                      </div>
                      <div class="relative flex items-center justify-center">
                        <div class="absolute w-8 h-8 bg-blue-500 rounded-full animate-ping opacity-30"></div>
                        <div class="relative w-4 h-4 bg-blue-600 rounded-full border-[3px] border-white shadow-lg z-10 ring-4 ring-blue-500/20"></div>
                      </div>
                    </div>
                  `,
                  className: 'bg-transparent',
                  iconSize: [40, 40],
                  iconAnchor: [20, 20],
                })}
              />
            )}
            {destCoords && (
              <Marker 
                position={destCoords}
                icon={new L.DivIcon({
                  html: `
                    <div class="flex items-center justify-center w-full h-full relative">
                      <div class="absolute -top-12 whitespace-nowrap bg-[#008060]/95 backdrop-blur-md text-white px-4 py-2 rounded-xl font-bold text-xs shadow-2xl border border-white/20 flex items-center gap-2 transform transition-all duration-300">
                        <span class="text-emerald-200/80 font-medium tracking-wide uppercase text-[10px]">Arrivée</span>
                        <span class="tracking-wide">${selectedTrip.destination}</span>
                        <div class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-[#008060]/95 border-b border-r border-white/20 rotate-45"></div>
                      </div>
                      <div class="relative flex items-center justify-center">
                        <div class="absolute w-12 h-12 bg-[#008060] rounded-full animate-ping opacity-40"></div>
                        <div class="relative w-5 h-5 bg-[#008060] rounded-full border-[3px] border-white shadow-lg z-10 ring-4 ring-[#008060]/30 flex items-center justify-center">
                           <div class="w-1.5 h-1.5 bg-white rounded-full"></div>
                        </div>
                      </div>
                    </div>
                  `,
                  className: 'bg-transparent',
                  iconSize: [40, 40],
                  iconAnchor: [20, 20],
                })}
              />
            )}
            {originCoords && destCoords && (
              routePath ? (
                <Polyline 
                  positions={routePath} 
                  pathOptions={{ color: '#0055FF', weight: 8, opacity: 1, lineCap: 'round', lineJoin: 'round' }}
                  className="animate-in fade-in duration-1000"
                />
              ) : (
                <Polyline 
                  positions={[originCoords, destCoords]} 
                  pathOptions={{ color: '#0055FF', weight: 8, opacity: 0.9, lineCap: 'round', lineJoin: 'round' }}
                />
              )
            )}
          </>
        ) : null}
      </MapContainer>
    </div>
  )
}
