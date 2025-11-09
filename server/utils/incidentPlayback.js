/**
 * Incident Playback System
 * Records and replays how critical events unfolded
 */

// Store incident timelines
const incidentTimelines = []

const MAX_TIMELINE_LENGTH = 200

/**
 * Record an event in the incident timeline
 */
export function recordEvent(rackId, eventType, data) {
  const event = {
    id: Date.now() + Math.random(),
    timestamp: new Date().toISOString(),
    rackId,
    eventType, // 'status_change', 'work_order_created', 'technician_assigned', 'work_order_completed', 'ai_analysis'
    data
  }
  
  // Find or create timeline for this rack
  let timeline = incidentTimelines.find(t => t.rackId === rackId && !t.resolved)
  
  if (!timeline) {
    timeline = {
      rackId,
      incidentId: `INC-${Date.now()}`,
      startTime: new Date().toISOString(),
      resolved: false,
      events: []
    }
    incidentTimelines.push(timeline)
  }
  
  timeline.events.push(event)
  
  // Mark as resolved if work order completed
  if (eventType === 'work_order_completed' && data.status === 'completed') {
    timeline.resolved = true
    timeline.endTime = new Date().toISOString()
  }
  
  // Limit timeline length
  if (incidentTimelines.length > MAX_TIMELINE_LENGTH) {
    incidentTimelines.shift()
  }
  
  return event
}

/**
 * Get incident timeline for a rack
 */
export function getIncidentTimeline(rackId, includeResolved = false) {
  if (includeResolved) {
    return incidentTimelines.filter(t => t.rackId === rackId)
  }
  return incidentTimelines.filter(t => t.rackId === rackId && !t.resolved)
}

/**
 * Get all recent incidents
 */
export function getRecentIncidents(limit = 20) {
  return incidentTimelines
    .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
    .slice(0, limit)
}

/**
 * Get incident by ID
 */
export function getIncidentById(incidentId) {
  return incidentTimelines.find(t => t.incidentId === incidentId)
}

/**
 * Format timeline for playback
 */
export function formatTimelineForPlayback(timeline) {
  const playback = {
    incidentId: timeline.incidentId,
    rackId: timeline.rackId,
    startTime: timeline.startTime,
    endTime: timeline.endTime,
    duration: timeline.endTime 
      ? Math.round((new Date(timeline.endTime) - new Date(timeline.startTime)) / 1000 / 60)
      ) : null,
    resolved: timeline.resolved,
    steps: timeline.events.map((event, index) => ({
      step: index + 1,
      timestamp: event.timestamp,
      type: event.eventType,
      description: formatEventDescription(event),
      data: event.data
    }))
  }
  
  return playback
}

/**
 * Format event description for human readability
 */
function formatEventDescription(event) {
  switch (event.eventType) {
    case 'status_change':
      return `${event.data.rackId} status changed from ${event.data.previousStatus} to ${event.data.newStatus}`
    
    case 'work_order_created':
      return `Work order #${event.data.workOrderId} created: ${event.data.issue}`
    
    case 'technician_assigned':
      return `Work order #${event.data.workOrderId} assigned to ${event.data.technician}`
    
    case 'work_order_started':
      return `${event.data.technician} started work on ${event.data.rackId}`
    
    case 'work_order_completed':
      return `Work order #${event.data.workOrderId} completed by ${event.data.technician}`
    
    case 'ai_analysis':
      return `OpsGPT analyzed: ${event.data.summary || 'System analysis performed'}`
    
    default:
      return `Event: ${event.eventType}`
  }
}

/**
 * Get playback data for UI
 */
export function getPlaybackData(incidentId) {
  const timeline = getIncidentById(incidentId)
  if (!timeline) return null
  
  return formatTimelineForPlayback(timeline)
}

