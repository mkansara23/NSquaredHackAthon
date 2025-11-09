// Gemini AI integration with structured JSON responses
// Falls back to local parsing if API key is not available

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ''

/**
 * Process AI command with Gemini API or fallback to local parsing
 * Returns structured JSON response with markdown support
 */
export async function processAICommand(command, rackData = null) {
  // If Gemini API key is available, use it
  if (GEMINI_API_KEY) {
    try {
      return await processWithGemini(command, rackData)
    } catch (error) {
      console.warn('Gemini API failed, using fallback:', error)
      return processWithFallback(command, rackData)
    }
  }

  // Fallback to local parsing
  return processWithFallback(command, rackData)
}

/**
 * Process command with Google Gemini API using REST API
 */
async function processWithGemini(command, rackData) {
  const systemPrompt = `You are an AI assistant for a data center management system. 
You help technicians monitor and manage server racks, work orders, and data center operations.
Always respond with structured information in markdown format.
When mentioning racks, include their IDs clearly.
Current rack data: ${rackData ? JSON.stringify(rackData.slice(0, 5)) : 'No data available'}`

  const API_URL = `https://generativeai.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: `${systemPrompt}\n\nUser query: ${command}`,
            },
          ],
        },
      ],
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Gemini API request failed: ${errorText}`)
  }

  const data = await response.json()
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text || 'I apologize, I could not process that request.'

  // Parse structured response
  return {
    type: 'markdown',
    content: content,
    data: extractStructuredData(content, rackData),
    message: content,
  }
}

/**
 * Fallback processing with local intent parsing
 */
function processWithFallback(command, rackData) {
  const lowerCommand = command.toLowerCase().trim()

  // Overheating detection
  if (lowerCommand.includes('overheat') || lowerCommand.includes('overheating')) {
    const overheatingRacks = rackData ? rackData.filter((r) => r.status === 'critical' || (r.temp && r.temp > 85)).slice(0, 5) : []
    
    return {
      type: 'markdown',
      content: overheatingRacks.length > 0
        ? `## ⚠️ Overheating Racks Detected\n\nFound **${overheatingRacks.length}** critical rack(s):\n\n${overheatingRacks.map(r => `- **${r.id || r.rackId}**: ${r.temp}°C (${r.status})`).join('\n')}`
        : '## ✅ All Clear\n\nNo overheating racks detected. All systems operating normally.',
      data: {
        racks: overheatingRacks.map((r) => r.id || r.rackId),
        type: 'overheating',
      },
      message: overheatingRacks.length > 0
        ? `Found ${overheatingRacks.length} overheating rack(s)`
        : 'No overheating racks detected',
    }
  }

  // Average temperature
  if (lowerCommand.includes('average') && lowerCommand.includes('temp')) {
    if (rackData && rackData.length > 0) {
      const avgTemp = rackData.reduce((sum, r) => sum + (r.temp || 0), 0) / rackData.length
      const critical = rackData.filter((r) => r.status === 'critical').length
      const warning = rackData.filter((r) => r.status === 'warning').length

      return {
        type: 'markdown',
        content: `## 📊 Average Temperature Report\n\n- **Average**: ${Math.round(avgTemp)}°C\n- **Critical Racks**: ${critical}\n- **Warning Racks**: ${warning}\n- **Total Racks**: ${rackData.length}`,
        data: {
          averageTemp: Math.round(avgTemp),
          critical,
          warning,
          total: rackData.length,
        },
        message: `Average temperature: ${Math.round(avgTemp)}°C`,
      }
    }
  }

  // Rack status query
  const rackMatch = command.match(/rack\s*(\d+)/i)
  if (rackMatch && rackData) {
    const rackNumber = rackMatch[1]
    const rackId = `Rack ${rackNumber}`
    const rack = rackData.find((r) => (r.id || r.rackId) === rackId)

    if (rack) {
      return {
        type: 'markdown',
        content: `## 📡 ${rackId} Status\n\n- **Temperature**: ${rack.temp}°C\n- **Power**: ${rack.power}%\n- **Uptime**: ${rack.uptime} days\n- **Status**: ${rack.status}\n- **Nodes**: ${rack.nodes || 'N/A'}`,
        data: {
          racks: [rackId],
          rack,
        },
        message: `${rackId} status retrieved`,
      }
    }
  }

  // Default response
  return {
    type: 'markdown',
    content: `## 🤖 AI Assistant\n\nI can help you with:\n\n- **Rack Status**: "Show Rack 5 status"\n- **Overheating**: "Which racks are overheating?"\n- **Temperature**: "What's the average temperature?"\n- **Work Orders**: "Show open work orders"\n\nHow can I assist you?`,
    data: {},
    message: 'How can I assist you?',
  }
}

/**
 * Extract structured data from markdown response
 */
function extractStructuredData(content, rackData) {
  const data = {}
  
  // Extract rack IDs mentioned
  const rackMatches = content.match(/Rack\s+\d+/gi)
  if (rackMatches) {
    data.racks = [...new Set(rackMatches)]
  }

  // Extract numbers (temperatures, counts, etc.)
  const numbers = content.match(/\d+/g)
  if (numbers) {
    data.numbers = numbers.map(Number)
  }

  return data
}

