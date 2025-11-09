/**
 * OpsGPT Multi-Agent Intelligence System
 * Three cooperating AI sub-agents that share context and orchestrate datacenter operations
 */

// Shared context store for all agents
let sharedContext = {
  recentEvents: [],
  activeWorkOrders: [],
  technicianAssignments: [],
  anomalyHistory: [],
  predictions: [],
  siteHealth: {},
  lastAnalysis: null
}

// Maximum context history
const MAX_CONTEXT_ITEMS = 100

/**
 * Sensor Analyst Agent
 * Monitors /api/racks, detects anomalies, and flags issues
 */
export async function sensorAnalyst(context) {
  const { racks, alerts, systemLogs } = context
  
  const analysis = {
    agent: 'Sensor Analyst',
    timestamp: new Date().toISOString(),
    anomalies: [],
    trends: [],
    recommendations: [],
    riskLevel: 'low'
  }
  
  // Analyze each rack for anomalies
  racks.forEach(rack => {
    // Temperature anomaly detection
    if (rack.temp > 75 && rack.temp <= 85) {
      analysis.anomalies.push({
        rackId: rack.rackId,
        type: 'temperature',
        severity: 'warning',
        message: `${rack.rackId} temperature elevated (${rack.temp.toFixed(1)}°C). Monitor closely.`,
        metric: rack.temp,
        threshold: 75
      })
    }
    
    // Power anomaly detection
    if (rack.power > 70 && rack.power <= 80) {
      analysis.anomalies.push({
        rackId: rack.rackId,
        type: 'power',
        severity: 'warning',
        message: `${rack.rackId} power draw high (${rack.power.toFixed(1)}%). Approaching limits.`,
        metric: rack.power,
        threshold: 70
      })
    }
    
    // Trend analysis
    if (rack.predictions) {
      if (rack.predictions.temperature?.trend === 'increasing' && rack.temp > 70) {
        analysis.trends.push({
          rackId: rack.rackId,
          type: 'temperature_rising',
          message: `${rack.rackId} temperature trending upward. Current: ${rack.temp.toFixed(1)}°C, Predicted: ${rack.predictions.temperature.value.toFixed(1)}°C in 5 min.`,
          confidence: rack.predictions.temperature.confidence
        })
      }
      
      if (rack.predictions.power?.trend === 'increasing' && rack.power > 65) {
        analysis.trends.push({
          rackId: rack.rackId,
          type: 'power_rising',
          message: `${rack.rackId} power draw trending upward. Current: ${rack.power.toFixed(1)}%, Predicted: ${rack.predictions.power.value.toFixed(1)}% in 5 min.`,
          confidence: rack.predictions.power.confidence
        })
      }
    }
    
    // Health score analysis
    if (rack.healthScore < 60) {
      analysis.recommendations.push({
        rackId: rack.rackId,
        priority: 'high',
        action: 'Immediate inspection recommended',
        reason: `Health score at ${rack.healthScore}/100. Risk factors: ${rack.riskScore}/100.`
      })
    }
  })
  
  // Calculate overall risk level
  const criticalCount = racks.filter(r => r.status === 'critical').length
  const warningCount = racks.filter(r => r.status === 'warning').length
  
  if (criticalCount > 0) {
    analysis.riskLevel = 'critical'
  } else if (warningCount > 2 || analysis.anomalies.length > 5) {
    analysis.riskLevel = 'high'
  } else if (warningCount > 0 || analysis.anomalies.length > 0) {
    analysis.riskLevel = 'medium'
  }
  
  // Store in shared context
  sharedContext.recentEvents.push({
    type: 'sensor_analysis',
    data: analysis,
    timestamp: new Date().toISOString()
  })
  
  if (sharedContext.recentEvents.length > MAX_CONTEXT_ITEMS) {
    sharedContext.recentEvents.shift()
  }
  
  return analysis
}

/**
 * Maintenance Planner Agent
 * Creates or updates work orders, assigns technicians, tracks resolution
 */
