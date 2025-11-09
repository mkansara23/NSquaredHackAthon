import express from 'express'
import cors from 'cors'

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

// Mock work orders / tickets
let workOrders = []
let ticketCounter = 100
let alerts = []
let systemLogs = []

// Sensor data storage with extended history for predictions
let sensorHistory = {
  temperature: [],
  power: [],
  humidity: [],
  voltage: [],
  cpuUsage: [],
  networkTraffic: [],
  diskIO: [],
  memoryUsage: []
}

// Track crash events
let crashHistory = []

// Generate mock rack data (20 racks for 4x5 grid)
function generateRack(rackNumber) {
  // Start with normal operating ranges
  const baseTemp = 65 + Math.random() * 10 // 65-75°C (normal)
  const basePower = 45 + Math.random() * 15 // 45-60% (normal)
  const uptime = Math.floor(Math.random() * 30) + 1 // 1-30 days
  const zone = `Zone ${String.fromCharCode(65 + (rackNumber % 4))}` // Zone A-D

  return {
    id: rackNumber,
    rackId: `Rack ${rackNumber}`,
    zone,
    temp: Math.round(baseTemp),
    power: Math.round(basePower),
    powerUsage: Math.round(basePower) / 100, // 0.0-1.0
    humidity: 45 + Math.random() * 10, // 45-55%
    voltage: 208 + (Math.random() - 0.5) * 2, // 207-209V
    cpuUsage: 40 + Math.random() * 30, // 40-70%
    networkTraffic: Math.random() * 80, // 0-80 Gbps
    diskIO: Math.random() * 60, // 0-60 MB/s
    memoryUsage: 50 + Math.random() * 30, // 50-80%
    // Additional important datacenter metrics
    pue: 1.2 + Math.random() * 0.3, // Power Usage Effectiveness (1.0-1.5)
    coolingEfficiency: 85 + Math.random() * 10, // 85-95%
    redundancy: Math.random() > 0.3 ? 'active-active' : 'active-passive', // Redundancy status
    networkLatency: 1 + Math.random() * 4, // 1-5ms
    storageCapacity: 60 + Math.random() * 30, // 60-90% used
    errorRate: Math.random() * 0.1, // 0-0.1% error rate
    fanSpeed: 2000 + Math.random() * 1000, // 2000-3000 RPM
    psuHealth: 90 + Math.random() * 8, // 90-98% PSU health
    uptime,
    status: 'ok',
    acknowledged: false,
    workOrderId: null,
    crashed: false, // Track if rack has crashed
    crashCount: 0, // Number of crashes
    lastCrash: null, // Timestamp of last crash
    nodes: Math.floor(Math.random() * 8) + 4,
    lastMaintenance: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
    technician: ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Lee'][Math.floor(Math.random() * 4)],
    // Track trends for realistic simulation
    tempTrend: 0, // -1 (cooling), 0 (stable), 1 (heating)
    powerTrend: 0,
    issueType: null, // 'cooling', 'overload', 'fan', 'crash', null
    lastUpdate: Date.now(),
  }
}

// Initialize racks with simulated data
let racks = []
for (let i = 1; i <= 20; i++) {
  racks.push(generateRack(i))
}

// Add some initial variation to make simulation more realistic
// Some racks start slightly warmer/cooler
racks = racks.map((rack, index) => {
  if (index % 7 === 0) {
    // Every 7th rack starts slightly warmer
    return { ...rack, temp: Math.min(78, rack.temp + 3) }
  } else if (index % 11 === 0) {
    // Every 11th rack starts with slightly higher power
    return { ...rack, power: Math.min(68, rack.power + 5) }
  }
  return rack
})

// Track which racks are currently critical (max 1-2)
let criticalRackIds = new Set()

