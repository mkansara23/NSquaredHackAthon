import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useAppStore } from './store/useAppStore'
import Navigation from './components/Navigation'
import AIAssistant from './components/AIAssistant'
import Header from './components/Header'
import Dashboard from './pages/Dashboard'
import Racks from './pages/Racks'
import WorkOrders from './pages/WorkOrders'
import Analytics from './pages/Analytics'
import GlobalView from './pages/GlobalView'
import Settings from './pages/Settings'
import { useEffect } from 'react'

function App() {
  const { theme, toggleTheme } = useAppStore()
  
  // Apply theme to body
  useEffect(() => {
    document.body.className = theme
  }, [theme])

  return (
    <Router>
      <div className={`min-h-screen relative overflow-hidden ${theme === 'dark' ? 'dark' : 'light'}`}>
        {/* Ambient background */}
        <div className="absolute inset-0 ambient-grid opacity-50 pointer-events-none" />

        {/* Gradient overlay */}
        <div
          className={`absolute inset-0 pointer-events-none ${
            theme === 'dark'
              ? 'bg-gradient-to-br from-cyan-900/10 via-transparent to-green-900/10'
              : 'bg-gradient-to-br from-cyan-50/50 via-transparent to-green-50/50'
          }`}
        />

        {/* Main layout */}
        <div className="relative z-10 flex h-screen">
          {/* Navigation Sidebar */}
          <Navigation theme={theme} />

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header theme={theme} toggleTheme={toggleTheme} />

            <div className="flex-1 overflow-y-auto">
              <Routes>
                <Route path="/" element={<Dashboard theme={theme} />} />
                <Route path="/racks" element={<Racks theme={theme} />} />
                <Route path="/workorders" element={<WorkOrders theme={theme} />} />
                <Route path="/analytics" element={<Analytics theme={theme} />} />
                <Route path="/global" element={<GlobalView theme={theme} />} />
                <Route path="/settings" element={<Settings theme={theme} />} />
              </Routes>
            </div>
          </div>
        </div>

        {/* AI Assistant - Floating */}
        <AIAssistant theme={theme} />
      </div>
    </Router>
  )
}

export default App
