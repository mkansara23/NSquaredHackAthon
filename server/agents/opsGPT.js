/**
 * OpsGPT - Intelligent Datacenter Assistant
 * Conversational AI that knows all rack data and provides intelligent recommendations
 */

function getAllRacks(context) {
  return context.racks || []
}

function getRackById(context, rackId) {
  const racks = getAllRacks(context)
  const rackNumber = rackId.toString().replace(/rack\s*/i, '').trim()
  return racks.find(r => 
    r.id === parseInt(rackNumber) || 
    r.rackId === rackId || 
    r.rackId === `Rack ${rackNumber}`
  )
}

function analyzeRackHealth(rack) {
  const issues = []
  const recommendations = []
  
  if (rack.temp > 85) {
    issues.push('Critical temperature')
    recommendations.push('Immediate cooling intervention required. Check HVAC system and consider reducing server load.')
  } else if (rack.temp > 75) {
    issues.push('Elevated temperature')
    recommendations.push('Temperature is rising. Check airflow, clean intake filters, and verify cooling system operation.')
  }
  
  if (rack.power > 80) {
    issues.push('High power consumption')
    recommendations.push('Power draw is excessive. Consider load balancing or hardware upgrade.')
  } else if (rack.power > 70) {
    issues.push('High power usage')
    recommendations.push('Monitor power consumption. May need to redistribute load across racks.')
  }
  
  if (rack.issueType === 'cooling') {
    issues.push('Cooling system issue detected')
    recommendations.push('Replace or repair cooling fans. Check for blocked air vents.')
  } else if (rack.issueType === 'fan') {
    issues.push('Fan failure')
    recommendations.push('Replace failed fan unit immediately. Check fan status indicators.')
  } else if (rack.issueType === 'overload') {
    issues.push('System overload')
    recommendations.push('Reduce server load or add additional capacity.')
  }
  
  return { issues, recommendations }
}

