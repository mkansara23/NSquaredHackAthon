/**
 * Technician Digital Twin System
 * Manages technician profiles, assignments, and workload balancing
 */

// Simulated technician database
let technicians = [
  {
    id: 1,
    name: 'Lina Chen',
    specialization: 'Cooling Systems',
    certificationLevel: 'expert',
    shift: 'day', // day, night, on-call
    status: 'available', // available, busy, on-break, off-duty
    activeWorkOrders: 0,
    completedToday: 0,
    fatigueLevel: 0, // 0-100, increases with work
    location: 'Dallas',
    skills: ['cooling', 'thermal', 'hvac'],
    maxConcurrent: 5
  },
  {
    id: 2,
    name: 'Marcus Rodriguez',
    specialization: 'Power & Electrical',
    certificationLevel: 'senior',
    shift: 'day',
    status: 'available',
    activeWorkOrders: 0,
    completedToday: 0,
    fatigueLevel: 0,
    location: 'Dallas',
    skills: ['power', 'electrical', 'ups'],
    maxConcurrent: 4
  },
  {
    id: 3,
    name: 'Sarah Kim',
    specialization: 'General Maintenance',
    certificationLevel: 'senior',
    shift: 'day',
    status: 'available',
    activeWorkOrders: 0,
    completedToday: 0,
    fatigueLevel: 0,
    location: 'Dallas',
    skills: ['general', 'diagnostics', 'repair'],
    maxConcurrent: 6
  },
  {
    id: 4,
    name: 'David Park',
    specialization: 'Cooling Systems',
    certificationLevel: 'senior',
    shift: 'night',
    status: 'available',
    activeWorkOrders: 0,
    completedToday: 0,
    fatigueLevel: 0,
    location: 'Singapore',
    skills: ['cooling', 'thermal'],
    maxConcurrent: 5
  },
  {
    id: 5,
    name: 'Emma Thompson',
    specialization: 'Power & Electrical',
    certificationLevel: 'expert',
    shift: 'day',
    status: 'available',
    activeWorkOrders: 0,
    completedToday: 0,
    fatigueLevel: 0,
    location: 'Frankfurt',
    skills: ['power', 'electrical', 'generator'],
    maxConcurrent: 4
  },
  {
    id: 6,
    name: 'James Wilson',
    specialization: 'General Maintenance',
    certificationLevel: 'senior',
    shift: 'on-call',
    status: 'available',
    activeWorkOrders: 0,
    completedToday: 0,
    fatigueLevel: 0,
    location: 'Tokyo',
    skills: ['general', 'emergency', 'diagnostics'],
    maxConcurrent: 5
  }
]

/**
 * Get all technicians
 */
export function getTechnicians(location = null) {
  if (location) {
    return technicians.filter(t => t.location === location)
  }
  return technicians
}

/**
 * Get technician by ID
 */
export function getTechnicianById(id) {
  return technicians.find(t => t.id === id)
}

/**
 * Update technician workload
 */
export function updateTechnicianWorkload(technicianId, workOrders) {
  const tech = technicians.find(t => t.id === technicianId)
  if (!tech) return
  
  const active = workOrders.filter(wo => 
    wo.assignedToId === technicianId && wo.status !== 'completed'
  ).length
  
  tech.activeWorkOrders = active
  
  // Update fatigue based on active work orders
  tech.fatigueLevel = Math.min(100, active * 15)
  
  // Update status based on workload
  if (active >= tech.maxConcurrent) {
    tech.status = 'busy'
  } else if (active > 0) {
    tech.status = 'available'
  }
  
  return tech
}

/**
 * Assign work order to best technician
 */
export function assignWorkOrder(workOrder, issueType, location = 'Dallas') {
  // Filter available technicians
  const available = technicians.filter(tech => {
    // Must be in same location (or on-call)
    if (tech.location !== location && tech.shift !== 'on-call') return false
    
    // Must be available or not too busy
    if (tech.status === 'off-duty' || tech.status === 'on-break') return false
    
    // Check workload
    if (tech.activeWorkOrders >= tech.maxConcurrent) return false
    
    // Check shift
    const currentHour = new Date().getHours()
    if (tech.shift === 'day' && (currentHour < 8 || currentHour > 17)) return false
    if (tech.shift === 'night' && (currentHour >= 8 && currentHour <= 17)) return false
    
    return true
  })
  
  if (available.length === 0) return null
  
  // Score technicians
  const scored = available.map(tech => {
    let score = 0
    
    // Specialization match
    const issueLower = issueType?.toLowerCase() || ''
    if (issueLower.includes('cooling') || issueLower.includes('temperature') || issueLower.includes('thermal')) {
      if (tech.specialization?.toLowerCase().includes('cooling')) score += 20
      if (tech.skills?.some(s => ['cooling', 'thermal', 'hvac'].includes(s))) score += 10
    }
    
    if (issueLower.includes('power') || issueLower.includes('electrical')) {
      if (tech.specialization?.toLowerCase().includes('power')) score += 20
      if (tech.skills?.some(s => ['power', 'electrical'].includes(s))) score += 10
    }
    
    // Workload (prefer less busy)
    score += (tech.maxConcurrent - tech.activeWorkOrders) * 5
    
    // Certification level
    if (tech.certificationLevel === 'expert') score += 10
    if (tech.certificationLevel === 'senior') score += 5
    
    // Fatigue (prefer less fatigued)
    score += (100 - tech.fatigueLevel) / 10
    
    return { tech, score }
  })
  
  // Sort and return best match
  scored.sort((a, b) => b.score - a.score)
  const assigned = scored[0]?.tech
  
  if (assigned) {
    assigned.activeWorkOrders++
    if (assigned.activeWorkOrders >= assigned.maxConcurrent) {
      assigned.status = 'busy'
    }
  }
  
  return assigned
}

/**
 * Complete work order (update technician stats)
 */
export function completeWorkOrder(technicianId) {
  const tech = technicians.find(t => t.id === technicianId)
  if (tech) {
    tech.activeWorkOrders = Math.max(0, tech.activeWorkOrders - 1)
    tech.completedToday++
    tech.fatigueLevel = Math.max(0, tech.fatigueLevel - 10)
    
    if (tech.activeWorkOrders < tech.maxConcurrent && tech.status === 'busy') {
      tech.status = 'available'
    }
  }
}

/**
 * Reset daily stats (call at start of day)
 */
export function resetDailyStats() {
  technicians.forEach(tech => {
    tech.completedToday = 0
    tech.fatigueLevel = Math.max(0, tech.fatigueLevel - 20) // Reduce fatigue overnight
  })
}

// Export technicians array for direct access
export { technicians }

