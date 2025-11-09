# NMC² OpsMind

**AI-Powered Datacenter Co-Pilot for Technicians**

Built for NVIDIA's HackUTD Challenge - An intelligent agent system that uses multi-step reasoning to plan and execute datacenter operations like power checks, maintenance tasks, and environmental monitoring.

![NMC² OpsMind](https://img.shields.io/badge/Status-Operational-18a0fb?style=for-the-badge)
![NVIDIA HackUTD](https://img.shields.io/badge/NVIDIA-HackUTD-76b900?style=for-the-badge)

## 🎯 Overview

NMC² OpsMind is a web application that simulates an intelligent AI agent capable of:

1. **Parsing technician commands** (typed or spoken)
2. **Planning multi-step actions** with reasoning chains
3. **Calling internal/external APIs** to execute operations
4. **Displaying results** on a live dashboard with real-time visualizations

The system demonstrates reasoning beyond a single prompt, multi-step workflow orchestration, and integration with external APIs and tools.

## ✨ Core Features

### AI Reasoning & Workflow Orchestration

- **Multi-step reasoning**: Agent breaks down complex commands into sequential steps
- **Workflow visualization**: Real-time display of reasoning chain and execution steps
- **API integration**: Calls to sensors, tickets, alerts, and logs endpoints
- **Error handling**: Graceful error recovery and reporting

### Dashboard Components

- **Sensor Metrics Panel**: Real-time temperature, power, humidity, and voltage monitoring with trend charts
- **Work Orders & Tickets Panel**: Create, view, and manage maintenance tickets
- **System Logs Panel**: Filterable log viewer with severity levels
- **AI Command Console**: Interactive chat interface with reasoning visualization

### Voice & Text Commands

- **Voice recognition**: Web Speech API for hands-free operation
- **Natural language processing**: Understands commands like:
  - "Check power draw in Zone C"
  - "Monitor temperature"
  - "Create ticket for Rack 5 about fan issue"
  - "Generate shift summary"

## 🏗️ Architecture

### Reasoning Architecture

The system uses a **multi-agent simulation** approach:

1. **Intent Parser**: Analyzes user commands and determines intent
2. **Sensor Analyst**: Fetches and evaluates sensor data against thresholds
3. **Maintenance Planner**: Creates and manages work tickets
4. **Ops Reporter**: Generates summaries and visualizations

### Workflow Example

**User Command**: "Check power draw in Zone C and open a maintenance ticket if it's too high."

**Agent Process**:

1. **Step 1**: Fetch sensor data for Zone C
2. **Step 2**: Evaluate if power draw exceeds threshold (70%)
3. **Step 3**: If yes → Create maintenance ticket
4. **Step 4**: Create alert notification
5. **Result**: Human-readable summary with ticket ID

### Technology Stack

**Frontend**:

- React 18 + Vite
- Tailwind CSS (Figma-like design system)
- Framer Motion (animations)
- Chart.js (data visualizations)
- Web Speech API (voice commands)

**Backend**:

- Node.js + Express
- Simulated sensor data with live updates
- RESTful API endpoints
- Multi-step workflow orchestration

**AI Agent**:

- Custom reasoning engine (`server/agents/opsmindAgent.js`)
- Async/await pattern for sequential execution
- Error handling and rollback capabilities

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Modern browser with Web Speech API support (Chrome/Edge recommended)

### Installation

```bash
# Install dependencies
npm install
```

### Running the Application

**Option 1: Run both frontend and backend separately**

```bash
# Terminal 1: Start backend server
npm run server

# Terminal 2: Start frontend dev server
npm run dev
```

**Option 2: Use the concurrent script (if available)**

```bash
npm run dev:all
```

The application will be available at:

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001

## 📡 API Endpoints

### Sensor Endpoints

#### `GET /api/sensors`

Get current sensor readings (temperature, power, humidity, voltage).

**Query Parameters**:

- `zone` (optional): Filter by zone (e.g., "Zone C")
- `rack` (optional): Filter by rack ID
- `type` (optional): Filter by sensor type (temperature, power, humidity, voltage)

**Response**:

```json
[
  {
    "rackId": "Rack 1",
    "zone": "Zone A",
    "temperature": 72,
    "power": 65,
    "humidity": 48,
    "voltage": 208.5,
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
]
```

#### `GET /api/sensors/history`

Get historical sensor data.

**Query Parameters**:

- `type` (required): Sensor type (temperature, power, humidity, voltage)
- `limit` (optional): Number of records (default: 50)

### Ticket Endpoints

#### `GET /api/tickets`

Get all work tickets.

**Query Parameters**:

- `status` (optional): Filter by status (open, in-progress, completed)

#### `POST /api/tickets`

Create a new work ticket.

**Request Body**:

```json
{
  "target": "Rack 5",
  "issue": "Fan malfunction",
  "priority": "high",
  "description": "Fan not spinning, temperature rising"
}
```

#### `PATCH /api/tickets/:id`

Update ticket status.

**Request Body**:

```json
{
  "status": "in-progress",
  "notes": "Technician assigned"
}
```

### Alert Endpoints

#### `GET /api/alerts`

Get system alerts.

**Query Parameters**:

- `severity` (optional): Filter by severity (info, warning, critical)
- `limit` (optional): Number of records (default: 50)

#### `POST /api/alerts`

Create a new alert.

**Request Body**:

```json
{
  "message": "High power draw detected",
  "severity": "warning",
  "source": "opsmind-agent",
  "data": {
    "rackId": "Rack 5",
    "power": 75
  }
}
```

### Log Endpoints

#### `GET /api/logs`

Get system logs.

**Query Parameters**:

- `level` (optional): Filter by log level (info, warning, critical, error)
- `limit` (optional): Number of records (default: 100)

### AI Agent Endpoint

#### `POST /api/agent/execute`

Execute a multi-step AI workflow.

**Request Body**:

```json
{
  "command": "Check power draw in Zone C and create a ticket if it's too high"
}
```

**Response**:

```json
{
  "command": "Check power draw in Zone C...",
  "steps": [
    {
      "step": 1,
      "name": "Fetch Sensor Data",
      "status": "completed",
      "details": "Fetching power draw data for Zone C",
      "result": "Retrieved 5 sensor readings",
      "data": [...]
    },
    {
      "step": 2,
      "name": "Evaluate Threshold",
      "status": "completed",
      "details": "Checking if power draw exceeds 70% threshold",
      "result": "Found 2 sensors exceeding threshold",
      "data": { "threshold": 70, "highPowerCount": 2 }
    },
    {
      "step": 3,
      "name": "Create Maintenance Ticket",
      "status": "completed",
      "details": "Creating work order for high power draw",
      "result": "Ticket #101 created for Rack 3",
      "data": { "id": 101, "target": "Rack 3", ... }
    }
  ],
  "reasoning": [
    {
      "step": 1,
      "agent": "Intent Parser",
      "action": "parse_command",
      "reasoning": "Analyzing command: 'Check power draw...'",
      "result": "Command parsed successfully"
    },
    {
      "step": 2,
      "agent": "Sensor Analyst",
      "action": "fetch_sensors",
      "reasoning": "Retrieved power data from 5 sensors",
      "result": [...]
    }
  ],
  "result": {
    "success": true,
    "message": "Power draw check completed. Found 2 sensor(s) exceeding threshold. Ticket #101 created for Rack 3.",
    "summary": {
      "sensorsChecked": 5,
      "sensorsAboveThreshold": 2,
      "ticketCreated": 101,
      "highestPower": 75
    }
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## 🎮 Usage Examples

### Example 1: Power Monitoring Workflow

**Command**: "Check power draw in Zone C"

**Agent Execution**:

1. Fetches all sensors in Zone C
2. Evaluates power readings against 70% threshold
3. Creates ticket if threshold exceeded
4. Generates alert notification
5. Returns summary with statistics

### Example 2: Temperature Monitoring

**Command**: "Monitor temperature"

**Agent Execution**:

1. Fetches temperature data from all sensors
2. Calculates averages and identifies anomalies
3. Creates alerts for critical temperatures
4. Returns environmental summary

### Example 3: Ticket Creation

**Command**: "Create ticket for Rack 5 about fan issue"

**Agent Execution**:

1. Parses rack number and issue type
2. Creates work ticket with appropriate priority
3. Logs action in system logs
4. Returns ticket confirmation

### Example 4: Shift Summary

**Command**: "Generate shift summary"

**Agent Execution**:

1. Collects all tickets, alerts, and sensor data
2. Calculates statistics (open tickets, critical alerts, averages)
3. Generates human-readable summary
4. Returns comprehensive report

## 📁 Project Structure

```
NSquaredHackAthon/
├── server/
│   ├── index.js                 # Express API server
│   └── agents/
│       └── opsmindAgent.js      # AI reasoning engine
├── src/
│   ├── components/
│   │   ├── SensorMetrics.jsx    # Sensor monitoring panel
│   │   ├── TicketsPanel.jsx    # Work orders management
│   │   ├── SystemLogs.jsx      # Log viewer
│   │   ├── AICommandConsole.jsx # AI chat interface
│   │   ├── Header.jsx          # App header
│   │   ├── Navigation.jsx      # Sidebar navigation
│   │   └── ...
│   ├── pages/
│   │   ├── OpsMind.jsx         # Main OpsMind dashboard
│   │   ├── Dashboard.jsx       # Legacy dashboard
│   │   └── ...
│   ├── hooks/
│   │   └── useRackData.js      # Rack data hook
│   ├── store/
│   │   └── useAppStore.js      # Zustand state management
│   ├── utils/
│   │   └── geminiAI.js         # Gemini AI integration (optional)
│   └── App.jsx                 # Main app component
├── package.json
└── README.md
```

## 🔧 Configuration

### Sensor Thresholds

Default thresholds (configurable in `opsmindAgent.js`):

- **Power Draw**: 70%
- **Temperature**: 80°C
- **Humidity**: 55%
- **Voltage**: 207-209V range

### Agent Configuration

The AI agent can be extended with additional workflows by modifying `server/agents/opsmindAgent.js`. Add new command patterns in the `executeWorkflow` function.

## 🎨 Design System

The application uses a **Figma-inspired design system**:

- **Colors**: Minimal palette with Figma blue (#18a0fb) as primary
- **Typography**: Inter font family
- **Shadows**: Subtle box-shadows for depth
- **Borders**: Clean 1px borders with low opacity
- **Spacing**: Consistent 4px/8px grid system

## 🧪 Testing Workflows

### Test Power Check Workflow

1. Open AI Command Console
2. Type: "Check power draw in Zone C"
3. Observe reasoning chain visualization
4. Verify ticket creation if threshold exceeded

### Test Temperature Monitoring

1. Navigate to Sensor Metrics tab
2. Observe real-time temperature charts
3. Use AI command: "Monitor temperature"
4. Check alerts panel for critical temperatures

### Test Ticket Management

1. Navigate to Work Orders tab
2. Click "+" to create new ticket
3. Fill in target, issue, and priority
4. Update ticket status through workflow

## 🚀 Production Build

```bash
# Build frontend
npm run build

# Preview production build
npm run preview
```

## 📝 Development Notes

### Adding New Workflows

1. Edit `server/agents/opsmindAgent.js`
2. Add new command pattern in `executeWorkflow`
3. Define workflow steps
4. Add API calls as needed
5. Return structured result with steps and reasoning

### Extending API Endpoints

1. Add new endpoint in `server/index.js`
2. Update frontend components to consume new endpoint
3. Add to AI agent if needed for workflows

## 🎯 HackUTD Challenge Alignment

This project demonstrates:

✅ **Reasoning beyond a single prompt**: Multi-step workflow planning  
✅ **Multi-step workflow orchestration**: Sequential API calls with error handling  
✅ **Integration with external APIs**: Sensor, ticket, alert, and log endpoints  
✅ **Real-world utility**: Practical datacenter operations management  
✅ **Clear impact**: Reduces manual work, improves response time

## 📄 License

Built for NVIDIA's HackUTD Challenge - NSquared Hackathon.

---

**NMC² OpsMind** - _Intelligent datacenter operations, powered by AI reasoning._ 🚀
