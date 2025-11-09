# DataDash - AI-Powered Datacenter Operations Platform

**Built for NVIDIA x NMC² HackUTD Challenge**

DataDash is an intelligent, AI-driven datacenter operations platform that demonstrates multi-step reasoning, workflow orchestration, API integration, and voice-enabled interaction. It helps datacenter technicians monitor, diagnose, and manage racks efficiently with predictive analytics and automated work order management.

## 🎯 Project Vision

DataDash doesn't just _report_ metrics — it _understands_ them, _predicts_ problems, and _acts_ intelligently. The platform showcases:

1. **Reasoning beyond a single prompt** - Multi-agent AI system with shared context
2. **Workflow orchestration** - Automated work order creation and technician assignment
3. **API integration** - Real system data + weather API for realistic simulations
4. **Real-world practicality** - Predictive failure modeling, sustainability metrics, multi-site support

## ✨ Key Features

### 🤖 Multi-Agent AI System (OpsGPT)

Three cooperating AI sub-agents work together:

- **Sensor Analyst**: Monitors `/api/racks`, detects anomalies, flags issues
- **Maintenance Planner**: Creates/updates work orders, assigns technicians, tracks resolution
- **Ops Reporter**: Summarizes datacenter health, recent incidents, AI actions

All agents share context and orchestrate responses automatically every 10 seconds.

### 🔮 Predictive Failure Modeling

- Uses rolling averages and trend analysis to predict when racks might become critical
- Generates proactive alerts: _"Rack 9 trending toward overheating in ~20 minutes"_
- Confidence scores and time-to-failure predictions
- Based on temperature, power, and load trends

### 👥 Technician Digital Twin

- Simulated technician profiles with:
  - Specialization (Cooling Systems, Power & Electrical, General Maintenance)
  - Certification level (Expert, Senior)
  - Shift hours, fatigue level, active work orders
- **Automatic assignment**: Work orders are intelligently assigned based on:
  - Skill match (specialization)
  - Current workload
  - Certification level
  - Fatigue level

### 📊 Sustainability Dashboard

Real-time environmental metrics:

- **PUE** (Power Usage Effectiveness) - Lower is better (ideal: 1.0)
- **Carbon Intensity** - kg CO₂ per kWh
- **Water Usage** - Liters per hour
- **Energy Cost** - $ per hour
- **Average Uptime** - Days of operation

### 🌍 Multi-Site Command Center

Monitor 4 datacenter locations:

- **Dallas** (USA)
- **Singapore** (Asia)
- **Frankfurt** (Europe)
- **Tokyo** (Japan)

Each site has its own rack dataset and health state. Switch between sites to view site-specific metrics.

### 🎤 Voice Mode (Toggle ON/OFF)

- Voice disabled by default
- When enabled:
  - **STT** (Speech-to-Text) via Web Speech API
  - **TTS** (Text-to-Speech) for AI responses
  - Responds verbally only to user queries (not system events)

### 📈 Real-Time Data Feeds

- **System Information**: Real CPU temperature, CPU load, memory usage via `systeminformation` library
- **Weather API**: Ambient temperature from Open-Meteo API
- **Blended Calculation**: `rackTemp = cpuTemp + (ambientTemp - 25) * 0.3`
- Updates every 3 seconds for real-time feel

### 🚨 Smart Alert System

- **Red Halo Border**: Elegant glowing border around entire app when critical racks detected
- Only shows for unacknowledged critical racks
- Automatically removes when work orders are resolved
- No intrusive popups or beeps

### 🧠 OpsGPT Memory & Reasoning

- Stores context of recent events
- Answers conversational questions:
  - _"What's our current risk level?"_
  - _"Which technician is busiest today?"_
  - _"How efficient is the Singapore site this week?"_
- Synthesizes data + reasoning into human-like responses

### 📋 Incident Playback

- Replay how critical events unfolded:
  - When alert triggered
  - What OpsGPT analyzed
  - Which technician was assigned
  - How issue was resolved
- Timeline-based visualization

## 🏗️ Architecture

### Backend (Node.js + Express)

```
server/
├── index.js              # Main Express server with WebSocket
├── agents/
│   ├── opsGPT.js         # Main AI assistant with memory
│   └── multiAgentSystem.js  # Three-agent orchestration
└── utils/
    ├── predictiveModel.js    # Failure prediction logic
    ├── technicianManager.js  # Technician assignment & management
    └── incidentPlayback.js  # Incident timeline recording
```

### Frontend (React + TailwindCSS)

```
src/
├── pages/
│   ├── DataDash.jsx      # Main dashboard
│   ├── Technicians.jsx   # Technician management
│   ├── Sustainability.jsx # Sustainability metrics
│   └── WorkOrders.jsx   # Work order management
├── components/
│   ├── TopNavigation.jsx # Top nav bar
│   ├── RackGrid.jsx      # Rack visualization
│   ├── AICommandConsole.jsx # OpsGPT chat interface
│   └── RedHaloBorder.jsx # Critical alert border
└── hooks/
    └── useRackData.js    # Rack data fetching hook
```

### Reasoning Pipeline