// Predictive analytics function - uses linear regression on historical data
function predictMetric(history, minutesAhead = 5) {
  if (history.length < 3) return null
  
  // Use last 10 data points for prediction
  const recentData = history.slice(-10)
  const n = recentData.length
  
  // Simple linear regression: y = mx + b
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0
  
  recentData.forEach((point, index) => {
    const x = index
    const y = point.value || point
    sumX += x
    sumY += y
    sumXY += x * y
    sumX2 += x * x
  })
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX)
  const intercept = (sumY - slope * sumX) / n
  
  // Predict future value
  const futureX = n + (minutesAhead / 3) // Assuming 3-second intervals
  const predicted = slope * futureX + intercept
  
  // Calculate confidence based on data variance
  const mean = sumY / n
  const variance = recentData.reduce((sum, point) => {
    const val = point.value || point
    return sum + Math.pow(val - mean, 2)
  }, 0) / n
  const confidence = Math.max(0, Math.min(100, 100 - Math.sqrt(variance) * 2))
  
  return {
    value: Math.round(predicted * 10) / 10,
    confidence: Math.round(confidence),
    trend: slope > 0.1 ? 'increasing' : slope < -0.1 ? 'decreasing' : 'stable'
  }
}

// Get predictions for a rack
function getRackPredictions(rackId) {
  const rackHistory = {
    temperature: sensorHistory.temperature.filter(h => h.rack === rackId).slice(-20),
    power: sensorHistory.power.filter(h => h.rack === rackId).slice(-20),
    cpuUsage: sensorHistory.cpuUsage?.filter(h => h.rack === rackId).slice(-20) || [],
    memoryUsage: sensorHistory.memoryUsage?.filter(h => h.rack === rackId).slice(-20) || []
  }
  
  return {
    temperature: predictMetric(rackHistory.temperature, 5),
    power: predictMetric(rackHistory.power, 5),
    cpuUsage: predictMetric(rackHistory.cpuUsage, 5),
    memoryUsage: predictMetric(rackHistory.memoryUsage, 5)
  }
}

