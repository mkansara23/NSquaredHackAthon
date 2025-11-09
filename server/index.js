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

// Sensor data storage
let sensorHistory = {
  temperature: [],
  power: [],
  humidity: [],
  voltage: []
}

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
    uptime,
    status: 'ok',
    acknowledged: false,
    workOrderId: null,
    nodes: Math.floor(Math.random() * 8) + 4,
    lastMaintenance: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
    technician: ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Lee'][Math.floor(Math.random() * 4)],
    // Track trends for realistic simulation
    tempTrend: 0, // -1 (cooling), 0 (stable), 1 (heating)
    powerTrend: 0,
    issueType: null, // 'cooling', 'overload', 'fan', null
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
    
    // Store sensor history
    const timestamp = Date.now()
    sensorHistory.temperature.push({ time: timestamp, value: newTemp, rack: rack.id })
    sensorHistory.power.push({ time: timestamp, value: newPower, rack: rack.id })
    
    // Keep only last 100 readings
    if (sensorHistory.temperature.length > 100) {
      sensorHistory.temperature.shift()
      sensorHistory.power.shift()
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
      status: newStatus,
      issueType: newIssueType,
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
  // Return racks with all live metrics
  const racksWithMetrics = racks.map(rack => ({
    ...rack,
    // Ensure all metrics are included
    humidity: rack.humidity || 45 + Math.random() * 10,
    voltage: rack.voltage || 208 + (Math.random() - 0.5) * 2,
    cpuUsage: rack.cpuUsage || 40 + Math.random() * 30,
    networkTraffic: rack.networkTraffic || Math.random() * 80,
    diskIO: rack.diskIO || Math.random() * 60,
    memoryUsage: rack.memoryUsage || 50 + Math.random() * 30,
    lastUpdate: rack.lastUpdate || Date.now()
  }))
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

app.listen(PORT, () => {
  console.log(`🚀 NMC² OpsMind API running on http://localhost:${PORT}`)
  console.log(`📊 Simulating ${racks.length} racks with live telemetry (updates every 3s)`)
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