export async function maintenancePlanner(context, sensorAnalysis) {
  const { racks, workOrders, technicians } = context
  
  const plan = {
    agent: 'Maintenance Planner',
    timestamp: new Date().toISOString(),
    newWorkOrders: [],
    assignments: [],
    updates: []
  }
  
  // Process anomalies from Sensor Analyst
  if (sensorAnalysis.anomalies) {
    sensorAnalysis.anomalies.forEach(anomaly => {
      const rack = racks.find(r => r.rackId === anomaly.rackId)
      
      // Only create work order if one doesn't exist and rack is not acknowledged
      if (rack && !rack.workOrderId && !rack.acknowledged && anomaly.severity === 'warning') {
        // Find best technician for this task
        const assignedTech = assignTechnician(anomaly, technicians, workOrders)
        
        const workOrder = {
          id: context.ticketCounter++,
          target: anomaly.rackId,
          issue: `${anomaly.type.toUpperCase()}: ${anomaly.message}`,
          description: `Automated work order from Sensor Analyst. ${anomaly.message} Threshold: ${anomaly.threshold}.`,
          priority: anomaly.severity === 'critical' ? 'high' : 'medium',
          status: 'open',
          assignedTo: assignedTech?.name || 'Unassigned',
          assignedToId: assignedTech?.id || null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          autoGenerated: true,
          source: 'Sensor Analyst',
          anomalyType: anomaly.type
        }
        
        plan.newWorkOrders.push(workOrder)
        workOrders.push(workOrder)
        rack.workOrderId = workOrder.id
        
        plan.assignments.push({
          workOrderId: workOrder.id,
          technician: assignedTech?.name || 'Unassigned',
          reason: assignedTech ? `Assigned to ${assignedTech.name} - ${assignedTech.specialization || 'General Technician'}` : 'No available technician'
        })
      }
    })
  }
  
  // Process trend predictions
  if (sensorAnalysis.trends) {
    sensorAnalysis.trends.forEach(trend => {
      const rack = racks.find(r => r.rackId === trend.rackId)
      
      if (rack && !rack.workOrderId && trend.confidence > 70) {
        // Create proactive work order for predicted issues
        const assignedTech = assignTechnician(
          { type: trend.type.includes('temperature') ? 'cooling' : 'power', severity: 'warning' },
          technicians,
          workOrders
        )
        
        const workOrder = {
          id: context.ticketCounter++,
          target: trend.rackId,
          issue: `PREDICTIVE: ${trend.message}`,
          description: `Proactive work order based on trend analysis. ${trend.message} Confidence: ${trend.confidence}%.`,
          priority: 'medium',
          status: 'open',
          assignedTo: assignedTech?.name || 'Unassigned',
          assignedToId: assignedTech?.id || null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          autoGenerated: true,
          source: 'Maintenance Planner (Predictive)',
          isPredictive: true
        }
        
        plan.newWorkOrders.push(workOrder)
        workOrders.push(workOrder)
        rack.workOrderId = workOrder.id
      }
    })
  }
  
  // Update shared context
  sharedContext.activeWorkOrders = workOrders.filter(wo => wo.status !== 'completed')
  sharedContext.technicianAssignments = plan.assignments
  
  return plan
}

/**
 * Ops Reporter Agent
 * Summarizes overall datacenter health, recent incidents, and AI actions
 */
export async function opsReporter(context, sensorAnalysis, maintenancePlan) {
  const { racks, workOrders, technicians, sites } = context
  
  const report = {
    agent: 'Ops Reporter',
    timestamp: new Date().toISOString(),
    summary: '',
    healthScore: 0,
    activeIssues: 0,
    technicianStatus: [],
    recentActions: [],
    recommendations: []
  }
  
  // Calculate overall health
  const totalRacks = racks.length
  const okRacks = racks.filter(r => r.status === 'ok').length
  const warningRacks = racks.filter(r => r.status === 'warning').length
  const criticalRacks = racks.filter(r => r.status === 'critical').length
  
  report.healthScore = Math.round((okRacks / totalRacks) * 100)
  report.activeIssues = warningRacks + criticalRacks
  
  // Generate human-readable summary
  let summaryParts = []
  
  if (criticalRacks > 0) {
    summaryParts.push(`${criticalRacks} critical rack${criticalRacks > 1 ? 's' : ''} requiring immediate attention`)
  }
  
  if (warningRacks > 0) {
    summaryParts.push(`${warningRacks} rack${warningRacks > 1 ? 's' : ''} in warning state`)
  }
  
  if (okRacks === totalRacks) {
    summaryParts.push('All racks operating normally')
  }
  
  const activeWorkOrders = workOrders.filter(wo => wo.status !== 'completed')
  if (activeWorkOrders.length > 0) {
    summaryParts.push(`${activeWorkOrders.length} active work order${activeWorkOrders.length > 1 ? 's' : ''}`)
  }
  
  report.summary = summaryParts.join('. ') + '.'
  
  // Technician status
  if (technicians) {
    technicians.forEach(tech => {
      const techWorkOrders = workOrders.filter(wo => wo.assignedToId === tech.id && wo.status !== 'completed')
      report.technicianStatus.push({
        name: tech.name,
        activeWorkOrders: techWorkOrders.length,
        workload: techWorkOrders.length > 3 ? 'high' : techWorkOrders.length > 1 ? 'medium' : 'low',
        specialization: tech.specialization || 'General'
      })
    })
  }
  
  // Recent AI actions
  if (maintenancePlan?.newWorkOrders) {
    maintenancePlan.newWorkOrders.forEach(wo => {
      report.recentActions.push({
        action: 'Work order created',
        target: wo.target,
        assignedTo: wo.assignedTo,
        reason: wo.source,
        timestamp: wo.createdAt
      })
    })
  }
  
  // Recommendations
  if (sensorAnalysis.riskLevel === 'critical') {
    report.recommendations.push('Immediate escalation required. Multiple critical issues detected.')
  } else if (sensorAnalysis.riskLevel === 'high') {
    report.recommendations.push('Increased monitoring recommended. Several warning conditions active.')
  }
  
  if (maintenancePlan?.newWorkOrders?.length > 0) {
    report.recommendations.push(`${maintenancePlan.newWorkOrders.length} new work order${maintenancePlan.newWorkOrders.length > 1 ? 's' : ''} created and assigned.`)
  }
  
  // Store in shared context
  sharedContext.lastAnalysis = {
    sensorAnalysis,
    maintenancePlan,
    report
  }
  
  return report
}

