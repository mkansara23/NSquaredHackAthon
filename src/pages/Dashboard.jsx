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
            className={`p-5 rounded-lg border card ${
              theme === 'dark'
                ? 'border-[rgba(255,255,255,0.1)]'
                : 'border-[rgba(0,0,0,0.12)]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Total Racks
                </p>
                <p className="text-3xl font-semibold text-[#18a0fb]">
                  {stats.totalRacks}
                </p>
              </div>
              <Server className={`h-10 w-10 ${theme === 'dark' ? 'text-gray-600' : 'text-[#18a0fb]'}`} />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={`p-5 rounded-lg border card ${
              theme === 'dark'
                ? 'border-[rgba(255,255,255,0.1)]'
                : 'border-[rgba(0,0,0,0.12)]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Critical
                </p>
                <p className="text-3xl font-semibold text-[#f24822]">
                  {stats.criticalRacks}
                </p>
              </div>
              <AlertTriangle className={`h-10 w-10 ${theme === 'dark' ? 'text-gray-600' : 'text-[#f24822]'}`} />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`p-5 rounded-lg border card ${
              theme === 'dark'
                ? 'border-[rgba(255,255,255,0.1)]'
                : 'border-[rgba(0,0,0,0.12)]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Avg Temperature
                </p>
                <p className="text-3xl font-semibold text-[#18a0fb]">
                  {stats.avgTemp}°C
                </p>
              </div>
              <Activity className={`h-10 w-10 ${theme === 'dark' ? 'text-gray-600' : 'text-[#18a0fb]'}`} />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className={`p-5 rounded-lg border card ${
              theme === 'dark'
                ? 'border-[rgba(255,255,255,0.1)]'
                : 'border-[rgba(0,0,0,0.12)]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Open Orders
                </p>
                <p className="text-3xl font-semibold text-[#0cce6b]">
                  {stats.openOrders}
                </p>
              </div>
              <TrendingUp className={`h-10 w-10 ${theme === 'dark' ? 'text-gray-600' : 'text-[#0cce6b]'}`} />
            </div>
          </motion.div>
        </div>

        {/* Rack Grid */}
        <div className={`p-6 rounded-lg border card ${
          theme === 'dark'
            ? 'border-[rgba(255,255,255,0.1)]'
            : 'border-[rgba(0,0,0,0.12)]'
        }`}>
          <RackGrid theme={theme} highlightedRacks={[]} />
        </div>
      </div>
    </div>
  )
}

export default Dashboard

