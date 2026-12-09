'use client'
import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

function LocationMarker({ position, setPosition, onSelect }: any) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng)
      onSelect(e.latlng.lat, e.latlng.lng)
    },
  })
  return position === null ? null : <Marker position={position}></Marker>
}

function RecenterMap({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap()
  useEffect(() => {
    if (center) {
      map.setView(center, zoom, { animate: true })
    }
  }, [center, zoom, map])
  return null
}

export default function MapPicker({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  const [position, setPosition] = useState<any>(null)
  const [center, setCenter] = useState<[number, number]>([13.7367, 100.5231])
  const [zoom, setZoom] = useState<number>(6)
  const [searchQuery, setSearchQuery] = useState('')
  const [searching, setSearching] = useState(false)

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    setSearching(true)
    try {
      let cleanedQuery = searchQuery
        .replace(/\d+\/\d+/g, '')
        .replace(/\s+/g, ' ')
        .trim()

      let res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cleanedQuery + ' Thailand')}`)
      let data = await res.json()

      if (!data || data.length === 0) {
        const broaderQuery = cleanedQuery
          .replace(/หมู่\s*\d+|ม\.\s*\d+/g, '')
          .trim()
        res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(broaderQuery + ' Thailand')}`)
        data = await res.json()
      }

      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat)
        const lng = parseFloat(data[0].lon)
        const newPos = { lat, lng }
        setPosition(newPos)
        setCenter([lat, lng])
        setZoom(16) // ซูมเข้าใกล้เห็นแปลงนา
        onLocationSelect(lat, lng)
      } else {
        alert('ไม่พบสถานที่นี้ ลองระบุชื่อ หมู่ ตำบล หรืออำเภอให้ชัดเจนขึ้นครับ')
      }
    } catch (error) {
      alert('เกิดข้อผิดพลาดในการค้นหา')
    }
    setSearching(false)
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              handleSearch()
            }
          }}
          placeholder="พิมพ์เช่น หมู่ 4 ตำบลฟากห้วย อรัญประเทศ สระแก้ว"
          className="flex-1 px-3 py-2 bg-gray-900/90 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <button
          type="button"
          onClick={handleSearch}
          disabled={searching}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-medium transition cursor-pointer"
        >
          {searching ? 'กำลังหา...' : 'ค้นหา'}
        </button>
      </div>

      <div className="w-full h-52 rounded-xl overflow-hidden border border-white/10 relative z-0">
        <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
          {/* เปลี่ยน TileLayer เป็นภาพดาวเทียม Esri World Imagery */}
          <TileLayer
            attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          />
          <RecenterMap center={center} zoom={zoom} />
          <LocationMarker position={position} setPosition={setPosition} onSelect={onLocationSelect} />
        </MapContainer>
      </div>
      <p className="text-xs text-gray-400">💡 พิมพ์ที่อยู่แล้วกดค้นหา แผนที่จะเปลี่ยนเป็นภาพดาวเทียมให้คุณคลิกปุ่มปักหมุดแปลงนาได้อย่างแม่นยำครับ</p>
    </div>
  )
}