/**
 * NMC² OpsMind AI Agent
 * Multi-step reasoning and workflow orchestration
 */

// Helper functions to work with context data
function fetchSensorsFromContext(context, params = {}) {
  const { zone, rack, type } = params
  const { racks = [] } = context
  
  let sensorData = racks.map(r => ({
    rackId: r.id || r.rackId,
    zone: r.zone || `Zone ${Math.ceil(Math.random() * 4)}`,
    temperature: r.temp,
    power: r.power,
    humidity: 45 + Math.random() * 10,
    voltage: 208 + (Math.random() - 0.5) * 4,
    timestamp: new Date().toISOString()
  }))
  
  if (zone) {
    sensorData = sensorData.filter(s => s.zone.toLowerCase().includes(zone.toLowerCase()))
  }
  
  if (rack) {
    sensorData = sensorData.filter(s => s.rackId.toLowerCase().includes(rack.toLowerCase()))
  }
  
  return sensorData
}

function createTicketInContext(context, data) {
  const { workOrders = [], ticketCounter = 100 } = context
  const ticketId = (context.ticketCounter || 100) + 1
  context.ticketCounter = ticketId
  
  const ticket = {
    id: ticketId,
    target: data.target || 'Unknown',
    issue: data.issue || 'General maintenance',
    description: data.description || '',
    priority: data.priority || 'medium',
    status: 'open',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  
  workOrders.push(ticket)
  return ticket
}

function createAlertInContext(context, data) {
  const { alerts = [] } = context
  const alertId = alerts.length + 1
  
  const alert = {
    id: alertId,
    message: data.message,
    severity: data.severity || 'info',
    source: data.source || 'system',
    data: data.data || {},
    timestamp: new Date().toISOString(),
    acknowledged: false
  }
  
  alerts.push(alert)
  return alert
}

/**
 * Main workflow execution function
 */
export async function executeWorkflow(command, context = {}) {
  const steps = []
  const reasoning = []
  let finalResult = null
  
  const lowerCommand = command.toLowerCase()
  
  // Step 1: Parse intent
  reasoning.push({
    step: 1,
    agent: 'Intent Parser',
    action: 'parse_command',
    reasoning: `Analyzing command: "${command}"`,
    result: 'Command parsed successfully'
  })
  
  // Multi-step workflow: Check power and create ticket if needed
  if (lowerCommand.includes('power') && (lowerCommand.includes('check') || lowerCommand.includes('draw'))) {
    const zoneMatch = command.match(/zone\s*([A-Z])/i) || command.match(/z\s*([A-Z])/i)
    const zone = zoneMatch ? zoneMatch[1].toUpperCase() : null
    
      steps.push({
        step: 1,
        name: 'Fetch Sensor Data',
        status: 'executing',
        details: `Fetching power draw data${zone ? ` for Zone ${zone}` : ''}`
      })
      
      try {
        // Step 1: Fetch sensors
        const sensors = fetchSensorsFromContext(context, { zone, type: 'power' })
      
      steps[0].status = 'completed'
      steps[0].result = `Retrieved ${sensors.length} sensor readings`
      steps[0].data = sensors
      
      reasoning.push({
        step: 2,
        agent: 'Sensor Analyst',
        action: 'fetch_sensors',
        reasoning: `Retrieved power data from ${sensors.length} sensors`,
        result: sensors
      })
      
      // Step 2: Evaluate threshold
      const threshold = 70 // 70% power threshold
      const highPowerSensors = sensors.filter(s => s.power > threshold)
      
      steps.push({
        step: 2,
        name: 'Evaluate Threshold',
        status: 'executing',
        details: `Checking if power draw exceeds ${threshold}% threshold`
      })
      
      steps[1].status = 'completed'
      steps[1].result = highPowerSensors.length > 0 
        ? `Found ${highPowerSensors.length} sensors exceeding threshold`
        : 'All sensors within normal range'
      steps[1].data = { threshold, highPowerCount: highPowerSensors.length }
      
      reasoning.push({
        step: 3,
        agent: 'Sensor Analyst',
        action: 'evaluate_threshold',
        reasoning: `Power threshold: ${threshold}%. Found ${highPowerSensors.length} sensors above threshold.`,
        result: highPowerSensors
      })
      
      // Step 3: Create ticket if needed
      if (highPowerSensors.length > 0) {
        steps.push({
          step: 3,
          name: 'Create Maintenance Ticket',
          status: 'executing',
          details: 'Creating work order for high power draw'
        })
        
        const highestPower = highPowerSensors.reduce((max, s) => 
          s.power > max.power ? s : max, highPowerSensors[0]
        )
        
        const ticket = createTicketInContext(context, {
          target: highestPower.rackId,
          issue: 'High power draw detected',
          priority: 'high',
          description: `Power draw at ${highestPower.power}% exceeds safe threshold of ${threshold}%`
        })
        
        steps[2].status = 'completed'
        steps[2].result = `Ticket #${ticket.id} created for ${ticket.target}`
        steps[2].data = ticket
        
        reasoning.push({
          step: 4,
          agent: 'Maintenance Planner',
          action: 'create_ticket',
          reasoning: `High power detected. Created ticket #${ticket.id} for ${ticket.target}`,
          result: ticket
        })
        
        // Step 4: Create alert
        createAlertInContext(context, {
          message: `High power draw detected in ${highestPower.rackId}. Ticket #${ticket.id} created.`,
          severity: 'warning',
          source: 'opsmind-agent',
          data: { ticketId: ticket.id, rackId: highestPower.rackId, power: highestPower.power }
        })
        
        finalResult = {
          success: true,
          message: `Power draw check completed. Found ${highPowerSensors.length} sensor(s) exceeding threshold. Ticket #${ticket.id} created for ${highestPower.rackId}.`,
          summary: {
            sensorsChecked: sensors.length,
            sensorsAboveThreshold: highPowerSensors.length,
            ticketCreated: ticket.id,
            highestPower: highestPower.power
          }
        }
      } else {
        finalResult = {
          success: true,
          message: `Power draw check completed. All sensors within normal range (threshold: ${threshold}%).`,
          summary: {
            sensorsChecked: sensors.length,
            sensorsAboveThreshold: 0,
            ticketCreated: null
          }
        }
      }
    } catch (error) {
      steps[steps.length - 1].status = 'error'
      steps[steps.length - 1].error = error.message
      finalResult = {
        success: false,
        message: `Error during power check: ${error.message}`,
        error: error.message
      }
    }
  }
  
  // Multi-step workflow: Check temperature and create alert
  else if (lowerCommand.includes('temperature') || lowerCommand.includes('temp')) {
    const zoneMatch = command.match(/zone\s*([A-Z])/i)
    const zone = zoneMatch ? zoneMatch[1].toUpperCase() : null
    
      steps.push({
        step: 1,
        name: 'Fetch Temperature Data',
        status: 'executing',
        details: `Fetching temperature readings${zone ? ` for Zone ${zone}` : ''}`
      })
      
      try {
        const sensors = fetchSensorsFromContext(context, { zone, type: 'temperature' })
      steps[0].status = 'completed'
      steps[0].result = `Retrieved ${sensors.length} temperature readings`
      steps[0].data = sensors
      
      const threshold = 80 // 80°C threshold
      const highTempSensors = sensors.filter(s => s.temperature > threshold)
      
      steps.push({
        step: 2,
        name: 'Evaluate Temperature Threshold',
        status: 'executing',
        details: `Checking for temperatures above ${threshold}°C`
      })
      
      steps[1].status = 'completed'
      steps[1].result = highTempSensors.length > 0
        ? `Found ${highTempSensors.length} sensors above threshold`
        : 'All temperatures within normal range'
      steps[1].data = { threshold, highTempCount: highTempSensors.length }
      
      if (highTempSensors.length > 0) {
        const highestTemp = highTempSensors.reduce((max, s) => 
          s.temperature > max.temperature ? s : max, highTempSensors[0]
        )
        
        steps.push({
          step: 3,
          name: 'Create Alert',
          status: 'executing',
          details: 'Creating critical temperature alert'
        })
        
        const alert = createAlertInContext(context, {
          message: `Critical temperature detected: ${highestTemp.temperature}°C in ${highestTemp.rackId}`,
          severity: 'critical',
          source: 'opsmind-agent',
          data: { rackId: highestTemp.rackId, temperature: highestTemp.temperature }
        })
        
        steps[2].status = 'completed'
        steps[2].result = `Alert created: ${alert.message}`
        steps[2].data = alert
        
        finalResult = {
          success: true,
          message: `Temperature check completed. ${highTempSensors.length} sensor(s) above threshold. Critical alert created.`,
          summary: {
            sensorsChecked: sensors.length,
            sensorsAboveThreshold: highTempSensors.length,
            alertCreated: alert.id,
            highestTemperature: highestTemp.temperature
          }
        }
      } else {
        finalResult = {
          success: true,
          message: `Temperature check completed. All sensors within normal range.`,
          summary: {
            sensorsChecked: sensors.length,
            sensorsAboveThreshold: 0
          }
        }
      }
    } catch (error) {
      steps[steps.length - 1].status = 'error'
      steps[steps.length - 1].error = error.message
      finalResult = {
        success: false,
        message: `Error during temperature check: ${error.message}`,
        error: error.message
      }
    }
  }
  
  // Multi-step workflow: Environmental monitoring
  else if (lowerCommand.includes('environment') || lowerCommand.includes('monitor')) {
      steps.push({
        step: 1,
        name: 'Fetch All Sensor Data',
        status: 'executing',
        details: 'Collecting temperature, power, humidity, and voltage readings'
      })
      
      try {
        const sensors = fetchSensorsFromContext(context)
      steps[0].status = 'completed'
      steps[0].result = `Retrieved data from ${sensors.length} sensors`
      steps[0].data = sensors
      
      // Analyze all metrics
      const avgTemp = sensors.reduce((sum, s) => sum + s.temperature, 0) / sensors.length
      const avgPower = sensors.reduce((sum, s) => sum + s.power, 0) / sensors.length
      const avgHumidity = sensors.reduce((sum, s) => sum + s.humidity, 0) / sensors.length
      const avgVoltage = sensors.reduce((sum, s) => sum + s.voltage, 0) / sensors.length
      
      steps.push({
        step: 2,
        name: 'Analyze Metrics',
        status: 'completed',
        result: 'Calculated averages for all metrics',
        data: {
          avgTemp: Math.round(avgTemp),
          avgPower: Math.round(avgPower),
          avgHumidity: Math.round(avgHumidity),
          avgVoltage: Math.round(avgVoltage * 10) / 10
        }
      })
      
      // Check for anomalies
      const anomalies = []
      if (avgTemp > 75) anomalies.push('High average temperature')
      if (avgPower > 65) anomalies.push('High average power consumption')
      if (avgHumidity > 55) anomalies.push('High humidity')
      if (avgVoltage < 207 || avgVoltage > 209) anomalies.push('Voltage out of range')
      
      if (anomalies.length > 0) {
        steps.push({
          step: 3,
          name: 'Create Summary Alert',
          status: 'executing',
          details: 'Creating alert for detected anomalies'
        })
        
        const alert = createAlertInContext(context, {
          message: `Environmental monitoring detected: ${anomalies.join(', ')}`,
          severity: anomalies.length > 2 ? 'critical' : 'warning',
          source: 'opsmind-agent',
          data: { anomalies, metrics: steps[1].data }
        })
        
        steps[2].status = 'completed'
        steps[2].result = `Alert created with ${anomalies.length} anomaly(ies)`
        steps[2].data = alert
      }
      
      finalResult = {
        success: true,
        message: `Environmental monitoring completed. Analyzed ${sensors.length} sensors. ${anomalies.length > 0 ? `${anomalies.length} anomaly(ies) detected.` : 'All metrics normal.'}`,
        summary: {
          sensorsAnalyzed: sensors.length,
          anomalies: anomalies.length,
          metrics: steps[1].data
        }
      }
    } catch (error) {
      steps[steps.length - 1].status = 'error'
      steps[steps.length - 1].error = error.message
      finalResult = {
        success: false,
        message: `Error during environmental monitoring: ${error.message}`,
        error: error.message
      }
    }
  }
  
  // Create ticket workflow
  else if (lowerCommand.includes('ticket') || lowerCommand.includes('create') || lowerCommand.includes('log')) {
    const rackMatch = command.match(/rack\s*(\d+)/i) || command.match(/r\s*(\d+)/i)
    const issueMatch = command.match(/for\s+(.+?)(?:\.|$)/i) || command.match(/about\s+(.+?)(?:\.|$)/i)
    
    steps.push({
      step: 1,
      name: 'Parse Ticket Details',
      status: 'executing',
      details: 'Extracting rack and issue information from command'
    })
    
    const target = rackMatch ? `Rack ${rackMatch[1]}` : 'General'
    const issue = issueMatch ? issueMatch[1].trim() : 'Maintenance required'
    
    steps[0].status = 'completed'
    steps[0].result = `Parsed: ${target} - ${issue}`
    
    steps.push({
      step: 2,
      name: 'Create Work Ticket',
      status: 'executing',
      details: 'Creating ticket in system'
    })
    
    try {
      const ticket = createTicketInContext(context, {
        target,
        issue,
        priority: lowerCommand.includes('urgent') || lowerCommand.includes('critical') ? 'high' : 'medium',
        description: `Ticket created via AI command: ${command}`
      })
      
      steps[1].status = 'completed'
      steps[1].result = `Ticket #${ticket.id} created successfully`
      steps[1].data = ticket
      
      finalResult = {
        success: true,
        message: `Work order #${ticket.id} created for ${target}: ${issue}`,
        summary: {
          ticketId: ticket.id,
          target,
          issue,
          priority: ticket.priority
        }
      }
    } catch (error) {
      steps[1].status = 'error'
      steps[1].error = error.message
      finalResult = {
        success: false,
        message: `Error creating ticket: ${error.message}`,
        error: error.message
      }
    }
  }
  
  // Shift summary workflow
  else if (lowerCommand.includes('summary') || lowerCommand.includes('shift') || lowerCommand.includes('report')) {
      steps.push({
        step: 1,
        name: 'Collect Shift Data',
        status: 'executing',
        details: 'Gathering tickets, alerts, and sensor data'
      })
      
      try {
        const tickets = context.workOrders || []
        const alerts = context.alerts || []
        const sensors = fetchSensorsFromContext(context)
      
      steps[0].status = 'completed'
      steps[0].result = `Collected data: ${tickets.length} tickets, ${alerts.length} alerts, ${sensors.length} sensors`
      
      const openTickets = tickets.filter(t => t.status === 'open')
      const criticalAlerts = alerts.filter(a => a.severity === 'critical' && !a.acknowledged)
      const avgTemp = sensors.reduce((sum, s) => sum + s.temperature, 0) / sensors.length
      const avgPower = sensors.reduce((sum, s) => sum + s.power, 0) / sensors.length
      
      steps.push({
        step: 2,
        name: 'Generate Summary',
        status: 'completed',
        result: 'Shift summary generated',
        data: {
          openTickets: openTickets.length,
          criticalAlerts: criticalAlerts.length,
          avgTemperature: Math.round(avgTemp),
          avgPower: Math.round(avgPower)
        }
      })
      
      finalResult = {
        success: true,
        message: `Shift Summary: ${openTickets.length} open tickets, ${criticalAlerts.length} unacknowledged critical alerts. Average temperature: ${Math.round(avgTemp)}°C, Average power: ${Math.round(avgPower)}%.`,
        summary: steps[1].data
      }
    } catch (error) {
      steps[0].status = 'error'
      steps[0].error = error.message
      finalResult = {
        success: false,
        message: `Error generating summary: ${error.message}`,
        error: error.message
      }
    }
  }
  
  // Rack status query - provides concise summary with recommendations
  else if (lowerCommand.includes('rack') && (lowerCommand.includes('status') || lowerCommand.includes('what') || lowerCommand.includes('how'))) {
    const rackMatch = command.match(/rack\s*(\d+)/i) || command.match(/r\s*(\d+)/i)
    const rackNumber = rackMatch ? rackMatch[1] : null
    
    steps.push({
      step: 1,
      name: 'Fetch Rack Data',
      status: 'executing',
      details: rackNumber ? `Fetching status for Rack ${rackNumber}` : 'Fetching all rack data'
    })
    
    try {
      const sensors = fetchSensorsFromContext(context, rackNumber ? { rack: rackNumber } : {})
      
      if (rackNumber && sensors.length > 0) {
        const rack = sensors[0]
        const { temperature, power, rackId } = rack
        
        steps[0].status = 'completed'
        steps[0].result = `Retrieved data for ${rackId}`
        
        // Generate concise summary with recommendations
        let summary = ''
        let recommendation = ''
        
        if (temperature > 85) {
          summary = `${rackId} is in critical state. Temperature is ${temperature}°C and power usage is ${power}%.`
          recommendation = 'Immediate action required. Check cooling system and consider reducing load.'
        } else if (temperature > 75 || power > 70) {
          summary = `${rackId} shows elevated metrics. Temperature is ${temperature}°C and power usage is ${power}%.`
          recommendation = 'Temperature is slightly elevated. Suggest checking airflow and cleaning intake filters.'
        } else {
          summary = `${rackId} is stable. Power usage is at ${power}%, and temperature is ${temperature}°C.`
          recommendation = 'No immediate action required.'
        }
        
        finalResult = {
          success: true,
          message: `${summary} ${recommendation}`,
          summary: {
            rackId,
            temperature,
            power,
            status: temperature > 85 ? 'critical' : temperature > 75 || power > 70 ? 'warning' : 'ok'
          }
        }
      } else if (rackNumber) {
        finalResult = {
          success: false,
          message: `Rack ${rackNumber} not found in the system.`
        }
      } else {
        // All racks summary
        const criticalCount = sensors.filter(s => s.temperature > 85).length
        const warningCount = sensors.filter(s => s.temperature > 75 || s.power > 70).length
        const avgTemp = sensors.reduce((sum, s) => sum + s.temperature, 0) / sensors.length
        const avgPower = sensors.reduce((sum, s) => sum + s.power, 0) / sensors.length
        
        finalResult = {
          success: true,
          message: `Overall status: ${sensors.length} racks monitored. ${criticalCount} critical, ${warningCount} warnings. Average temperature: ${Math.round(avgTemp)}°C, average power: ${Math.round(avgPower)}%.`,
          summary: {
            totalRacks: sensors.length,
            critical: criticalCount,
            warning: warningCount,
            avgTemperature: Math.round(avgTemp),
            avgPower: Math.round(avgPower)
          }
        }
      }
    } catch (error) {
      steps[0].status = 'error'
      steps[0].error = error.message
      finalResult = {
        success: false,
        message: `Error fetching rack status: ${error.message}`,
        error: error.message
      }
    }
  }
  
  // Default response
  else {
    finalResult = {
      success: true,
      message: `Command received: "${command}". I can help with rack status queries, power checks, temperature monitoring, ticket creation, and shift summaries.`,
      summary: {
        capabilities: ['rack status', 'power monitoring', 'temperature checks', 'ticket creation', 'environmental monitoring', 'shift summaries']
      }
    }
  }
  
  return {
    command,
    steps,
    reasoning,
    result: finalResult,
    timestamp: new Date().toISOString()
  }
}

