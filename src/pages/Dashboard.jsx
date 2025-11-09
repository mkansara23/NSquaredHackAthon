import { motion } from 'framer-motion'
import { Activity, Server, AlertTriangle, TrendingUp } from 'lucide-react'
import { useRackData } from '../hooks/useRackData'
import { useAppStore } from '../store/useAppStore'
import RackGrid from '../components/RackGrid'

function Dashboard({ theme }) {
  const { racks, loading } = useRackData()
  const { workOrders } = useAppStore()

  const stats = {
    totalRacks: racks.length,
    criticalRacks: racks.filter((r) => r.status === 'critical').length,
    warningRacks: racks.filter((r) => r.status === 'warning').length,
    openOrders: workOrders.filter((o) => o.status === 'open').length,
    avgTemp: racks.length > 0
      ? Math.round(racks.reduce((sum, r) => sum + (r.temp || 0), 0) / racks.length)
      : 0,
  }

  return (
    <div className="flex-1 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-lg border ${
              theme === 'dark'
                ? 'bg-gray-800/50 border-gray-700'
                : 'bg-white border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Total Racks
                </p>
                <p className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                  {stats.totalRacks}
                </p>
              </div>
              <Server className="h-8 w-8 text-cyan-400" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={`p-4 rounded-lg border ${
              theme === 'dark'
                ? 'bg-gray-800/50 border-gray-700'
                : 'bg-white border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Critical
                </p>
                <p className="text-2xl font-bold mt-1 text-red-400">
                  {stats.criticalRacks}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-400" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`p-4 rounded-lg border ${
              theme === 'dark'
                ? 'bg-gray-800/50 border-gray-700'
                : 'bg-white border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Avg Temperature
                </p>
                <p className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                  {stats.avgTemp}°C
                </p>
              </div>
              <Activity className="h-8 w-8 text-blue-400" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className={`p-4 rounded-lg border ${
              theme === 'dark'
                ? 'bg-gray-800/50 border-gray-700'
                : 'bg-white border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Open Orders
                </p>
                <p className={`text-2xl font-bold mt-1 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                  {stats.openOrders}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-400" />
            </div>
          </motion.div>
        </div>

        {/* Rack Grid */}
        <div className={`p-6 rounded-lg border ${
          theme === 'dark'
            ? 'bg-gray-800/30 border-gray-700'
            : 'bg-white/50 border-gray-200'
        }`}>
          <RackGrid theme={theme} highlightedRacks={[]} />
        </div>
      </div>
    </div>
  )
}

export default Dashboard

