import { useEffect, useState } from 'react'
import { useRackData } from '../hooks/useRackData'

function RedHaloBorder({ theme }) {
  const { racks } = useRackData()
  const [hasCritical, setHasCritical] = useState(false)

  useEffect(() => {
    const critical = racks.some(r => r.status === 'critical')
    setHasCritical(critical)
  }, [racks])

  if (!hasCritical) return null

  return (
    <div 
      className="fixed inset-0 pointer-events-none z-[9999]"
      style={{
        boxShadow: 'inset 0 0 60px 20px rgba(242, 72, 34, 0.4), inset 0 0 120px 40px rgba(242, 72, 34, 0.2)',
        animation: 'redHaloPulse 2s ease-in-out infinite',
      }}
    />
  )
}

// Add CSS animation to index.css or use inline style
export default RedHaloBorder

