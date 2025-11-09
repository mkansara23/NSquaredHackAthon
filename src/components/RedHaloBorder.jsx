import { useEffect, useState } from 'react'
import { useRackData } from '../hooks/useRackData'

function RedHaloBorder({ theme }) {
  const { racks } = useRackData()
  const [hasCritical, setHasCritical] = useState(false)
  const [workOrders, setWorkOrders] = useState([])

  // Fetch work orders to check their status
  useEffect(() => {
    const fetchWorkOrders = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/tickets')
        const data = await response.json()
        setWorkOrders(data)
      } catch (error) {
        console.error('Error fetching work orders:', error)
      }
    }
    
    fetchWorkOrders()
    const interval = setInterval(fetchWorkOrders, 2000) // Poll every 2 seconds
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    // Check if there are critical racks with work orders that are NOT in-progress
    const criticalRacks = racks.filter(r => r.status === 'critical')
    
    if (criticalRacks.length === 0) {
      setHasCritical(false)
      return
    }
    
    // Check if any critical rack has a work order that's still open (not in-progress)
    const hasUnhandledCritical = criticalRacks.some(rack => {
      if (!rack.workOrderId) return true // No work order created yet
      
      const workOrder = workOrders.find(wo => wo.id === rack.workOrderId)
      if (!workOrder) return true // Work order not found
      
      // Halo stays until work order is in-progress or completed
      return workOrder.status === 'open'
    })
    
    setHasCritical(hasUnhandledCritical)
  }, [racks, workOrders])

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

