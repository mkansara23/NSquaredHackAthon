import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useAppStore } from './store/useAppStore'
import TopNavigation from './components/TopNavigation'
import RedHaloBorder from './components/RedHaloBorder'
import Dashboard from './pages/Dashboard'
import DataDash from './pages/DataDash'
import OpsMind from './pages/OpsMind'
import Racks from './pages/Racks'
import WorkOrders from './pages/WorkOrders'
import Technicians from './pages/Technicians'
import Sustainability from './pages/Sustainability'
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
        {/* Red Halo Border - Shows when any rack is critical */}
        <RedHaloBorder theme={theme} />
        
        {/* Top Navigation Bar */}
        <TopNavigation theme={theme} toggleTheme={toggleTheme} />

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto pt-0">
          <Routes>
            <Route path="/" element={<DataDash theme={theme} />} />
            <Route path="/workorders" element={<WorkOrders theme={theme} />} />
            <Route path="/technicians" element={<Technicians theme={theme} />} />
            <Route path="/sustainability" element={<Sustainability theme={theme} />} />
            <Route path="/chat" element={<DataDash theme={theme} />} />
            <Route path="/reports" element={<Analytics theme={theme} />} />
            {/* Legacy routes */}
            <Route path="/dashboard" element={<Dashboard theme={theme} />} />
            <Route path="/opsmind" element={<OpsMind theme={theme} />} />
            <Route path="/racks" element={<Racks theme={theme} />} />
            <Route path="/analytics" element={<Analytics theme={theme} />} />
            <Route path="/global" element={<GlobalView theme={theme} />} />
            <Route path="/settings" element={<Settings theme={theme} />} />
          </Routes>
        </div>
      </div>
    </Router>
  )
}

export default App
