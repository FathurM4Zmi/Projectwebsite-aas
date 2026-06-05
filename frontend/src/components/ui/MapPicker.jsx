import { useEffect, useRef } from 'react'
import { MapPin } from 'lucide-react'

// Leaflet harus di-import secara dinamis karena butuh window
let L = null

export default function MapPicker({ lat, lng, onSelect, readOnly = false, height = 300 }) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markerRef = useRef(null)

  useEffect(() => {
    // Import Leaflet secara dinamis
    import('leaflet').then((leaflet) => {
      L = leaflet.default

      // Fix icon path Leaflet
      delete L.Icon.Default.prototype._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })

      if (mapInstanceRef.current) return // sudah diinit

      const defaultLat = lat || -6.2088
      const defaultLng = lng || 106.8456

      const map = L.map(mapRef.current).setView([defaultLat, defaultLng], 13)

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map)

      // Pasang marker awal jika ada koordinat
      if (lat && lng) {
        markerRef.current = L.marker([lat, lng]).addTo(map)
      }

      // Klik peta untuk pilih lokasi
      if (!readOnly) {
        map.on('click', (e) => {
          const { lat: clickLat, lng: clickLng } = e.latlng

          if (markerRef.current) {
            markerRef.current.setLatLng([clickLat, clickLng])
          } else {
            markerRef.current = L.marker([clickLat, clickLng]).addTo(map)
          }

          onSelect?.({ lat: clickLat, lng: clickLng })
        })
      }

      mapInstanceRef.current = map
    })

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
        markerRef.current = null
      }
    }
  }, [])

  // Update marker jika lat/lng berubah dari luar
  useEffect(() => {
    if (!mapInstanceRef.current || !L) return
    if (lat && lng) {
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng])
      } else {
        markerRef.current = L.marker([lat, lng]).addTo(mapInstanceRef.current)
      }
      mapInstanceRef.current.setView([lat, lng], 15)
    }
  }, [lat, lng])

  return (
    <div>
      {!readOnly && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          fontSize: 12, color: '#64748b', marginBottom: 6,
        }}>
          <MapPin size={13} color="#2563eb" />
          Klik pada peta untuk menentukan lokasi kejadian
        </div>
      )}
      <div
        ref={mapRef}
        style={{
          height, width: '100%', borderRadius: 10,
          border: '1px solid #e2e8f0', overflow: 'hidden',
          zIndex: 0,
        }}
      />
    </div>
  )
}
