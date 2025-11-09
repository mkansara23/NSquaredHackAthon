import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRackData } from '../hooks/useRackData'
import { useAppStore } from '../store/useAppStore'
import RackGrid from '../components/RackGrid'
import TicketsPanel from '../components/TicketsPanel'
import AICommandConsole from '../components/AICommandConsole'

function DataDash({ theme }) {
  const { racks, loading } = useRackData()
  const { voiceMode } = useAppStore()
  const [criticalRacks, setCriticalRacks] = useState([])

  // Monitor for critical racks (work orders are now auto-created on backend)
  useEffect(() => {
    const critical = racks.filter(r => r.status === 'critical')
    setCriticalRacks(critical)
  }, [racks])

  const stats = {
    totalRacks: racks.length,
    criticalRacks: racks.filter(r => r.status === 'critical').length,
    warningRacks: racks.filter(r => r.status === 'warning').length,
    okRacks: racks.filter(r => r.status === 'ok').length,
  }

  return (
    <div className="flex-1 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-5 rounded-lg border card ${
              theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
            }`}
          >
            <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Total Racks
            </p>
            <p className="text-3xl font-semibold text-[#18a0fb]">{stats.totalRacks}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={`p-5 rounded-lg border card ${
              theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
            }`}
          >
            <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Critical
            </p>
            <p className="text-3xl font-semibold text-[#f24822]">{stats.criticalRacks}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`p-5 rounded-lg border card ${
              theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
            }`}
          >
            <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Warning
            </p>
            <p className="text-3xl font-semibold text-[#ffc400]">{stats.warningRacks}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className={`p-5 rounded-lg border card ${
              theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
            }`}
          >
            <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Operational
            </p>
            <p className="text-3xl font-semibold text-[#0cce6b]">{stats.okRacks}</p>
          </motion.div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Rack Overview Panel - Left Column (2/3 width) */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-6 rounded-lg border card ${
                theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
              }`}
            >
              <h2 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
                Rack Overview
              </h2>
              <RackGrid theme={theme} highlightedRacks={criticalRacks.map(r => r.id || parseInt(r.rackId?.replace('Rack ', '') || '0'))} />
            </motion.div>
          </div>

          {/* Work Orders Panel - Right Column (1/3 width) */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className={`p-6 rounded-lg border card h-full ${
                theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
              }`}
            >
              <TicketsPanel theme={theme} />
            </motion.div>
          </div>
        </div>

      </div>

      {/* AI Assistant - Floating (always available) */}
      <AICommandConsole theme={theme} />
    </div>
  )
}

export default DataDash