// Realistic rack simulation - gradual changes with occasional issues
// Update more frequently for real-time feel (every 3 seconds)
setInterval(() => {
  const currentCritical = racks.filter(r => r.status === 'critical').length
  
  racks = racks.map((rack) => {
    // If rack has a completed work order, return to OK
    if (rack.workOrderId) {
      const workOrder = workOrders.find(wo => wo.id === rack.workOrderId)
      if (workOrder && workOrder.status === 'completed') {
        return {
          ...rack,
          status: 'ok',
          temp: Math.max(55, Math.min(75, rack.temp - 10)), // Cool down after fix
          power: Math.max(30, Math.min(60, rack.power - 5)),
          workOrderId: null,
          issueType: null,
          tempTrend: 0,
          powerTrend: 0,
          lastUpdate: Date.now(),
        }
      }
    }
    
    // Skip updates if rack is already OK and has no issues
    if (rack.status === 'ok' && !rack.issueType && currentCritical >= 2) {
      // Only allow gradual normal fluctuations
      const tempChange = (Math.random() - 0.5) * 0.3 // Small changes
      const powerChange = (Math.random() - 0.5) * 0.3
      
      let newTemp = Math.max(55, Math.min(75, rack.temp + tempChange))
      let newPower = Math.max(30, Math.min(65, rack.power + powerChange))
      
      // Update other metrics with small variations
      let newHumidity = Math.max(40, Math.min(60, (rack.humidity || 50) + (Math.random() - 0.5) * 0.3))
      let newVoltage = Math.max(207, Math.min(209, (rack.voltage || 208) + (Math.random() - 0.5) * 0.05))
      let newCpuUsage = Math.max(20, Math.min(90, (rack.cpuUsage || 50) + (Math.random() - 0.5) * 1))
      let newNetworkTraffic = Math.max(0, Math.min(100, (rack.networkTraffic || 40) + (Math.random() - 0.5) * 3))
      let newDiskIO = Math.max(0, Math.min(80, (rack.diskIO || 30) + (Math.random() - 0.5) * 2))
      let newMemoryUsage = Math.max(30, Math.min(85, (rack.memoryUsage || 60) + (Math.random() - 0.5) * 0.5))
      
      return {
        ...rack,
        temp: Math.round(newTemp * 10) / 10,
        power: Math.round(newPower * 10) / 10,
        powerUsage: Math.round(newPower * 100) / 10000,
        humidity: Math.round(newHumidity * 10) / 10,
        voltage: Math.round(newVoltage * 10) / 10,
        cpuUsage: Math.round(newCpuUsage * 10) / 10,
        networkTraffic: Math.round(newNetworkTraffic * 10) / 10,
        diskIO: Math.round(newDiskIO * 10) / 10,
        memoryUsage: Math.round(newMemoryUsage * 10) / 10,
        lastUpdate: Date.now(),
      }
    }
    
    // Realistic issue simulation
    let newTemp = rack.temp
    let newPower = rack.power
    let newStatus = rack.status
    let newIssueType = rack.issueType
    
    // Determine if a new issue should occur (only if < 2 critical)
    if (rack.status === 'ok' && currentCritical < 2 && Math.random() < 0.02) {
      // Random issue type
      const issueRoll = Math.random()
      if (issueRoll < 0.5) {
        // Cooling issue - temperature starts rising
        newIssueType = 'cooling'
        rack.tempTrend = 1
      } else if (issueRoll < 0.8) {
        // Overload - power increases
        newIssueType = 'overload'
        rack.powerTrend = 1
      } else {
        // Fan failure - both temp and power affected
        newIssueType = 'fan'
        rack.tempTrend = 1
        rack.powerTrend = 0.5
      }
    }
    
    // Simulate issue progression with realistic gradual changes
    if (rack.issueType === 'cooling' || rack.issueType === 'fan') {
      newTemp = Math.min(90, rack.temp + 0.5 + Math.random() * 0.8) // Gradual temp increase
    } else if (rack.status === 'ok' && !rack.issueType) {
      // Normal small fluctuations (realistic sensor noise)
      newTemp = Math.max(55, Math.min(75, rack.temp + (Math.random() - 0.5) * 0.5))
    } else if (rack.status === 'ok') {
      // Small fluctuations even with issue starting
      newTemp = Math.max(55, Math.min(90, rack.temp + (Math.random() - 0.5) * 0.3))
    }
    
    if (rack.issueType === 'overload' || rack.issueType === 'fan') {
      newPower = Math.min(85, rack.power + 0.3 + Math.random() * 0.5) // Gradual power increase
    } else if (rack.status === 'ok' && !rack.issueType) {
      // Normal small fluctuations
      newPower = Math.max(30, Math.min(65, rack.power + (Math.random() - 0.5) * 0.5))
    } else if (rack.status === 'ok') {
      // Small fluctuations even with issue starting
      newPower = Math.max(30, Math.min(85, rack.power + (Math.random() - 0.5) * 0.3))
    }
    
    // Update other metrics with realistic variations
    let newHumidity = rack.humidity || (45 + Math.random() * 10)
    newHumidity = Math.max(40, Math.min(60, newHumidity + (Math.random() - 0.5) * 0.5))
    
    let newVoltage = rack.voltage || 208
    newVoltage = Math.max(207, Math.min(209, newVoltage + (Math.random() - 0.5) * 0.1))
    
    let newCpuUsage = rack.cpuUsage || (40 + Math.random() * 30)
    newCpuUsage = Math.max(20, Math.min(90, newCpuUsage + (Math.random() - 0.5) * 2))
    
    let newNetworkTraffic = rack.networkTraffic || (Math.random() * 80)
    newNetworkTraffic = Math.max(0, Math.min(100, newNetworkTraffic + (Math.random() - 0.5) * 5))
    
    let newDiskIO = rack.diskIO || (Math.random() * 60)
    newDiskIO = Math.max(0, Math.min(80, newDiskIO + (Math.random() - 0.5) * 3))
    
    let newMemoryUsage = rack.memoryUsage || (50 + Math.random() * 30)
    newMemoryUsage = Math.max(30, Math.min(85, newMemoryUsage + (Math.random() - 0.5) * 1))
    
    // Update additional datacenter metrics
    let newPUE = rack.pue || (1.2 + Math.random() * 0.3)
    newPUE = Math.max(1.0, Math.min(1.5, newPUE + (Math.random() - 0.5) * 0.02))
    
    let newCoolingEfficiency = rack.coolingEfficiency || (85 + Math.random() * 10)
    newCoolingEfficiency = Math.max(80, Math.min(98, newCoolingEfficiency + (Math.random() - 0.5) * 0.5))
    
    let newNetworkLatency = rack.networkLatency || (1 + Math.random() * 4)
    newNetworkLatency = Math.max(0.5, Math.min(10, newNetworkLatency + (Math.random() - 0.5) * 0.2))
    
    let newStorageCapacity = rack.storageCapacity || (60 + Math.random() * 30)
    newStorageCapacity = Math.max(50, Math.min(95, newStorageCapacity + (Math.random() - 0.5) * 0.5))
    
    let newErrorRate = rack.errorRate || (Math.random() * 0.1)
    newErrorRate = Math.max(0, Math.min(0.5, newErrorRate + (Math.random() - 0.5) * 0.01))
    
    let newFanSpeed = rack.fanSpeed || (2000 + Math.random() * 1000)
    // Fan speed increases if temperature is high
    if (newTemp > 80) {
      newFanSpeed = Math.min(3500, newFanSpeed + 50 + Math.random() * 100)
    } else {
      newFanSpeed = Math.max(1500, Math.min(3000, newFanSpeed + (Math.random() - 0.5) * 50))
    }
    
    let newPSUHealth = rack.psuHealth || (90 + Math.random() * 8)
    // PSU health degrades if power is high or if rack has crashed
    if (newPower > 75 || rack.crashed) {
      newPSUHealth = Math.max(70, newPSUHealth - 0.1 - Math.random() * 0.2)
    } else {
      newPSUHealth = Math.max(85, Math.min(98, newPSUHealth + (Math.random() - 0.5) * 0.1))
    }
    
    // Determine status based on thresholds - but limit to max 2 critical
    if (newTemp > 85 || newPower > 80) {
      // Only allow critical if we have less than 2 critical racks
      if (currentCritical < 2 || rack.status === 'critical') {
        newStatus = 'critical'
        criticalRackIds.add(rack.id)
      } else {
        // Cap at warning if we already have 2 critical
        newStatus = 'warning'
        criticalRackIds.delete(rack.id)
      }
    } else if (newTemp > 75 || newPower > 70) {
      newStatus = 'warning'
      criticalRackIds.delete(rack.id)
    } else {
      newStatus = 'ok'
      criticalRackIds.delete(rack.id)
      newIssueType = null
      rack.tempTrend = 0
      rack.powerTrend = 0
    }
    
    // CRASH SIMULATION - Occasionally racks crash and auto-create work orders
    let crashed = false
    let crashReason = null
    
    // Higher crash probability if rack is critical or has been running for a long time
    const crashProbability = rack.status === 'critical' ? 0.15 : 
                            rack.uptime > 25 ? 0.08 : 
                            rack.crashCount > 0 ? 0.12 : 0.03
    
    if (Math.random() < crashProbability && !rack.crashed && rack.status !== 'ok') {
      crashed = true
      crashReason = rack.issueType === 'cooling' ? 'Thermal shutdown' :
                   rack.issueType === 'overload' ? 'Power overload failure' :
                   rack.issueType === 'fan' ? 'Fan failure causing system crash' :
                   'System crash - unknown cause'
      
      // Auto-create work order for crash
      const ticketId = ticketCounter++
      const crashTicket = {
        id: ticketId,
        target: rack.rackId,
        issue: `CRASH: ${crashReason}`,
        description: `${rack.rackId} experienced a system crash. ${crashReason}. Immediate attention required.`,
        priority: 'high',
        status: 'open',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        autoGenerated: true,
        crashEvent: true
      }
      
      workOrders.push(crashTicket)
      rack.workOrderId = ticketId
      rack.crashed = true
      rack.crashCount = (rack.crashCount || 0) + 1
      rack.lastCrash = new Date().toISOString()
      rack.status = 'critical'
      
      // Log crash event
      crashHistory.push({
        rackId: rack.id,
        rackIdDisplay: rack.rackId,
        timestamp: new Date().toISOString(),
        reason: crashReason,
        ticketId: ticketId
      })
      
      alerts.push({
        id: alerts.length + 1,
        message: `${rack.rackId} CRASHED: ${crashReason}`,
        severity: 'critical',
        source: 'system',
        data: { rackId: rack.id, ticketId },
        timestamp: new Date().toISOString(),
        acknowledged: false
      })
      
      systemLogs.push({
        timestamp: new Date().toISOString(),
        level: 'critical',
        message: `${rack.rackId} crashed: ${crashReason}. Auto-created work order #${ticketId}`,
        source: 'system'
      })
    }
    
    // If rack was crashed but is now recovered (work order completed)
    if (rack.crashed && rack.workOrderId) {
      const workOrder = workOrders.find(wo => wo.id === rack.workOrderId)
      if (workOrder && workOrder.status === 'completed') {
        rack.crashed = false
        rack.status = 'ok'
      }
    }
    
    // Store sensor history for predictions
    const timestamp = Date.now()
    sensorHistory.temperature.push({ time: timestamp, value: newTemp, rack: rack.id })
    sensorHistory.power.push({ time: timestamp, value: newPower, rack: rack.id })
    if (sensorHistory.cpuUsage) {
      sensorHistory.cpuUsage.push({ time: timestamp, value: newCpuUsage, rack: rack.id })
    } else {
      sensorHistory.cpuUsage = [{ time: timestamp, value: newCpuUsage, rack: rack.id }]
    }
    if (sensorHistory.memoryUsage) {
      sensorHistory.memoryUsage.push({ time: timestamp, value: newMemoryUsage, rack: rack.id })
    } else {
      sensorHistory.memoryUsage = [{ time: timestamp, value: newMemoryUsage, rack: rack.id }]
    }
    
    // Keep only last 200 readings for better predictions
    if (sensorHistory.temperature.length > 200) {
      sensorHistory.temperature.shift()
      sensorHistory.power.shift()
      if (sensorHistory.cpuUsage) sensorHistory.cpuUsage.shift()
      if (sensorHistory.memoryUsage) sensorHistory.memoryUsage.shift()
    }
    
    return {
      ...rack,
      temp: Math.round(newTemp * 10) / 10, // One decimal place
      power: Math.round(newPower * 10) / 10,
      powerUsage: Math.round(newPower * 100) / 10000, // 0.0-1.0
      humidity: Math.round(newHumidity * 10) / 10,
      voltage: Math.round(newVoltage * 10) / 10,
      cpuUsage: Math.round(newCpuUsage * 10) / 10,
      networkTraffic: Math.round(newNetworkTraffic * 10) / 10,
      diskIO: Math.round(newDiskIO * 10) / 10,
      memoryUsage: Math.round(newMemoryUsage * 10) / 10,
      pue: Math.round(newPUE * 100) / 100,
      coolingEfficiency: Math.round(newCoolingEfficiency * 10) / 10,
      networkLatency: Math.round(newNetworkLatency * 10) / 10,
      storageCapacity: Math.round(newStorageCapacity * 10) / 10,
      errorRate: Math.round(newErrorRate * 1000) / 1000,
      fanSpeed: Math.round(newFanSpeed),
      psuHealth: Math.round(newPSUHealth * 10) / 10,
      status: newStatus,
      issueType: newIssueType,
      crashed: crashed || rack.crashed,
      lastUpdate: timestamp,
    }
  })
}, 3000) // Update every 3 seconds for real-time feel

