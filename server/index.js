import express from 'express'
import cors from 'cors'
import si from 'systeminformation'
import { createServer } from 'http'
import { Server } from 'socket.io'

const app = express()
const server = createServer(app)
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
})

const PORT = 3001

app.use(cors())
app.use(express.json())

// Import new systems
import { orchestrateAgents, getSharedContext, addToContext } from './agents/multiAgentSystem.js'
import { addDataPoint, predictTimeToCritical, generateProactiveAlert } from './utils/predictiveModel.js'
import { getTechnicians, assignWorkOrder, completeWorkOrder, updateTechnicianWorkload } from './utils/technicianManager.js'
import { recordEvent, getRecentIncidents, getPlaybackData, formatTimelineForPlayback } from './utils/incidentPlayback.js'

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

// Multi-site datacenter support
const sites = [
  { id: 'dallas', name: 'Dallas Data Center', location: { lat: 32.77, lon: -96.79 }, timezone: 'America/Chicago' },
  { id: 'singapore', name: 'Singapore Data Center', location: { lat: 1.29, lon: 103.85 }, timezone: 'Asia/Singapore' },
  { id: 'frankfurt', name: 'Frankfurt Data Center', location: { lat: 50.11, lon: 8.68 }, timezone: 'Europe/Berlin' },
  { id: 'tokyo', name: 'Tokyo Data Center', location: { lat: 35.68, lon: 139.69 }, timezone: 'Asia/Tokyo' }
]

// Current active site (default to Dallas)
let currentSite = 'dallas'

