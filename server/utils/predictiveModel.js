/**
 * Predictive Failure Modeling
 * Uses rolling averages and trend analysis to predict when racks might become critical
 */

// Store historical data for trend analysis
const historicalData = new Map() // rackId -> array of {timestamp, temp, power, status}

const MAX_HISTORY = 50 // Keep last 50 data points per rack

/**
 * Add data point to history
 */
export function addDataPoint(rackId, data) {
  if (!historicalData.has(rackId)) {
    historicalData.set(rackId, [])
  }
  
  const history = historicalData.get(rackId)
  history.push({
    timestamp: Date.now(),
    temp: data.temp,
    power: data.power,
    status: data.status,
    cpuUsage: data.cpuUsage,
    memoryUsage: data.memoryUsage
  })
  
  // Keep only recent history
  if (history.length > MAX_HISTORY) {
    history.shift()
  }
}

/**
 * Predict time to critical failure
 */
export function predictTimeToCritical(rackId, currentData) {
  const history = historicalData.get(rackId)
  if (!history || history.length < 5) {
    return null // Not enough data
  }
  
  const recent = history.slice(-10) // Last 10 data points
  
  // Calculate temperature trend
  const tempTrend = calculateTrend(recent.map(d => d.temp))
  const powerTrend = calculateTrend(recent.map(d => d.power))
  
  // Predict based on trend
  const predictions = {
    temperature: null,
    power: null,
    overall: null
  }
  
  // Temperature prediction
  if (tempTrend.slope > 0 && currentData.temp > 70) {
    const tempToCritical = 85 - currentData.temp // Critical threshold in Celsius
    if (tempToCritical > 0 && tempTrend.slope > 0) {
      // Assuming 3-second intervals, convert to minutes
      const minutesToCritical = (tempToCritical / tempTrend.slope) * (3 / 60)
      predictions.temperature = {
        minutes: Math.max(5, Math.min(120, minutesToCritical)), // Clamp between 5 min and 2 hours
        confidence: Math.min(95, 60 + (history.length / MAX_HISTORY) * 35),
        trend: 'increasing',
        current: currentData.temp,
        predicted: currentData.temp + (tempTrend.slope * 20) // Predict 20 steps ahead
      }
    }
  }
  
  // Power prediction
  if (powerTrend.slope > 0 && currentData.power > 65) {
    const powerToCritical = 80 - currentData.power
    if (powerToCritical > 0 && powerTrend.slope > 0) {
      const minutesToCritical = (powerToCritical / powerTrend.slope) * (3 / 60)
      predictions.power = {
        minutes: Math.max(5, Math.min(120, minutesToCritical)),
        confidence: Math.min(95, 60 + (history.length / MAX_HISTORY) * 35),
        trend: 'increasing',
        current: currentData.power,
        predicted: currentData.power + (powerTrend.slope * 20)
      }
    }
  }
  
  // Overall prediction (take the most urgent)
  if (predictions.temperature || predictions.power) {
    const tempMinutes = predictions.temperature?.minutes || Infinity
    const powerMinutes = predictions.power?.minutes || Infinity
    const minMinutes = Math.min(tempMinutes, powerMinutes)
    
    predictions.overall = {
      minutes: minMinutes,
      confidence: predictions.temperature && predictions.power 
        ? Math.max(predictions.temperature.confidence, predictions.power.confidence)
        : (predictions.temperature?.confidence || predictions.power?.confidence || 0),
      primaryRisk: tempMinutes < powerMinutes ? 'temperature' : 'power',
      message: minMinutes < 30 
        ? `Potential critical failure in ~${Math.round(minMinutes)} minutes`
        : `Trending toward critical in ~${Math.round(minMinutes)} minutes`
    }
  }
  
  return predictions
}

/**
 * Calculate linear trend (slope) from data points
 */
function calculateTrend(values) {
  if (values.length < 2) return { slope: 0, intercept: 0 }
  
  const n = values.length
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0
  
  values.forEach((y, index) => {
    const x = index
    sumX += x
    sumY += y
    sumXY += x * y
    sumX2 += x * x
  })
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX)
  const intercept = (sumY - slope * sumX) / n
  
  return { slope, intercept }
}

/**
 * Generate proactive alert based on prediction
 */
export function generateProactiveAlert(rackId, prediction) {
  if (!prediction.overall || prediction.overall.minutes > 60) {
    return null // Not urgent enough
  }
  
  const minutes = Math.round(prediction.overall.minutes)
  const risk = prediction.overall.primaryRisk
  
  return {
    rackId,
    type: 'predictive',
    severity: minutes < 20 ? 'high' : 'medium',
    message: `Rack ${rackId} trending toward ${risk === 'temperature' ? 'overheating' : 'power overload'} in ~${minutes} minutes`,
    recommendation: risk === 'temperature' 
      ? 'Suggest checking airflow and cooling system'
      : 'Suggest load balancing or power management',
    confidence: prediction.overall.confidence,
    estimatedTime: minutes,
    timestamp: new Date().toISOString()
  }
}

