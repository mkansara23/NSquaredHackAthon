// Intent parsing for natural language commands
// Accepts optional rackData parameter to query actual rack information
export async function parseCommand(command, rackData = null) {
  const lowerCommand = command.toLowerCase().trim()

  // Overheating detection - now queries actual rack data if available
  if (lowerCommand.includes('overheat') || lowerCommand.includes('overheating')) {
    const rackMatch = command.match(/rack\s*(\d+)/i) || command.match(/r\s*(\d+)/i)
    
    if (rackData && rackData.length > 0) {
      // Query actual rack data
      const overheatingRacks = rackData.filter(
        (r) => r.status === 'critical' || (r.temp && r.temp > 85)
      )
      
      if (rackMatch) {
        const rackNumber = rackMatch[1]
        const rackId = `Rack ${rackNumber}`
        const rack = rackData.find((r) => (r.id || r.rackId) === rackId)
        
        if (rack) {
          return {
            action: 'overheating',
            message: rack.status === 'critical' || rack.temp > 85
              ? `Rack ${rackNumber} is overheating. Temperature: ${rack.temp}°C (Critical)`
              : `Rack ${rackNumber} is operating normally. Temperature: ${rack.temp}°C`,
            data: {
              title: rack.status === 'critical' || rack.temp > 85
                ? `⚠️ Overheating Detected`
                : `✅ Rack ${rackNumber} Normal`,
              status: rack.status === 'critical' || rack.temp > 85 ? 'Critical' : 'Normal',
              message: `Temperature: ${rack.temp}°C | Power: ${rack.power}% | Status: ${rack.status}`,
              racks: [rackId],
            },
          }
        }
      }
      
      if (overheatingRacks.length > 0) {
        return {
          action: 'overheating',
          message: `Found ${overheatingRacks.length} overheating rack(s): ${overheatingRacks.map((r) => r.id || r.rackId).join(', ')}`,
          data: {
            title: `⚠️ Overheating Detected`,
            status: `${overheatingRacks.length} rack(s)`,
            message: `Temperature exceeds safe limits. Immediate attention required.`,
            racks: overheatingRacks.map((r) => r.id || r.rackId),
          },
        }
      }
    }
    
    // Fallback if no rack data
    const rackNumber = rackMatch ? rackMatch[1] : '12'
    return {
      action: 'overheating',
      message: `Found overheating servers in Rack ${rackNumber}. Temperature: 82°C (Critical)`,
      data: {
        title: `⚠️ Overheating Detected`,
        status: `Rack ${rackNumber} - Critical`,
        message: `Temperature exceeds safe operating limits. Immediate attention required.`,
        racks: [`Rack ${rackNumber}`],
      },
    }
  }

  // Create ticket/work order
  if (
    lowerCommand.includes('ticket') ||
    lowerCommand.includes('log') ||
    lowerCommand.includes('create') ||
    lowerCommand.includes('maintenance')
  ) {
    const rackMatch = command.match(/rack\s*(\d+)/i) || command.match(/r\s*(\d+)/i)
    const nodeMatch = command.match(/node\s*(\w+)/i) || command.match(/n\s*(\w+)/i)
    const issueMatch = command.match(/fan|temperature|power|vibration|repair|issue/i)
    
    const target = rackMatch ? `Rack ${rackMatch[1]}` : nodeMatch ? `Node ${nodeMatch[1]}` : 'Rack 12'
    const issue = issueMatch ? issueMatch[0] : 'general maintenance'
    const ticketId = Math.floor(Math.random() * 900) + 100

    return {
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
    }
  }

  // Summary commands
  if (
    lowerCommand.includes('summary') ||
    lowerCommand.includes('summarize') ||
    lowerCommand.includes('shift') ||
    lowerCommand.includes('last')
  ) {
    const pendingTickets = Math.floor(Math.random() * 5) + 2
    const completedTickets = Math.floor(Math.random() * 10) + 5
    const criticalRacks = Math.floor(Math.random() * 3)

    return {
      action: 'summary',
      message: `Shift Summary: ${pendingTickets} pending tickets, ${completedTickets} completed, ${criticalRacks} critical racks`,
      data: {
        title: `📊 Shift Summary`,
        status: 'Last 8 hours',
        message: `${pendingTickets} pending work orders, ${completedTickets} completed tasks. ${criticalRacks > 0 ? `${criticalRacks} rack(s) require attention.` : 'All systems operational.'}`,
        pending: pendingTickets,
        completed: completedTickets,
        critical: criticalRacks,
      },
    }
  }

  // Show rack status - queries actual rack data if available
  if (lowerCommand.includes('rack') && (lowerCommand.includes('status') || lowerCommand.includes('show') || lowerCommand.includes('details'))) {
    const rackMatch = command.match(/rack\s*(\d+)/i) || command.match(/r\s*(\d+)/i)
    
    if (rackMatch && rackData && rackData.length > 0) {
      const rackNumber = rackMatch[1]
      const rackId = `Rack ${rackNumber}`
      const rack = rackData.find((r) => (r.id || r.rackId) === rackId)
      
      if (rack) {
        return {
          action: 'rack_status',
          message: `${rackId} status: Temperature ${rack.temp}°C, Power ${rack.power}%, Uptime ${rack.uptime} days`,
          data: {
            title: `📡 ${rackId} Status`,
            status: rack.status,
            message: `Temperature: ${rack.temp}°C | Power: ${rack.power}% | Uptime: ${rack.uptime} days | Nodes: ${rack.nodes || 'N/A'}`,
            rack: rackId,
            racks: [rackId],
            temperature: rack.temp,
            power: rack.power,
          },
        }
      }
    }
    
    // Fallback
    const rackNumber = rackMatch ? rackMatch[1] : '12'
    const temp = Math.floor(Math.random() * 20) + 55
    const power = Math.floor(Math.random() * 30) + 50

    return {
      action: 'rack_status',
      message: `Rack ${rackNumber} status: Temperature ${temp}°C, Power ${power}%`,
      data: {
        title: `📡 Rack ${rackNumber} Status`,
        status: temp > 70 ? 'Warning' : 'Normal',
        message: `Temperature: ${temp}°C | Power Load: ${power}% | Status: ${temp > 70 ? 'Elevated temperature detected' : 'Operating normally'}`,
        rack: rackNumber,
        racks: [`Rack ${rackNumber}`],
        temperature: temp,
        power,
      },
    }
  }

  // Average temperature query
  if (lowerCommand.includes('average') && (lowerCommand.includes('temp') || lowerCommand.includes('temperature'))) {
    if (rackData && rackData.length > 0) {
      const avgTemp = rackData.reduce((sum, r) => sum + (r.temp || 0), 0) / rackData.length
      const criticalCount = rackData.filter((r) => r.status === 'critical').length
      const warningCount = rackData.filter((r) => r.status === 'warning').length
      
      return {
        action: 'average_temp',
        message: `Average temperature across all racks: ${Math.round(avgTemp)}°C. ${criticalCount} critical, ${warningCount} warning.`,
        data: {
          title: `📊 Average Temperature`,
          status: `${Math.round(avgTemp)}°C`,
          message: `Average: ${Math.round(avgTemp)}°C | Critical: ${criticalCount} | Warning: ${warningCount} | Total: ${rackData.length} racks`,
          racks: rackData.map((r) => r.id || r.rackId),
        },
      }
    }
  }

  // Which racks are overheating query
  if (lowerCommand.includes('which') && lowerCommand.includes('overheat')) {
    if (rackData && rackData.length > 0) {
      const overheatingRacks = rackData.filter(
        (r) => r.status === 'critical' || (r.temp && r.temp > 85)
      )
      
      return {
        action: 'overheating',
        message: overheatingRacks.length > 0
          ? `Found ${overheatingRacks.length} overheating rack(s): ${overheatingRacks.map((r) => r.id || r.rackId).join(', ')}`
          : 'No overheating racks detected. All systems operating normally.',
        data: {
          title: overheatingRacks.length > 0 ? `⚠️ Overheating Racks` : `✅ All Clear`,
          status: `${overheatingRacks.length} rack(s)`,
          message: overheatingRacks.length > 0
            ? `Temperature exceeds safe limits. Immediate attention required.`
            : 'All racks operating within normal temperature ranges.',
          racks: overheatingRacks.map((r) => r.id || r.rackId),
        },
      }
    }
  }

  // Default response
  return {
    action: 'general',
    message: 'Command received. How can I assist you with the data center?',
    data: {
      title: '✅ Command Acknowledged',
      status: 'Ready',
      message: 'I can help with rack status, work orders, summaries, and more. Try: "Show overheating servers" or "Create a ticket for Rack 12"',
    },
  }
}

