# Command Center GPT

A lightweight, voice-enabled AI companion web app for data center technicians at Northmark Compute & Cloud.

![Command Center GPT](https://img.shields.io/badge/Status-Operational-06b6d4?style=for-the-badge)

## 🎯 Overview

Command Center GPT is a minimalist, futuristic interface where technicians can interact with an AI assistant using natural language commands—either by voice or text. The app features a central glowing AI Companion Orb that responds to commands in real-time.

## ✨ Features

### Core Functionality

- **Voice Commands**: Real-time speech-to-text using Web Speech API
- **Text Input**: Type commands as backup
- **AI Companion Orb**: Central glowing orb that pulses when listening/processing
- **Intent Parsing**: Understands commands like:
  - "Show overheating servers in Rack 12"
  - "Log a maintenance ticket for Node 8B"
  - "Summarize the last shift's work orders"
- **Result Cards**: Visual feedback with animated result cards
- **Conversation History**: Last 3 interactions displayed
- **Light/Dark Mode**: Toggle between themes

### Design

- Minimalist single-page layout
- Smooth animations (Framer Motion)
- Glassmorphism UI elements
- Ambient background grid animation
- Neon cyan/green accent colors
- Responsive and lightweight (<50MB memory target)

## 🚀 Quick Start

### Installation

```bash
npm install
```

### Development

```bash
# Start frontend
npm run dev

# Start backend API (optional, in another terminal)
npm run server
```

Open `http://localhost:5173` in your browser.

## 🎮 Usage

### Voice Commands

1. Click the AI Companion Orb to start listening
2. Speak your command (e.g., "Show overheating servers in Rack 12")
3. The orb will glow and show "Listening..." status
4. Results appear as animated cards

### Text Commands

1. Type your command in the input field
2. Press Enter or click Send
3. Results appear below

### Example Commands

- `"Show overheating servers in Rack 12"`
- `"Create a maintenance ticket for Rack 05 fan issue"`
- `"Log a ticket for Node 8B"`
- `"Summarize the last shift's work orders"`
- `"What's the status of Rack 10?"`

## 🏗️ Architecture

### Frontend

- **React 18** - UI framework
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Framer Motion** - Animations
- **Lucide React** - Icons
- **Web Speech API** - Voice recognition

### Backend

- **Express.js** - API server
- **Mock intent parsing** - Command understanding
- **JSON responses** - Lightweight data

### Project Structure

```
command-center-gpt/
├── src/
│   ├── components/
│   │   ├── Header.jsx              # Top bar with logo and theme toggle
│   │   ├── AICompanionOrb.jsx     # Central glowing orb
│   │   ├── CommandInput.jsx       # Text input field
│   │   ├── ResultCards.jsx       # Animated result cards
│   │   └── ConversationHistory.jsx # Chat history
│   ├── hooks/
│   │   └── useTheme.js            # Theme management
│   ├── utils/
│   │   └── commandParser.js      # Intent parsing logic
│   ├── App.jsx                    # Main app component
│   └── index.css                  # Global styles
├── server/
│   └── index.js                   # Express API server
└── package.json
```

## 🎨 Design System

### Colors

- **Neon Cyan**: `#06b6d4` - Primary accent
- **Neon Green**: `#22c55e` - Success/processing
- **Dark Background**: `#0f1419`
- **Light Background**: `#f5f7fa`

### Typography

- **Font**: Inter (Google Fonts)
- **Sizes**: Responsive, optimized for readability

### Animations

- Smooth fade in/out
- Slide up for results
- Pulse/glow for orb states
- Grid background animation

## 🔧 Configuration

### Voice Recognition

The app uses the browser's Web Speech API. Works best in:

- Chrome/Edge (best support)
- Safari (limited)
- Firefox (not supported)

### Theme

Theme preference is saved in localStorage and persists across sessions.

## 📝 API Endpoints

### POST `/api/command`

Process a natural language command.

**Request:**

```json
{
  "command": "Show overheating servers in Rack 12"
}
```

**Response:**

```json
{
  "action": "overheating",
  "message": "Found overheating servers in Rack 12...",
  "data": {
    "title": "⚠️ Overheating Detected",
    "status": "Rack 12 - Critical",
    "message": "Temperature exceeds safe operating limits...",
    "racks": ["Rack 12"]
  }
}
```

### GET `/api/work-orders`

Get all work orders.

## 🎯 Intent Parsing

The app recognizes these command patterns:

1. **Overheating Detection**

   - Keywords: "overheat", "overheating"
   - Extracts rack number from command
   - Returns critical temperature alert

2. **Create Ticket**

   - Keywords: "ticket", "log", "create", "maintenance"
   - Extracts target (rack/node) and issue type
   - Generates ticket ID

3. **Summary**

   - Keywords: "summary", "summarize", "shift"
   - Returns shift statistics

4. **Rack Status**
   - Keywords: "rack", "status", "show"
   - Returns rack metrics

## 🚀 Production Build

```bash
npm run build
npm run preview
```

## 💡 Tips

- Speak clearly for best voice recognition
- Commands work with partial phrases (e.g., "Rack 12" instead of "Show me Rack 12")
- Results auto-dismiss after new commands
- Maximum 3 result cards visible at once
- Conversation history shows last 3 messages

## 🎨 Customization

### Adding New Commands

Edit `src/utils/commandParser.js` to add new intent patterns.

### Styling

Modify `src/index.css` and Tailwind classes for theme customization.

### Animations

Adjust Framer Motion props in components for different animation styles.

## 📄 License

Built for Northmark Compute & Cloud - NSquared Hackathon.

---

**Command Center GPT** - _Your trusted AI companion for data center management._ 🚀