// ==================== API ENDPOINTS ====================

// GET /api/sensors - Get sensor readings (live datacenter metrics)
app.get('/api/sensors', (req, res) => {
  const { zone, rack, type } = req.query
  
  let sensorData = racks.map(rack => ({
    rackId: rack.id,
    rackIdDisplay: rack.rackId,
    zone: rack.zone,
    temperature: rack.temp,
    power: rack.power,
    powerUsage: rack.powerUsage,
    humidity: rack.humidity,
    voltage: rack.voltage,
    cpuUsage: rack.cpuUsage,
    networkTraffic: rack.networkTraffic,
    diskIO: rack.diskIO,
    memoryUsage: rack.memoryUsage,
    status: rack.status,
    nodes: rack.nodes,
    uptime: rack.uptime,
    timestamp: new Date().toISOString(),
    lastUpdate: rack.lastUpdate || Date.now()
  }))
  
  // Filter by zone if provided
  if (zone) {
    sensorData = sensorData.filter(s => s.zone.toLowerCase().includes(zone.toLowerCase()))
  }
  
  // Filter by rack if provided
  if (rack) {
    sensorData = sensorData.filter(s => s.rackId.toString().includes(rack.toString()) || s.rackIdDisplay.toLowerCase().includes(rack.toLowerCase()))
  }
  
  // Filter by type if provided
  if (type) {
    sensorData = sensorData.map(s => ({
      rackId: s.rackId,
      rackIdDisplay: s.rackIdDisplay,
      zone: s.zone,
      [type]: s[type],
      timestamp: s.timestamp
    }))
  }
  
  res.json(sensorData)
})

