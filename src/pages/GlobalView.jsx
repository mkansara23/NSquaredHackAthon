import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useAppStore } from '../store/useAppStore'

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const dataCenters = [
  { id: 1, name: 'Dallas Data Center', lat: 32.7767, lng: -96.7970, status: 'operational', racks: 75 },
  { id: 2, name: 'Tokyo Data Center', lat: 35.6762, lng: 139.6503, status: 'operational', racks: 120 },
  { id: 3, name: 'London Data Center', lat: 51.5074, lng: -0.1278, status: 'warning', racks: 90 },
  { id: 4, name: 'Singapore Data Center', lat: 1.3521, lng: 103.8198, status: 'operational', racks: 100 },
]

function GlobalView({ theme }) {
  const { setSelectedDataCenter } = useAppStore()

  const getStatusColor = (status) => {
    switch (status) {
      case 'operational':
        return 'bg-green-500'
      case 'warning':
        return 'bg-yellow-500'
      case 'critical':
        return 'bg-red-500'
      default:
        return 'bg-gray-500'
    }
  }

  return (
    <div className="flex-1 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
          Global Data Center Map
        </h1>

        <div className={`rounded-lg border overflow-hidden ${
          theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
        }`} style={{ height: '600px' }}>
          <MapContainer
            center={[30, 0]}
            zoom={2}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {dataCenters.map((center) => (
              <Marker
                key={center.id}
                position={[center.lat, center.lng]}
                eventHandlers={{
                  click: () => setSelectedDataCenter(center),
                }}
              >
                <Popup>
                  <div>
                    <h3 className="font-semibold">{center.name}</h3>
                    <p>Status: {center.status}</p>
                    <p>Racks: {center.racks}</p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Data Center List */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {dataCenters.map((center) => (
            <div
              key={center.id}
              onClick={() => setSelectedDataCenter(center)}
              className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                theme === 'dark'
                  ? 'bg-gray-800/50 border-gray-700 hover:border-cyan-500/30'
                  : 'bg-white border-gray-200 hover:border-cyan-200'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className={`font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                  {center.name}
                </h3>
                <div className={`w-3 h-3 rounded-full ${getStatusColor(center.status)}`} />
              </div>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                {center.racks} racks
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default GlobalView

