# Quick Start Guide - NMC² Command Nexus

## 🚀 Getting Started in 3 Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Application

```bash
npm run dev
```

The app will open at `http://localhost:5173`

### 3. (Optional) Start Mock API Server

In a separate terminal:

```bash
npm run server
```

The API will run on `http://localhost:3001`

## 🎮 First Steps

1. **Explore the 3D Scene**

   - Use mouse to rotate, zoom, and pan
   - Click on any rack to see details

2. **Try AI Commands**

   - Type: `"Show me all overheating racks"`
   - Type: `"Create a work order for Rack-05 fan issue"`
   - Type: `"Summarize today's critical events"`

3. **Enable Voice Input**

   - Click the microphone icon to enable voice
   - Click the mic button and speak a command

4. **Monitor Real-Time Metrics**
   - Watch racks change color as metrics update
   - Check the header for overall status

## 🎨 Features to Explore

- **3D Visualization**: Interactive data center with 16 server racks
- **AI Assistant**: Natural language command processing
- **Voice Control**: Hands-free operation
- **Work Orders**: Create and manage maintenance tickets
- **Real-Time Telemetry**: Live updates every 2 seconds

## 💡 Tips

- Racks change color: Green (normal), Yellow (warning), Red (critical)
- Critical racks show holographic data overlays
- All data persists in browser localStorage
- Voice recognition works best in Chrome/Edge

Enjoy exploring the future of data center management! 🚀