// GET /api/sensors/history - Get sensor history
app.get('/api/sensors/history', (req, res) => {
  const { type, limit = 50 } = req.query
  const history = type ? sensorHistory[type] || [] : sensorHistory
  res.json(history.slice(-limit))
})

// GET /api/tickets - Get all tickets
app.get('/api/tickets', (req, res) => {
  const { status } = req.query
  let tickets = workOrders
  
  if (status) {
    tickets = tickets.filter(t => t.status === status)
  }
  
  res.json(tickets)
})

// POST /api/tickets - Create a new ticket
app.post('/api/tickets', (req, res) => {
  const { target, issue, priority = 'medium', description } = req.body
  const ticketId = ticketCounter++
  
  const ticket = {
    id: ticketId,
    target: target || 'Unknown',
    issue: issue || 'General maintenance',
    description: description || '',
    priority,
    status: 'open',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  
  workOrders.push(ticket)
  
  // Link ticket to rack
  const rackId = target.replace('Rack ', '')
  const rack = racks.find(r => r.id === parseInt(rackId) || r.rackId === target)
  if (rack) {
    rack.workOrderId = ticketId
  }
  
  // Log the action
  systemLogs.push({
    timestamp: new Date().toISOString(),
    level: 'info',
    message: `Ticket #${ticketId} created: ${issue} for ${target}`,
    source: 'api'
  })
  
  res.json(ticket)
})

// PATCH /api/tickets/:id - Update ticket status
app.patch('/api/tickets/:id', (req, res) => {
  const { id } = req.params
  const { status, notes } = req.body
  
  const ticket = workOrders.find(t => t.id === parseInt(id))
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' })
  }
  
  ticket.status = status || ticket.status
  ticket.notes = notes || ticket.notes
  ticket.updatedAt = new Date().toISOString()
  
  // If ticket is completed, update the associated rack status to OK
  if (status === 'completed' && ticket.target) {
    const rackId = ticket.target.replace('Rack ', '')
    const rack = racks.find(r => r.id === parseInt(rackId) || r.rackId === ticket.target)
    if (rack) {
      rack.status = 'ok'
      rack.workOrderId = null
      rack.issueType = null
      rack.temp = Math.max(55, Math.min(75, rack.temp - 10)) // Cool down
      rack.power = Math.max(30, Math.min(60, rack.power - 5))
      criticalRackIds.delete(rack.id)
      
      systemLogs.push({
        timestamp: new Date().toISOString(),
        level: 'info',
        message: `Rack ${rackId} returned to OK status after work order completion`,
        source: 'api'
      })
    }
  }
  
  systemLogs.push({
    timestamp: new Date().toISOString(),
    level: 'info',
    message: `Ticket #${id} updated to ${status}`,
    source: 'api'
  })
  
  res.json(ticket)
})