function generateConversationalResponse(command, context) {
  const lowerCommand = command.toLowerCase()
  const racks = getAllRacks(context)
  
  // Extract rack numbers from command
  const rackMatches = command.match(/\b(rack\s*)?(\d+)\b/gi)
  const mentionedRacks = rackMatches ? rackMatches.map(m => m.replace(/rack\s*/i, '').trim()) : []
  
  // Check for status queries
  if (lowerCommand.includes('status') || lowerCommand.includes('how') || lowerCommand.includes('what')) {
    if (mentionedRacks.length > 0) {
      const rackId = mentionedRacks[0]
      const rack = getRackById(context, rackId)
      
      if (!rack) {
        return `I couldn't find Rack ${rackId} in the system. We currently monitor ${racks.length} racks.`
      }
      
      const { issues, recommendations } = analyzeRackHealth(rack)
      
      if (rack.status === 'ok') {
        return `Rack ${rackId} is stable and operating normally. Power usage is ${rack.power}%, temperature is ${rack.temp}°C. No immediate action required.`
      } else if (rack.status === 'warning') {
        return `Rack ${rackId} shows elevated metrics. Temperature: ${rack.temp}°C, Power: ${rack.power}%. ${recommendations[0] || 'Monitor closely.'}`
      } else {
        return `Rack ${rackId} is in critical state. Temperature: ${rack.temp}°C, Power: ${rack.power}%. ${recommendations[0] || 'Immediate attention required.'}`
      }
    } else {
      // Overall status
      const critical = racks.filter(r => r.status === 'critical').length
      const warning = racks.filter(r => r.status === 'warning').length
      const ok = racks.filter(r => r.status === 'ok').length
      
      if (critical > 0) {
        const criticalRacks = racks.filter(r => r.status === 'critical').map(r => r.rackId).join(', ')
        return `We have ${critical} critical rack(s): ${criticalRacks}. ${warning} racks in warning state, ${ok} operating normally. Immediate attention needed for critical racks.`
      } else if (warning > 0) {
        return `All racks are operational. ${warning} rack(s) showing warnings that need monitoring. ${ok} racks are stable.`
      } else {
        return `All ${racks.length} racks are operating normally. No issues detected.`
      }
    }
  }
  
  // Check for problem detection queries
  if (lowerCommand.includes('problem') || lowerCommand.includes('issue') || lowerCommand.includes('wrong') || lowerCommand.includes('error')) {
    const criticalRacks = racks.filter(r => r.status === 'critical')
    const warningRacks = racks.filter(r => r.status === 'warning')
    
    if (criticalRacks.length > 0) {
      const rack = criticalRacks[0]
      const { issues, recommendations } = analyzeRackHealth(rack)
      return `${rack.rackId} is critical. ${issues.join(', ')}. ${recommendations[0] || 'Immediate action required.'}`
    } else if (warningRacks.length > 0) {
      const rack = warningRacks[0]
      const { issues, recommendations } = analyzeRackHealth(rack)
      return `${rack.rackId} shows warnings. ${issues.join(', ')}. ${recommendations[0] || 'Monitor and investigate.'}`
    } else {
      return `No problems detected. All racks are operating normally.`
    }
  }
  
  // Check for recommendation/suggestion queries
  if (lowerCommand.includes('should') || lowerCommand.includes('recommend') || lowerCommand.includes('suggest') || lowerCommand.includes('do')) {
    const criticalRacks = racks.filter(r => r.status === 'critical')
    const warningRacks = racks.filter(r => r.status === 'warning')
    
    if (criticalRacks.length > 0) {
      const rack = criticalRacks[0]
      const { recommendations } = analyzeRackHealth(rack)
      return `For ${rack.rackId}: ${recommendations.join(' ')}`
    } else if (warningRacks.length > 0) {
      const rack = warningRacks[0]
      const { recommendations } = analyzeRackHealth(rack)
      return `For ${rack.rackId}: ${recommendations.join(' ')}`
    } else {
      return `All racks are healthy. Continue regular monitoring and maintenance schedules.`
    }
  }
  
  // Check for specific rack mentions
  if (mentionedRacks.length > 0) {
    const rackId = mentionedRacks[0]
    const rack = getRackById(context, rackId)
    
    if (rack) {
      const { issues, recommendations } = analyzeRackHealth(rack)
      
      if (issues.length > 0) {
        return `Regarding ${rack.rackId}: ${issues.join(', ')}. ${recommendations[0] || 'Investigate and take appropriate action.'}`
      } else {
        return `${rack.rackId} is operating normally. Temperature: ${rack.temp}°C, Power: ${rack.power}%. No issues detected.`
      }
    }
  }
  
  // Default conversational response
  const criticalCount = racks.filter(r => r.status === 'critical').length
  const warningCount = racks.filter(r => r.status === 'warning').length
  
  if (criticalCount > 0) {
    return `I'm monitoring ${racks.length} racks. ${criticalCount} are critical and need immediate attention. How can I help?`
  } else if (warningCount > 0) {
    return `I'm monitoring ${racks.length} racks. ${warningCount} show warnings. Everything else looks good. What would you like to know?`
  } else {
    return `I'm monitoring ${racks.length} racks. All systems are operating normally. How can I assist you today?`
  }
}

export async function executeOpsGPT(command, context = {}) {
  const steps = []
  const reasoning = []
  
  // Step 1: Understand context
  reasoning.push({
    step: 1,
    agent: 'OpsGPT',
    action: 'analyze_context',
    reasoning: `Analyzing user query: "${command}" and current rack status`,
    result: 'Context analyzed'
  })
  
  // Step 2: Fetch all rack data
  const racks = getAllRacks(context)
  reasoning.push({
    step: 2,
    agent: 'OpsGPT',
    action: 'fetch_rack_data',
    reasoning: `Retrieved data for ${racks.length} racks`,
    result: `${racks.length} racks analyzed`
  })
  
  // Step 3: Generate intelligent response
  const response = generateConversationalResponse(command, context)
  
  steps.push({
    step: 1,
    name: 'Analyze Query',
    status: 'completed',
    details: 'Understanding user intent and context',
    result: 'Query analyzed'
  })
  
  steps.push({
    step: 2,
    name: 'Evaluate Racks',
    status: 'completed',
    details: `Analyzing ${racks.length} racks for issues`,
    result: `${racks.filter(r => r.status === 'critical').length} critical, ${racks.filter(r => r.status === 'warning').length} warnings`
  })
  
  steps.push({
    step: 3,
    name: 'Generate Response',
    status: 'completed',
    details: 'Creating conversational response with recommendations',
    result: 'Response generated'
  })
  
  return {
    command,
    steps,
    reasoning,
    result: {
      success: true,
      message: response,
      summary: {
        totalRacks: racks.length,
        critical: racks.filter(r => r.status === 'critical').length,
        warning: racks.filter(r => r.status === 'warning').length,
        ok: racks.filter(r => r.status === 'ok').length
      }
    },
    timestamp: new Date().toISOString()
  }
}

