import { create } from 'zustand'

// Load from localStorage on init
const loadState = () => {
  try {
    const stored = localStorage.getItem('command-center-storage')
    return stored ? JSON.parse(stored) : {}
  } catch {
    return {}
  }
}

const savedState = loadState()

export const useAppStore = create((set, get) => ({
  // Navigation
  currentRoute: '/',
  
  // Theme
  theme: savedState.theme || 'dark',
  
  // Work Orders
  workOrders: savedState.workOrders || [],
  
  // Rack Visualization Mode
  visualizationMode: savedState.visualizationMode || 'grid', // 'grid', 'heatmap', '3d'
  
  // Selected Rack
  selectedRack: null,
  
  // AI Chat
  aiChatOpen: false,
  aiMessages: [],
  
  // Global View
  selectedDataCenter: null,
  
  // Voice Mode (OFF by default)
  voiceMode: false,
  
  // Actions
  setRoute: (route) => set({ currentRoute: route }),
  
  toggleVoiceMode: () => set((state) => ({ voiceMode: !state.voiceMode })),
  
  toggleTheme: () => {
    set((state) => {
      const newTheme = state.theme === 'dark' ? 'light' : 'dark'
      const currentState = get()
      localStorage.setItem('command-center-storage', JSON.stringify({
        theme: newTheme,
        workOrders: currentState.workOrders,
        visualizationMode: currentState.visualizationMode,
      }))
      return { theme: newTheme }
    })
  },
  
  addWorkOrder: (order) => {
    set((state) => {
      const newOrders = [...state.workOrders, {
        ...order,
        id: Date.now(),
        status: 'open',
        createdAt: new Date().toISOString(),
      }]
      const currentState = get()
      localStorage.setItem('command-center-storage', JSON.stringify({
        theme: currentState.theme,
        workOrders: newOrders,
        visualizationMode: currentState.visualizationMode,
      }))
      return { workOrders: newOrders }
    })
  },
  
  updateWorkOrder: (id, updates) => {
    set((state) => {
      const newOrders = state.workOrders.map((order) =>
        order.id === id ? { ...order, ...updates } : order
      )
      const currentState = get()
      localStorage.setItem('command-center-storage', JSON.stringify({
        theme: currentState.theme,
        workOrders: newOrders,
        visualizationMode: currentState.visualizationMode,
      }))
      return { workOrders: newOrders }
    })
  },
  
  setVisualizationMode: (mode) => {
    set({ visualizationMode: mode })
    const currentState = get()
    localStorage.setItem('command-center-storage', JSON.stringify({
      theme: currentState.theme,
      workOrders: currentState.workOrders,
      visualizationMode: mode,
    }))
  },
  
  setSelectedRack: (rack) => set({ selectedRack: rack }),
  
  toggleAIChat: () => set((state) => ({ aiChatOpen: !state.aiChatOpen })),
  
  addAIMessage: (message) => set((state) => ({
    aiMessages: [...state.aiMessages, {
      ...message,
      id: Date.now(),
      timestamp: new Date().toISOString(),
    }],
  })),
  
  setSelectedDataCenter: (center) => set({ selectedDataCenter: center }),
}))