// GET /api/alerts - Get alerts
app.get('/api/alerts', (req, res) => {
  const { severity, limit = 50 } = req.query
  let filteredAlerts = alerts
  
  if (severity) {
    filteredAlerts = filteredAlerts.filter(a => a.severity === severity)
  }
  
  res.json(filteredAlerts.slice(-limit))
})

// POST /api/alerts - Create an alert
app.post('/api/alerts', (req, res) => {
  const { message, severity = 'info', source, data } = req.body
  
  const alert = {
    id: alerts.length + 1,
    message,
    severity, // 'info', 'warning', 'critical'
    source: source || 'system',
    data: data || {},
    timestamp: new Date().toISOString(),
    acknowledged: false
  }
  
  alerts.push(alert)
  
  // Also log it
  systemLogs.push({
    timestamp: new Date().toISOString(),
    level: severity,
    message,
    source: source || 'system'
  })
  
  res.json(alert)
})

// GET /api/logs - Get system logs
app.get('/api/logs', (req, res) => {
  const { level, limit = 100 } = req.query
  let filteredLogs = systemLogs
  
  if (level) {
    filteredLogs = filteredLogs.filter(l => l.level === level)
  }
  
  res.json(filteredLogs.slice(-limit))
})

// POST /api/agent/execute - Execute OpsGPT agent
app.post('/api/agent/execute', async (req, res) => {
  const { command, reasoning } = req.body
  
  try {
    // Use OpsGPT for intelligent conversational responses
    const { executeOpsGPT } = await import('./agents/opsGPT.js')
    // Pass context with mutable references
    const context = { 
      racks, 
      workOrders, 
      alerts, 
      ticketCounter,
      systemLogs 
    }
    const result = await executeOpsGPT(command, context)
    
    res.json(result)
  } catch (error) {
    console.error('OpsGPT execution error:', error)
    res.status(500).json({ 
      error: 'OpsGPT execution failed',
      message: error.message,
      steps: []
    })
  }
})

