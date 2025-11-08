import { motion } from 'framer-motion'
import RackCard from './RackCard'
import { useRackData } from '../hooks/useRackData'
import { Loader2 } from 'lucide-react'

function RackGrid({ theme, highlightedRacks = [], onRackClick }) {
  const { racks, loading, error } = useRackData()

  if (loading && racks.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 text-cyan-400 animate-spin" />
      </div>
    )
  }

  // Only show error if we have no racks at all
  if (error && racks.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-yellow-400 text-sm">Using offline mode - API unavailable</p>
        <p className="text-gray-400 text-xs mt-2">Start the server with: npm run server</p>
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="mb-4 flex items-center justify-between">
        <h2
          className={`text-lg font-semibold ${
            theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
          }`}
        >
          Data Center Racks
        </h2>
        <span
          className={`text-xs ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}
        >
          {racks.length} racks • Auto-refresh every 12s
        </span>
      </div>

      {/* Grid Layout - 4 columns, responsive */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {racks.map((rack, index) => {
          const rackId = rack.id || rack.rackId
          const isHighlighted = highlightedRacks.some(
            (h) => (h.id || h.rackId || h) === rackId || h === rackId
          )

          return (
            <motion.div
              key={rackId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <RackCard
                rack={rack}
                theme={theme}
                isHighlighted={isHighlighted}
                onClick={onRackClick}
              />
            </motion.div>
          )
        })}
      </div>

      {/* Status Legend */}
      <div className="mt-4 flex items-center space-x-4 text-xs">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-green-400" />
          <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Normal</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
          <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Warning</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
          <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Critical</span>
        </div>
      </div>
    </div>
  )
}

export default RackGrid

