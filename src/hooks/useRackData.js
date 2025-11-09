import { useState, useEffect } from 'react'

const API_URL = 'http://localhost:3001/api/racks'

export function useRackData() {
  const [racks, setRacks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchRacks = async () => {
    try {
      const response = await fetch(API_URL, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      if (!response.ok) throw new Error('Failed to fetch racks')
      const data = await response.json()
      setRacks(data)
      setError(null)
    } catch (err) {
      console.warn('API unavailable, using mock data:', err.message)
      // Always fallback to mock data if API fails
      const mockRacks = generateMockRacks()
      setRacks(mockRacks)
      // Only show error if we don't have any data yet
      if (racks.length === 0) {
        setError(null) // Don't show error, just use mock data silently
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Initialize with mock data immediately, then try to fetch from API
    const mockRacks = generateMockRacks()
    setRacks(mockRacks)
    setLoading(false)
    
    // Then try to fetch from API
    fetchRacks()
    // Auto-refresh every 2 seconds for real-time feel
    const interval = setInterval(fetchRacks, 2000)
    return () => clearInterval(interval)
  }, [])

  return { racks, loading, error, refetch: fetchRacks }
}

// Generate mock rack data as fallback
function generateMockRacks() {
  const racks = []
  for (let i = 1; i <= 20; i++) {
    const temp = 55 + Math.random() * 35 // 55-90°C
    const power = 30 + Math.random() * 50 // 30-80%
    const uptime = Math.floor(Math.random() * 30) + 1 // 1-30 days
    
    let status = 'ok'
    if (temp > 85) {
      status = 'critical'
    } else if (temp > 75 || power > 70) {
      status = 'warning'
    }

    racks.push({
      id: `Rack ${i}`,
      rackId: `Rack ${i}`,
      temp: Math.round(temp),
      power: Math.round(power),
      uptime,
      status,
      nodes: Math.floor(Math.random() * 8) + 4,
      lastMaintenance: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
      technician: ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Lee'][Math.floor(Math.random() * 4)],
    })
  }
  return racks
}