// Site-specific rack data
const siteRacks = {
  dallas: [],
  singapore: [],
  frankfurt: [],
  tokyo: []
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
    // Additional important datacenter metrics
    pue: 1.2 + Math.random() * 0.3, // Power Usage Effectiveness (1.0-1.5)
    coolingEfficiency: 85 + Math.random() * 10, // 85-95%
    redundancy: Math.random() > 0.3 ? 'active-active' : 'active-passive', // Redundancy status
    networkLatency: 1 + Math.random() * 4, // 1-5ms
    storageCapacity: 60 + Math.random() * 30, // 60-90% used
    errorRate: Math.random() * 0.1, // 0-0.1% error rate
    fanSpeed: 2000 + Math.random() * 1000, // 2000-3000 RPM
    psuHealth: 90 + Math.random() * 8, // 90-98% PSU health
    
    // Power Capacity vs Utilization
    powerCapacity: 10 + Math.random() * 5, // 10-15 kW max capacity per rack
    powerUtilization: 0, // Will be calculated as (power / 100) * powerCapacity
    
    // Delta T (Temperature Difference) - Inlet vs Exhaust
    inletTemp: 20 + Math.random() * 5, // 20-25°C inlet (cool air coming in)
    exhaustTemp: 0, // Will be calculated based on temp and delta T
    deltaT: 0, // Will be calculated as exhaustTemp - inletTemp
    
    // Equipment Utilization / Load Percentage
    gpuUtilization: 30 + Math.random() * 40, // 30-70% GPU usage
    rackLoadPercentage: 0, // Will be calculated as composite of CPU, memory, GPU
    
    // Cooling Efficiency Index (CFM per kW or airflow to heat removal ratio)
    airflowCFM: 1000 + Math.random() * 500, // 1000-1500 CFM
    coolingEfficiencyIndex: 0, // Will be calculated as airflowCFM / (powerCapacity * 0.1)
    
    // Sustainability Metrics
    cue: 0, // Carbon Usage Effectiveness - will be calculated
    wue: 0, // Water Usage Effectiveness - will be calculated
    
    // Health/Risk Score (0-100, higher is better)
    healthScore: 100,
    riskScore: 0, // 0-100, higher is worse
    
    // Time-to-Failure Prediction
    hoursToMaintenance: 0, // Hours until next maintenance needed
    hoursToFailure: null, // Predicted hours until potential failure
    trendAlerts: [], // Array of trend-based alerts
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

// Initialize racks with simulated data for each site
sites.forEach(site => {
  const siteRackList = []
  for (let i = 1; i <= 20; i++) {
    const rack = generateRack(i)
    rack.siteId = site.id
    rack.siteName = site.name
    siteRackList.push(rack)
  }
  siteRacks[site.id] = siteRackList
})

// Default to Dallas racks
let racks = siteRacks.dallas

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

// Calculate Health/Risk Score for a rack
function calculateHealthScore(rack) {
  let healthScore = 100
  let riskScore = 0
  
  // Temperature factor (optimal: 65-75°C)
  if (rack.temp > 85) {
    healthScore -= 30
    riskScore += 40
  } else if (rack.temp > 75) {
    healthScore -= 15
    riskScore += 20
  } else if (rack.temp < 55) {
    healthScore -= 5
    riskScore += 5
  }
  
  // Power factor (optimal: 50-70%)
  if (rack.power > 80) {
    healthScore -= 25
    riskScore += 35
  } else if (rack.power > 70) {
    healthScore -= 10
    riskScore += 15
  } else if (rack.power < 30) {
    healthScore -= 5 // Under-utilized
    riskScore += 2
  }
  
  // PSU Health factor
  if (rack.psuHealth < 80) {
    healthScore -= 20
    riskScore += 30
  } else if (rack.psuHealth < 90) {
    healthScore -= 10
    riskScore += 15
  }
  
  // Delta T factor (optimal: 10-20°C)
  if (rack.deltaT > 25) {
    healthScore -= 15
    riskScore += 20
  } else if (rack.deltaT < 5) {
    healthScore -= 10
    riskScore += 15
  }
  
  // Crash history factor
  if (rack.crashCount > 2) {
    healthScore -= 20
    riskScore += 25
  } else if (rack.crashCount > 0) {
    healthScore -= 10
    riskScore += 15
  }
  
  // Uptime factor (very old racks are riskier)
  if (rack.uptime > 25) {
    healthScore -= 5
    riskScore += 10
  }
  
  // Error rate factor
  if (rack.errorRate > 0.3) {
    healthScore -= 15
    riskScore += 20
  } else if (rack.errorRate > 0.1) {
    healthScore -= 5
    riskScore += 10
  }
  
  // Ensure scores are within bounds
  healthScore = Math.max(0, Math.min(100, healthScore))
  riskScore = Math.max(0, Math.min(100, riskScore))
  
  return { healthScore, riskScore }
}

// Calculate time-to-failure prediction
function calculateTimeToFailure(rack, predictions) {
  const alerts = []
  let hoursToFailure = null
  
  // Check temperature trend
  if (predictions?.temperature && predictions.temperature.trend === 'increasing') {
    const currentTemp = rack.temp
    const predictedTemp = predictions.temperature.value
    
    if (predictedTemp > 85) {
      // Estimate hours until critical (assuming linear progression)
      const tempIncrease = predictedTemp - currentTemp
      const tempToCritical = 85 - currentTemp
      if (tempIncrease > 0 && tempToCritical > 0) {
        const hours = (tempToCritical / tempIncrease) * (5 / 60) // Convert 5 min prediction to hours
        hoursToFailure = Math.min(hoursToFailure || hours, hours)
        alerts.push({
          type: 'temperature',
          message: `Temperature trending upward. Critical threshold in ~${Math.round(hours * 10) / 10} hours`,
          severity: 'warning',
          hours: hours
        })
      }
    }
  }
  
  // Check power trend
  if (predictions?.power && predictions.power.trend === 'increasing') {
    const currentPower = rack.power
    const predictedPower = predictions.power.value
    
    if (predictedPower > 80) {
      const powerIncrease = predictedPower - currentPower
      const powerToCritical = 80 - currentPower
      if (powerIncrease > 0 && powerToCritical > 0) {
        const hours = (powerToCritical / powerIncrease) * (5 / 60)
        hoursToFailure = Math.min(hoursToFailure || hours, hours)
        alerts.push({
          type: 'power',
          message: `Power draw trending upward. Critical threshold in ~${Math.round(hours * 10) / 10} hours`,
          severity: 'warning',
          hours: hours
        })
      }
    }
  }
  
  // Check PSU health degradation
  if (rack.psuHealth < 85) {
    const degradationRate = 0.2 // % per hour (simulated)
    const hoursToCritical = (85 - rack.psuHealth) / degradationRate
    hoursToFailure = Math.min(hoursToFailure || hoursToCritical, hoursToCritical)
    alerts.push({
      type: 'psu',
      message: `PSU health degrading. Critical threshold in ~${Math.round(hoursToCritical)} hours`,
      severity: 'warning',
      hours: hoursToCritical
    })
  }
  
  // Calculate hours to maintenance based on last maintenance
  const daysSinceMaintenance = (Date.now() - new Date(rack.lastMaintenance).getTime()) / (1000 * 60 * 60 * 24)
  const recommendedMaintenanceInterval = 90 // days
  const hoursToMaintenance = Math.max(0, (recommendedMaintenanceInterval - daysSinceMaintenance) * 24)
  
  return { hoursToFailure, hoursToMaintenance, trendAlerts: alerts }
}

// Cache for ambient temperature (update every 5 minutes)
let ambientTempCache = { temp: 25, timestamp: 0 } // Default 25°C

// Fetch ambient temperature from Open-Meteo API
async function fetchAmbientTemperature() {
  const now = Date.now()
  // Cache for 5 minutes
  if (ambientTempCache.timestamp > now - 300000) {
    return ambientTempCache.temp
  }
  
  try {
    const response = await fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=32.77&longitude=-96.79&current=temperature_2m'
    )
    const data = await response.json()
    const ambient = data.current?.temperature_2m || 25 // Fallback to 25°C
    ambientTempCache = { temp: ambient, timestamp: now }
    return ambient
  } catch (error) {
    console.error('Error fetching ambient temperature:', error)
    return ambientTempCache.temp // Use cached value on error
  }
}