/**
 * Assign technician based on skill, workload, and specialization
 */
function assignTechnician(anomaly, technicians, workOrders) {
  if (!technicians || technicians.length === 0) return null
  
  // Filter available technicians (not on break, not overloaded)
  const available = technicians.filter(tech => {
    const activeWorkOrders = workOrders.filter(wo => 
      wo.assignedToId === tech.id && wo.status !== 'completed'
    ).length
    
    return tech.status === 'available' && activeWorkOrders < 5 // Max 5 active work orders
  })
  
  if (available.length === 0) return null
  
  // Score technicians based on match
  const scored = available.map(tech => {
    let score = 0
    
    // Specialization match
    if (anomaly.type === 'cooling' || anomaly.type === 'temperature') {
      if (tech.specialization?.toLowerCase().includes('cooling')) score += 10
      if (tech.specialization?.toLowerCase().includes('thermal')) score += 10
    }
    
    if (anomaly.type === 'power') {
      if (tech.specialization?.toLowerCase().includes('power')) score += 10
      if (tech.specialization?.toLowerCase().includes('electrical')) score += 10
    }
    
    // Workload (prefer less busy)
    const activeWorkOrders = workOrders.filter(wo => 
      wo.assignedToId === tech.id && wo.status !== 'completed'
    ).length
    score += (5 - activeWorkOrders) * 2
    
    // Certification level
    if (tech.certificationLevel === 'senior') score += 5
    if (tech.certificationLevel === 'expert') score += 10
    
    return { tech, score }
  })
  
  // Sort by score and return best match
  scored.sort((a, b) => b.score - a.score)
  return scored[0]?.tech || null
}

/**
 * Orchestrate all three agents together
 */
export async function orchestrateAgents(context) {
  // Step 1: Sensor Analyst monitors and detects
  const sensorAnalysis = await sensorAnalyst(context)
  
  // Step 2: Maintenance Planner creates work orders
  const maintenancePlan = await maintenancePlanner(context, sensorAnalysis)
  
  // Step 3: Ops Reporter summarizes
  const report = await opsReporter(context, sensorAnalysis, maintenancePlan)
  
  return {
    timestamp: new Date().toISOString(),
    sensorAnalysis,
    maintenancePlan,
    report,
    sharedContext: {
      riskLevel: sensorAnalysis.riskLevel,
      activeWorkOrders: sharedContext.activeWorkOrders.length,
      recentEvents: sharedContext.recentEvents.slice(-10)
    }
  }
}

/**
 * Get shared context for OpsGPT memory
 */
export function getSharedContext() {
  return sharedContext
}

/**
 * Add event to shared context
 */
export function addToContext(event) {
  sharedContext.recentEvents.push({
    ...event,
    timestamp: new Date().toISOString()
  })
  
  if (sharedContext.recentEvents.length > MAX_CONTEXT_ITEMS) {
    sharedContext.recentEvents.shift()
  }
}