// Legacy command endpoint (for backward compatibility)
app.post('/api/command', (req, res) => {
  const { command } = req.body
  const lowerCommand = command.toLowerCase().trim()

  // Overheating detection
  if (lowerCommand.includes('overheat') || lowerCommand.includes('overheating')) {
    const rackMatch = command.match(/rack\s*(\d+)/i) || command.match(/r\s*(\d+)/i)
    const rackNumber = rackMatch ? rackMatch[1] : '12'
    
    return res.json({
      action: 'overheating',
      message: `Found overheating servers in Rack ${rackNumber}. Temperature: 82°C (Critical)`,
      data: {
        title: `⚠️ Overheating Detected`,
        status: `Rack ${rackNumber} - Critical`,
        message: `Temperature exceeds safe operating limits. Immediate attention required.`,
        racks: [`Rack ${rackNumber}`],
      },
    })
  }

  // Create ticket
  if (lowerCommand.includes('ticket') || lowerCommand.includes('log') || lowerCommand.includes('create')) {
    const rackMatch = command.match(/rack\s*(\d+)/i) || command.match(/r\s*(\d+)/i)
    const nodeMatch = command.match(/node\s*(\w+)/i) || command.match(/n\s*(\w+)/i)
    const issueMatch = command.match(/fan|temperature|power|vibration|repair|issue/i)
    
    const target = rackMatch ? `Rack ${rackMatch[1]}` : nodeMatch ? `Node ${nodeMatch[1]}` : 'Rack 12'
    const issue = issueMatch ? issueMatch[0] : 'general maintenance'
    const ticketId = ticketCounter++

    const ticket = {
      id: ticketId,
      target,
      issue,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    workOrders.push(ticket)

    return res.json({
      action: 'create_ticket',
      message: `Work order #${ticketId} created for ${target}: ${issue}`,
      data: {
        title: `🧾 Ticket Created`,
        status: `#${ticketId} - ${target}`,
        message: `${issue.charAt(0).toUpperCase() + issue.slice(1)} issue logged for ${target}`,
        ticket_id: ticketId,
        target,
        issue,
      },
    })
  }

  // Summary
  if (lowerCommand.includes('summary') || lowerCommand.includes('summarize') || lowerCommand.includes('shift')) {
    const pendingTickets = workOrders.filter((o) => o.status === 'pending').length
    const completedTickets = workOrders.filter((o) => o.status === 'completed').length

    return res.json({
      action: 'summary',
      message: `Shift Summary: ${pendingTickets} pending tickets, ${completedTickets} completed`,
      data: {
        title: `📊 Shift Summary`,
        status: 'Last 8 hours',
        message: `${pendingTickets} pending work orders, ${completedTickets} completed tasks.`,
        pending: pendingTickets,
        completed: completedTickets,
      },
    })
  }

  // Default
  return res.json({
    action: 'general',
    message: 'Command received. How can I assist you?',
    data: {
      title: '✅ Command Acknowledged',
      status: 'Ready',
      message: 'I can help with rack status, work orders, summaries, and more.',
    },
  })
})

// GET /api/work-orders
app.get('/api/work-orders', (req, res) => {
  res.json(workOrders)
})

// GET /api/racks - Get all racks with live metrics
app.get('/api/racks', (req, res) => {
  // Return racks with all live metrics including predictions
  const racksWithMetrics = racks.map(rack => {
    const predictions = getRackPredictions(rack.id)
    return {
      ...rack,
      // Ensure all metrics are included
      humidity: rack.humidity || 45 + Math.random() * 10,
      voltage: rack.voltage || 208 + (Math.random() - 0.5) * 2,
      cpuUsage: rack.cpuUsage || 40 + Math.random() * 30,
      networkTraffic: rack.networkTraffic || Math.random() * 80,
      diskIO: rack.diskIO || Math.random() * 60,
      memoryUsage: rack.memoryUsage || 50 + Math.random() * 30,
      pue: rack.pue || (1.2 + Math.random() * 0.3),
      coolingEfficiency: rack.coolingEfficiency || (85 + Math.random() * 10),
      redundancy: rack.redundancy || (Math.random() > 0.3 ? 'active-active' : 'active-passive'),
      networkLatency: rack.networkLatency || (1 + Math.random() * 4),
      storageCapacity: rack.storageCapacity || (60 + Math.random() * 30),
      errorRate: rack.errorRate || (Math.random() * 0.1),
      fanSpeed: rack.fanSpeed || (2000 + Math.random() * 1000),
      psuHealth: rack.psuHealth || (90 + Math.random() * 8),
      crashed: rack.crashed || false,
      crashCount: rack.crashCount || 0,
      lastCrash: rack.lastCrash || null,
      predictions, // Include predictions
      lastUpdate: rack.lastUpdate || Date.now()
    }
  })
  res.json(racksWithMetrics)
})

// GET /api/racks/:id - Get single rack
app.get('/api/racks/:id', (req, res) => {
  const rackId = req.params.id
  const rack = racks.find(r => r.id === parseInt(rackId) || r.rackId === rackId || (r.rackId && r.rackId.replace('Rack ', '') === rackId))
  if (!rack) {
    return res.status(404).json({ error: 'Rack not found' })
  }
  res.json(rack)
})

// GET /api/predictions/:rackId - Get predictions for a specific rack
app.get('/api/predictions/:rackId', (req, res) => {
  const rackId = parseInt(req.params.rackId)
  const rack = racks.find(r => r.id === rackId)
  
  if (!rack) {
    return res.status(404).json({ error: 'Rack not found' })
  }
  
  const predictions = getRackPredictions(rackId)
  res.json({
    rackId: rack.rackId,
    predictions,
    timestamp: new Date().toISOString()
  })
})

// GET /api/predictions - Get predictions for all racks
app.get('/api/predictions', (req, res) => {
  const allPredictions = racks.map(rack => ({
    rackId: rack.id,
    rackIdDisplay: rack.rackId,
    predictions: getRackPredictions(rack.id),
    currentStatus: rack.status,
    timestamp: new Date().toISOString()
  }))
  
  res.json(allPredictions)
})

// GET /api/crashes - Get crash history
app.get('/api/crashes', (req, res) => {
  const { limit = 50 } = req.query
  res.json(crashHistory.slice(-limit))
})

app.listen(PORT, () => {
  console.log(`🚀 DataDash API running on http://localhost:${PORT}`)
  console.log(`📊 Simulating ${racks.length} racks with live telemetry (updates every 3s)`)
  console.log(`🔮 Predictive analytics enabled - forecasting future metrics`)
  console.log(`💥 Crash simulation active - auto-creating work orders on failures`)
  console.log(`🤖 AI Agent ready for multi-step workflows`)
  console.log(`\nAvailable endpoints:`)
  console.log(`  GET  /api/sensors - Get live sensor readings`)
  console.log(`  GET  /api/racks - Get all racks with metrics`)
  console.log(`  GET  /api/tickets - Get work tickets`)
  console.log(`  POST /api/tickets - Create ticket`)
  console.log(`  GET  /api/alerts - Get alerts`)
  console.log(`  POST /api/alerts - Create alert`)
  console.log(`  GET  /api/logs - Get system logs`)
  console.log(`  POST /api/agent/execute - Execute AI workflow`)
})