// Realistic rack simulation using REAL system data
// Update more frequently for real-time feel (every 3 seconds)
setInterval(async () => {
  const currentCritical = racks.filter(r => r.status === 'critical' && !r.acknowledged).length
  
  // Fetch real system data
  let systemData = null
  let ambientTemp = 25
  
  try {
    // Fetch system information
    const [cpuLoad, cpuTemp, mem, fsSize] = await Promise.all([
      si.currentLoad().catch(() => ({ currentLoad: 50 })),
      si.cpuTemperature().catch(() => ({ main: 50 })),
      si.mem().catch(() => ({ total: 8589934592, active: 4294967296 })),
      si.fsSize().catch(() => ([{ used: 500, size: 1000 }]))
    ])
    
    systemData = {
      cpuLoad: cpuLoad.currentLoad || 50,
      cpuTemp: cpuTemp.main || 50,
      memTotal: mem.total || 8589934592,
      memActive: mem.active || 4294967296,
      diskUsed: fsSize[0]?.used || 500,
      diskSize: fsSize[0]?.size || 1000
    }
    
    // Fetch ambient temperature
    ambientTemp = await fetchAmbientTemperature()
  } catch (error) {
    console.error('Error fetching system data:', error)
    // Use fallback values
    systemData = {
      cpuLoad: 50,
      cpuTemp: 50,
      memTotal: 8589934592,
      memActive: 4294967296,
      diskUsed: 500,
      diskSize: 1000
    }
  }
  
  racks = racks.map((rack, index) => {
    // If rack has a completed work order, return to OK
    if (rack.workOrderId) {
      const workOrder = workOrders.find(wo => wo.id === rack.workOrderId)
      if (workOrder && workOrder.status === 'completed') {
        // Reset to normal operating values after work order completion
        const baseRackTemp = systemData ? 
          (systemData.cpuTemp + (ambientTemp - 25) * 0.3) : 70
        const basePower = systemData ? systemData.cpuLoad : 50
        
        // Update technician workload
        if (workOrder.assignedToId) {
          completeWorkOrder(workOrder.assignedToId)
        }
        
        // Record completion event
        recordEvent(rack.id, 'work_order_completed', {
          workOrderId: workOrder.id,
          technician: workOrder.assignedTo,
          rackId: rack.rackId,
          status: 'completed'
        })
        
        return {
          ...rack,
          status: 'ok',
          temp: Math.max(55, Math.min(75, baseRackTemp)),
          power: Math.max(30, Math.min(60, basePower)),
          workOrderId: null,
          acknowledged: false,
          issueType: null,
          tempTrend: 0,
          powerTrend: 0,
          lastUpdate: Date.now(),
        }
      }
    }
    
    // Skip updates if rack is acknowledged (work order created but not completed)
    if (rack.acknowledged && rack.workOrderId) {
      const workOrder = workOrders.find(wo => wo.id === rack.workOrderId)
      if (workOrder && workOrder.status !== 'completed') {
        // Keep current values but update timestamp
        return {
          ...rack,
          lastUpdate: Date.now()
        }
      }
    }
    
    // Calculate REAL rack metrics from system data
    // Add variation per rack (simulate different rack loads)
    const rackVariation = 0.8 + (index % 5) * 0.1 // 0.8 to 1.2 multiplier
    const rackOffset = (index % 3) - 1 // -1, 0, or 1
    
    // Calculate rack temperature: CPU temp + ambient influence
    // Convert to Fahrenheit for threshold checking (as per requirements)
    const baseRackTempC = systemData.cpuTemp + (ambientTemp - 25) * 0.3
    const rackTempC = baseRackTempC + rackOffset * 2 + (Math.random() - 0.5) * 1 // Small variation
    const rackTempF = (rackTempC * 9/5) + 32 // Convert to Fahrenheit
    
    // Calculate power usage from CPU load
    const basePower = systemData.cpuLoad * rackVariation
    const newPower = Math.max(20, Math.min(95, basePower + rackOffset * 5 + (Math.random() - 0.5) * 2))
    
    // Calculate memory usage
    const memUsagePercent = (systemData.memActive / systemData.memTotal) * 100
    const newMemoryUsage = Math.max(30, Math.min(90, memUsagePercent * rackVariation + (Math.random() - 0.5) * 2))
    
    // Calculate CPU usage
    const newCpuUsage = Math.max(20, Math.min(95, systemData.cpuLoad * rackVariation + (Math.random() - 0.5) * 2))
    
    // Determine status based on REAL thresholds (in Fahrenheit)
    // OK → rackTemp ≤ 80°F, Warning → 80°F < rackTemp ≤ 90°F, Critical → rackTemp > 90°F
    let newStatus = rack.status
    let newIssueType = rack.issueType
    
    // Only allow status changes if rack is not acknowledged
    if (!rack.acknowledged) {
      if (rackTempF > 90) {
        // Critical threshold
        if (currentCritical < 2 || rack.status === 'critical') {
          newStatus = 'critical'
          if (!rack.issueType) {
            newIssueType = 'cooling'
            rack.tempTrend = 1
          }
        } else {
          // Cap at warning if we already have 2 critical
          newStatus = 'warning'
        }
      } else if (rackTempF > 80) {
        // Warning threshold
        newStatus = 'warning'
        if (!rack.issueType && rack.status === 'ok') {
          newIssueType = 'cooling'
          rack.tempTrend = 1
        }
      } else {
        // OK status
        newStatus = 'ok'
        newIssueType = null
        rack.tempTrend = 0
        rack.powerTrend = 0
      }
    }
    
    // Use rackTempC for display (convert back to Celsius for consistency)
    const newTemp = rackTempC
    
    // Add to predictive model history
    addDataPoint(rack.id, {
      temp: newTemp,
      power: newPower,
      status: newStatus,
      cpuUsage: newCpuUsage,
      memoryUsage: newMemoryUsage
    })
    
    // Get predictive failure alert
    const prediction = predictTimeToCritical(rack.id, {
      temp: newTemp,
      power: newPower,
      status: newStatus,
      cpuUsage: newCpuUsage,
      memoryUsage: newMemoryUsage
    })
    
    let proactiveAlert = null
    if (prediction?.overall) {
      proactiveAlert = generateProactiveAlert(rack.rackId, prediction)
      if (proactiveAlert) {
        alerts.push({
          id: alerts.length + 1,
          message: proactiveAlert.message,
          severity: proactiveAlert.severity,
          source: 'Predictive Model',
          data: { rackId: rack.id, prediction },
          timestamp: new Date().toISOString(),
          acknowledged: false
        })
      }
    }
    
    // Update other metrics with realistic variations (some based on real data)
    let newHumidity = rack.humidity || (45 + Math.random() * 10)
    newHumidity = Math.max(40, Math.min(60, newHumidity + (Math.random() - 0.5) * 0.5))
    
    let newVoltage = rack.voltage || 208
    newVoltage = Math.max(207, Math.min(209, newVoltage + (Math.random() - 0.5) * 0.1))
    
    // Network traffic and disk I/O can vary
    let newNetworkTraffic = rack.networkTraffic || (Math.random() * 80)
    newNetworkTraffic = Math.max(0, Math.min(100, newNetworkTraffic + (Math.random() - 0.5) * 5))
    
    // Disk I/O based on actual disk usage
    const diskUsagePercent = systemData ? (systemData.diskUsed / systemData.diskSize) * 100 : 50
    let newDiskIO = Math.max(0, Math.min(80, diskUsagePercent * 0.8 + (Math.random() - 0.5) * 3))
    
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
    
    // Calculate Power Capacity vs Utilization
    const powerCapacity = rack.powerCapacity || (10 + Math.random() * 5)
    const powerUtilization = (newPower / 100) * powerCapacity // Actual kW used
    const powerUtilizationPercent = (powerUtilization / powerCapacity) * 100 // % of capacity
    
    // Calculate Delta T (Temperature Difference)
    const inletTemp = rack.inletTemp || (20 + Math.random() * 5)
    // Exhaust temp is higher than inlet, delta T typically 10-25°C
    const deltaT = Math.max(5, Math.min(30, (newTemp - inletTemp) * 0.8 + 10 + Math.random() * 5))
    const exhaustTemp = inletTemp + deltaT
    
    // Calculate Equipment Utilization / Load Percentage
    const gpuUtilization = rack.gpuUtilization || (30 + Math.random() * 40)
    // Composite rack load: average of CPU, memory, GPU
    const rackLoadPercentage = (newCpuUsage + newMemoryUsage + gpuUtilization) / 3
    
    // Calculate Cooling Efficiency Index
    const airflowCFM = rack.airflowCFM || (1000 + Math.random() * 500)
    const heatRemovalKW = (newTemp - inletTemp) * 0.1 // Simplified heat removal calculation
    const coolingEfficiencyIndex = heatRemovalKW > 0 ? airflowCFM / (heatRemovalKW * 10) : 0
    
    // Calculate Sustainability Metrics
    // CUE (Carbon Usage Effectiveness) = Total CO2 emissions / IT energy consumption
    // Simplified: PUE * carbon factor (kg CO2 per kWh)
    const carbonFactor = 0.5 // kg CO2 per kWh (varies by region)
    const cue = newPUE * carbonFactor
    
    // WUE (Water Usage Effectiveness) = Annual water usage / IT energy consumption
    // Simplified: cooling water usage factor
    const waterFactor = 0.001 // L per kWh (simplified)
    const wue = newPUE * waterFactor
    
    // Calculate Health/Risk Score
    const tempRack = { ...rack, temp: newTemp, power: newPower, psuHealth: newPSUHealth, deltaT, errorRate: newErrorRate, crashCount: rack.crashCount || 0, uptime: rack.uptime }
    const { healthScore, riskScore } = calculateHealthScore(tempRack)
    
    // Get predictions for time-to-failure calculation
    const predictions = getRackPredictions(rack.id)
    const { hoursToFailure, hoursToMaintenance, trendAlerts } = calculateTimeToFailure(tempRack, predictions)
    
    // Track previous status to detect status changes (before new status is calculated)
    const previousStatus = rack.status
    
    // Update critical rack tracking based on new status
    if (newStatus === 'critical') {
      criticalRackIds.add(rack.id)
    } else {
      criticalRackIds.delete(rack.id)
    }
    
    // AUTO-CREATE WORK ORDERS when status changes to critical or warning
    // Only create if status changed AND rack doesn't already have an open work order AND not acknowledged
    if ((newStatus === 'critical' || newStatus === 'warning') && 
        previousStatus !== newStatus && 
        !rack.workOrderId &&
        !rack.acknowledged) {
      
      // Determine issue description based on metrics (using Fahrenheit for display)
      let issueDescription = ''
      let priority = newStatus === 'critical' ? 'high' : 'medium'
      const rackTempFDisplay = (newTemp * 9/5) + 32 // Convert to Fahrenheit for display
      
      if (rackTempFDisplay > 90) {
        issueDescription = `CRITICAL: High temperature detected (${rackTempFDisplay.toFixed(1)}°F / ${newTemp.toFixed(1)}°C). Immediate cooling intervention required.`
      } else if (newPower > 80) {
        issueDescription = `CRITICAL: Power overload detected (${newPower.toFixed(1)}%). Power capacity exceeded.`
      } else if (rackTempFDisplay > 80) {
        issueDescription = `WARNING: Elevated temperature (${rackTempFDisplay.toFixed(1)}°F / ${newTemp.toFixed(1)}°C). Monitor and check cooling system.`
      } else if (newPower > 70) {
        issueDescription = `WARNING: High power draw (${newPower.toFixed(1)}%). Approaching capacity limits.`
      } else if (rack.issueType === 'cooling') {
        issueDescription = `WARNING: Cooling system issue detected. Temperature rising (${rackTempFDisplay.toFixed(1)}°F).`
      } else if (rack.issueType === 'overload') {
        issueDescription = `WARNING: Power overload condition. Load management required.`
      } else if (rack.issueType === 'fan') {
        issueDescription = `WARNING: Fan failure detected. Cooling efficiency compromised.`
      } else {
        issueDescription = `${newStatus.toUpperCase()}: ${rack.rackId} entered ${newStatus} state. Temperature: ${rackTempFDisplay.toFixed(1)}°F. Investigation required.`
      }
      
      // Auto-create work order
      const ticketId = ticketCounter++
      const autoTicket = {
        id: ticketId,
        target: rack.rackId,
        issue: `${newStatus.toUpperCase()}: ${rack.issueType || 'System Alert'}`,
        description: issueDescription,
        priority: priority,
        status: 'open',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        autoGenerated: true,
        statusChange: true,
        previousStatus: previousStatus,
        newStatus: newStatus
      }
      
      workOrders.push(autoTicket)
      rack.workOrderId = ticketId
      rack.acknowledged = true // Mark as acknowledged when work order is created
      
      // Auto-assign technician
      const assignedTech = assignWorkOrder(autoTicket, rack.issueType || 'general', rack.siteId || 'dallas')
      if (assignedTech) {
        autoTicket.assignedTo = assignedTech.name
        autoTicket.assignedToId = assignedTech.id
        autoTicket.updatedAt = new Date().toISOString()
        
        // Record incident event
        recordEvent(rack.id, 'technician_assigned', {
          workOrderId: ticketId,
          technician: assignedTech.name,
          rackId: rack.rackId
        })
      }
      
      // Record incident event
      recordEvent(rack.id, 'work_order_created', {
        workOrderId: ticketId,
        issue: autoTicket.issue,
        rackId: rack.rackId,
        priority: autoTicket.priority
      })
      
      recordEvent(rack.id, 'status_change', {
        rackId: rack.rackId,
        previousStatus: previousStatus,
        newStatus: newStatus
      })
      
      // Log the auto-creation
      systemLogs.push({
        timestamp: new Date().toISOString(),
        level: newStatus === 'critical' ? 'critical' : 'warning',
        message: `${rack.rackId} status changed to ${newStatus}. Auto-created work order #${ticketId}`,
        source: 'system'
      })
      
      alerts.push({
        id: alerts.length + 1,
        message: `${rack.rackId} entered ${newStatus.toUpperCase()} state. Work order #${ticketId} auto-created.`,
        severity: newStatus,
        source: 'system',
        data: { rackId: rack.id, ticketId, previousStatus, newStatus },
        timestamp: new Date().toISOString(),
        acknowledged: false
      })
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
      // New metrics
      powerCapacity: Math.round(powerCapacity * 10) / 10,
      powerUtilization: Math.round(powerUtilization * 10) / 10,
      powerUtilizationPercent: Math.round(powerUtilizationPercent * 10) / 10,
      inletTemp: Math.round(inletTemp * 10) / 10,
      exhaustTemp: Math.round(exhaustTemp * 10) / 10,
      deltaT: Math.round(deltaT * 10) / 10,
      gpuUtilization: Math.round(gpuUtilization * 10) / 10,
      rackLoadPercentage: Math.round(rackLoadPercentage * 10) / 10,
      airflowCFM: Math.round(airflowCFM),
      coolingEfficiencyIndex: Math.round(coolingEfficiencyIndex * 10) / 10,
      cue: Math.round(cue * 1000) / 1000,
      wue: Math.round(wue * 1000000) / 1000000,
      healthScore: Math.round(healthScore),
      riskScore: Math.round(riskScore),
      hoursToMaintenance: Math.round(hoursToMaintenance * 10) / 10,
      hoursToFailure: hoursToFailure ? Math.round(hoursToFailure * 10) / 10 : null,
      trendAlerts: trendAlerts,
      status: newStatus,
      issueType: newIssueType,
      crashed: crashed || rack.crashed,
      lastUpdate: timestamp,
    }
  })
  
  // Update technician workloads
  const allTechnicians = getTechnicians()
  allTechnicians.forEach(tech => {
    updateTechnicianWorkload(tech.id, workOrders)
  })
  
  // Run multi-agent orchestration every 10 seconds
  if (Date.now() % 10000 < 3000) { // Roughly every 10 seconds
    orchestrateAgents({
      racks,
      workOrders,
      technicians: allTechnicians,
      alerts,
      systemLogs,
      ticketCounter,
      sites
    }).then(result => {
      // Emit agent results via WebSocket
      io.emit('agent-analysis', result)
      
      // Add to context for OpsGPT memory
      addToContext({
        type: 'agent_orchestration',
        data: result
      })
    }).catch(err => {
      console.error('Agent orchestration error:', err)
    })
  }
  
  // Emit real-time updates via WebSocket
  io.emit('racks-update', racks)
  io.emit('workorders-update', workOrders)
  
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

// GET /api/technicians - Get all technicians
app.get('/api/technicians', (req, res) => {
  const { location } = req.query
  const techs = getTechnicians(location)
  res.json(techs)
})

// GET /api/technicians/:id - Get single technician
app.get('/api/technicians/:id', (req, res) => {
  const tech = getTechnicianById(parseInt(req.params.id))
  if (!tech) {
    return res.status(404).json({ error: 'Technician not found' })
  }
  res.json(tech)
})

// GET /api/sites - Get all datacenter sites
app.get('/api/sites', (req, res) => {
  const siteSummaries = sites.map(site => {
    const siteRacksList = siteRacks[site.id] || []
    const critical = siteRacksList.filter(r => r.status === 'critical').length
    const warning = siteRacksList.filter(r => r.status === 'warning').length
    const ok = siteRacksList.filter(r => r.status === 'ok').length
    
    return {
      ...site,
      totalRacks: siteRacksList.length,
      criticalRacks: critical,
      warningRacks: warning,
      okRacks: ok,
      healthScore: siteRacksList.length > 0 ? Math.round((ok / siteRacksList.length) * 100) : 100
    }
  })
  res.json(siteSummaries)
})

// GET /api/sites/:id - Get single site with racks
app.get('/api/sites/:id', (req, res) => {
  const site = sites.find(s => s.id === req.params.id)
  if (!site) {
    return res.status(404).json({ error: 'Site not found' })
  }
  
  const siteRacksList = siteRacks[site.id] || []
  res.json({
    ...site,
    racks: siteRacksList
  })
})

// POST /api/sites/:id/switch - Switch active site
app.post('/api/sites/:id/switch', (req, res) => {
  const site = sites.find(s => s.id === req.params.id)
  if (!site) {
    return res.status(404).json({ error: 'Site not found' })
  }
  
  currentSite = req.params.id
  racks = siteRacks[currentSite] || []
  
  res.json({
    success: true,
    currentSite,
    message: `Switched to ${site.name}`
  })
})

// GET /api/incidents - Get recent incidents
app.get('/api/incidents', (req, res) => {
  const { limit = 20, rackId } = req.query
  let incidents = getRecentIncidents(parseInt(limit))
  
  if (rackId) {
    incidents = incidents.filter(inc => inc.rackId === parseInt(rackId))
  }
  
  res.json(incidents.map(inc => ({
    ...inc,
    playback: formatTimelineForPlayback(inc)
  })))
})

// GET /api/incidents/:id/playback - Get incident playback data
app.get('/api/incidents/:id/playback', (req, res) => {
  const playback = getPlaybackData(req.params.id)
  if (!playback) {
    return res.status(404).json({ error: 'Incident not found' })
  }
  res.json(playback)
})

// GET /api/sustainability - Get sustainability metrics
app.get('/api/sustainability', (req, res) => {
  const totalPower = racks.reduce((sum, r) => sum + (r.powerUtilization || 0), 0)
  const avgPUE = racks.reduce((sum, r) => sum + (r.pue || 1.2), 0) / racks.length
  const totalCO2 = totalPower * avgPUE * 0.5 // kg CO2 per kWh
  const totalWater = totalPower * avgPUE * 0.001 // L per kWh
  const energyCost = totalPower * 0.12 // $0.12 per kWh
  
  const uptime = racks.reduce((sum, r) => {
    const daysSinceMaintenance = (Date.now() - new Date(r.lastMaintenance).getTime()) / (1000 * 60 * 60 * 24)
    return sum + (r.uptime || daysSinceMaintenance)
  }, 0) / racks.length
  
  res.json({
    pue: avgPUE.toFixed(2),
    carbonIntensity: (totalCO2 / totalPower).toFixed(3),
    totalCO2: totalCO2.toFixed(2),
    totalWater: totalWater.toFixed(2),
    energyCostPerHour: energyCost.toFixed(2),
    averageUptime: uptime.toFixed(1),
    totalRacks: racks.length,
    timestamp: new Date().toISOString()
  })
})

// GET /api/agent/orchestrate - Manually trigger agent orchestration
app.get('/api/agent/orchestrate', async (req, res) => {
  try {
    const allTechnicians = getTechnicians()
    const result = await orchestrateAgents({
      racks,
      workOrders,
      technicians: allTechnicians,
      alerts,
      systemLogs,
      ticketCounter,
      sites
    })
    res.json(result)
  } catch (error) {
    console.error('Agent orchestration error:', error)
    res.status(500).json({ error: error.message })
  }
})

// GET /api/context - Get shared context for OpsGPT memory
app.get('/api/context', (req, res) => {
  res.json(getSharedContext())
})

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id)
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id)
  })
  
  socket.on('subscribe-site', (siteId) => {
    socket.join(`site-${siteId}`)
    console.log(`Client ${socket.id} subscribed to site ${siteId}`)
  })
})

server.listen(PORT, () => {
  console.log(`🚀 DataDash API running on http://localhost:${PORT}`)
  console.log(`📊 Monitoring ${racks.length} racks with REAL system data (updates every 3s)`)
  console.log(`🌡️  Using Open-Meteo API for ambient temperature (https://api.open-meteo.com)`)
  console.log(`💻 Real-time metrics from systeminformation library`)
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
