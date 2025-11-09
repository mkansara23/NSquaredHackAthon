import { useState } from 'react'
import { motion } from 'framer-motion'
import { Activity, Ticket, FileText, Bot } from 'lucide-react'
import SensorMetrics from '../components/SensorMetrics'
import TicketsPanel from '../components/TicketsPanel'
import SystemLogs from '../components/SystemLogs'
import AICommandConsole from '../components/AICommandConsole'

function OpsMind({ theme }) {
  const [activeTab, setActiveTab] = useState('sensors')

  const tabs = [
    { id: 'sensors', label: 'Sensor Metrics', icon: Activity },
    { id: 'tickets', label: 'Work Orders', icon: Ticket },
    { id: 'logs', label: 'System Logs', icon: FileText },
  ]

  return (
    <div className="flex-1 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className={`text-2xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
            NMC² OpsMind Dashboard
          </h1>
          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            AI-powered datacenter operations and monitoring
          </p>
        </div>

        {/* Tabs */}
        <div className="flex items-center space-x-2 mb-6 border-b" style={{
          borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
        }}>
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium transition-all relative ${
                  isActive
                    ? theme === 'dark'
                      ? 'text-[#18a0fb]'
                      : 'text-[#18a0fb]'
                    : theme === 'dark'
                    ? 'text-gray-400 hover:text-white'
                    : 'text-gray-500 hover:text-[#1a1a1a]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {isActive && (
                  <motion.div
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#18a0fb]"
                    layoutId="activeTab"
                    initial={false}
                  />
                )}
              </button>
            )
          })}
        </div>

        {/* Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'sensors' && <SensorMetrics theme={theme} />}
          {activeTab === 'tickets' && <TicketsPanel theme={theme} />}
          {activeTab === 'logs' && <SystemLogs theme={theme} />}
        </motion.div>
      </div>

      {/* AI Command Console - Floating */}
      <AICommandConsole theme={theme} />
    </div>
  )
}

export default OpsMind

