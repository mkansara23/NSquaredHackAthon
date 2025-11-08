import express from 'express'
import cors from 'cors'

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

// Mock work orders
let workOrders = []
let ticketCounter = 100

// Generate mock rack data (20 racks for 4x5 grid)
function generateRack(rackNumber) {
  const temp = 55 + Math.random() * 35 // 55-90°C
  const power = 30 + Math.random() * 50 // 30-80%
  const uptime = Math.floor(Math.random() * 30) + 1 // 1-30 days
  
  let status = 'ok'
  if (temp > 85) {
    status = 'critical'
  } else if (temp > 75 || power > 70) {
    status = 'warning'
  }

  return {
    id: `Rack ${rackNumber}`,
    rackId: `Rack ${rackNumber}`,
    temp: Math.round(temp),
    power: Math.round(power),
    uptime,
    status,
    nodes: Math.floor(Math.random() * 8) + 4,
    lastMaintenance: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
    technician: ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Lee'][Math.floor(Math.random() * 4)],
  }
}

// Initialize racks
let racks = []
for (let i = 1; i <= 20; i++) {
  racks.push(generateRack(i))
}

// Simulate telemetry updates every 12 seconds
setInterval(() => {
  racks = racks.map((rack) => {
    const tempChange = (Math.random() - 0.5) * 4
    const powerChange = (Math.random() - 0.5) * 5
    
    let newTemp = Math.max(55, Math.min(90, rack.temp + tempChange))
    let newPower = Math.max(30, Math.min(80, rack.power + powerChange))
    
    let status = 'ok'
    if (newTemp > 85) {
      status = 'critical'
    } else if (newTemp > 75 || newPower > 70) {
      status = 'warning'
    }
    
    return {
      ...rack,
      temp: Math.round(newTemp),
      power: Math.round(newPower),
      status,
    }
  })
}, 12000)

// Parse command endpoint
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

// Get work orders
app.get('/api/work-orders', (req, res) => {
  res.json(workOrders)
})

// Get all racks
app.get('/api/racks', (req, res) => {
  res.json(racks)
})

// Get single rack
app.get('/api/racks/:id', (req, res) => {
  const rackId = req.params.id
  const rack = racks.find((r) => (r.id || r.rackId) === rackId)
  if (!rack) {
    return res.status(404).json({ error: 'Rack not found' })
  }
  res.json(rack)
})

app.listen(PORT, () => {
  console.log(`🚀 Command Center GPT API running on http://localhost:${PORT}`)
  console.log(`📊 Simulating ${racks.length} racks with live telemetry (updates every 12s)`)
})