1. **User Query** → OpsGPT receives command
2. **Context Retrieval** → Fetches shared context from multi-agent system
3. **Data Fetching** → Retrieves rack data, technicians, work orders
4. **Reasoning** → Analyzes query intent, recalls memory
5. **Response Generation** → Creates conversational response with recommendations
6. **Action Execution** → If needed, triggers work order creation or technician assignment

### Multi-Agent Orchestration Flow

```
Every 10 seconds:
1. Sensor Analyst → Monitors racks, detects anomalies
2. Maintenance Planner → Creates work orders, assigns technicians
3. Ops Reporter → Summarizes health, generates report
4. Results → Emitted via WebSocket to frontend
5. Context → Stored for OpsGPT memory
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/mkansara23/NSquaredHackAthon.git
cd NSquaredHackAthon

# Install dependencies
npm install

# Start backend server (port 3001)
npm run server

# In another terminal, start frontend (port 5173)
npm run dev
```

### Environment Setup

The backend uses:

- `systeminformation` library for real system metrics
- Open-Meteo API for ambient temperature (no API key required)
- WebSocket (Socket.io) for real-time updates

## 📡 API Endpoints

### Racks & Sensors

- `GET /api/racks` - Get all racks with live metrics
- `GET /api/sensors` - Get sensor readings
- `GET /api/predictions` - Get predictive analytics

### Work Orders

- `GET /api/tickets` - Get all work orders
- `POST /api/tickets` - Create work order
- `PATCH /api/tickets/:id` - Update work order status

### Technicians

- `GET /api/technicians` - Get all technicians
- `GET /api/technicians/:id` - Get single technician

### Sites

- `GET /api/sites` - Get all datacenter sites
- `GET /api/sites/:id` - Get site with racks
- `POST /api/sites/:id/switch` - Switch active site

### AI & Analytics

- `POST /api/agent/execute` - Execute OpsGPT command
- `GET /api/agent/orchestrate` - Manually trigger agent orchestration
- `GET /api/context` - Get shared context (memory)
- `GET /api/sustainability` - Get sustainability metrics
- `GET /api/incidents` - Get recent incidents
- `GET /api/incidents/:id/playback` - Get incident playback

## 🎨 UI Components

### Dashboard

- Real-time rack grid with color-coded status
- Stats overview (Total, Critical, Warning, OK)
- Work orders panel
- Floating AI chat console

### Technicians Page

- Technician cards with:
  - Active work orders
  - Fatigue level
  - Specialization & certification
  - Workload status

### Sustainability Page

- PUE metric with trend chart
- Carbon intensity
- Water usage
- Energy cost
- Environmental impact summary

## 🔧 Technical Highlights

### Real System Data Integration

- Uses `systeminformation` for CPU temp, load, memory
- Blends with ambient temperature from weather API
- Realistic rack temperature calculation
- Threshold-based status determination (Fahrenheit)

### Predictive Analytics

- Linear regression on historical data
- Trend analysis (increasing/decreasing/stable)
- Confidence scoring
- Time-to-failure predictions

### WebSocket Real-Time Updates

- Rack status updates every 3 seconds
- Work order updates
- Agent analysis results
- Site-specific subscriptions

### Work Order Auto-Creation

- Automatic creation when rack becomes critical/warning
- Intelligent technician assignment
- Incident timeline recording
- Status tracking (open → in-progress → completed)

## 🎯 NVIDIA Nemotron Challenge Compliance

### ✅ Reasoning Beyond Single Prompt

- Multi-agent system with shared context
- OpsGPT recalls recent events and agent analyses
- Conversational queries with context awareness

### ✅ Multi-Step Workflow Orchestration

- Sensor Analyst → Maintenance Planner → Ops Reporter
- Automated work order creation and assignment
- Incident timeline tracking

### ✅ API & Tool Integration

- Real system data via `systeminformation`
- Weather API for ambient temperature
- Internal APIs for racks, technicians, work orders
- WebSocket for real-time communication

### ✅ Real-World Utility

- Predictive failure modeling
- Technician workload balancing
- Sustainability metrics
- Multi-site monitoring
- Voice interaction

## 📝 Example Queries for OpsGPT

- _"What's the status of Rack 5?"_
- _"Are there any critical issues?"_
- _"What's our current risk level?"_
- _"Which technician is busiest?"_
- _"How efficient is the Singapore site?"_
- _"What happened recently?"_

## 🛠️ Development

### Project Structure

```
NSquaredHackAthon/
├── server/          # Backend Express server
├── src/            # Frontend React app
├── package.json    # Dependencies
└── README.md       # This file
```

### Key Technologies

- **Frontend**: React, TailwindCSS, Framer Motion, Chart.js
- **Backend**: Node.js, Express, Socket.io
- **AI/Logic**: Custom multi-agent system
- **Data**: systeminformation, Open-Meteo API
- **Voice**: Web Speech API (STT/TTS)

## 📄 License

This project is built for the NVIDIA x NMC² HackUTD challenge.

## 👥 Contributors

Built by the DataDash team for NVIDIA HackUTD 2024.

---

**DataDash** - Intelligent Datacenter Operations, Powered by AI 🚀
