import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Server, Thermometer, Zap, Clock, User, ChevronDown, ChevronUp } from 'lucide-react'

function RackCard({ rack, theme, isHighlighted, onClick }) {
  const [isExpanded, setIsExpanded] = useState(false)

  const getStatusColor = () => {
    switch (rack.status) {
      case 'critical':
        return {
          bg: theme === 'dark' ? 'bg-red-500/10' : 'bg-red-50',
          border: theme === 'dark' ? 'border-red-500/50' : 'border-red-300',
          text: 'text-red-400',
          pulse: 'animate-pulse',
        }
      case 'warning':
        return {
          bg: theme === 'dark' ? 'bg-yellow-500/10' : 'bg-yellow-50',
          border: theme === 'dark' ? 'border-yellow-500/50' : 'border-yellow-300',
          text: 'text-yellow-400',
          pulse: 'animate-pulse',
        }
      default:
        return {
          bg: theme === 'dark' ? 'bg-green-500/10' : 'bg-green-50',
          border: theme === 'dark' ? 'border-green-500/30' : 'border-green-200',
          text: 'text-green-400',
          pulse: '',
        }
    }
  }

  const statusColors = getStatusColor()
  const statusLight = statusColors.text

  const handleClick = (e) => {
    e.stopPropagation()
    setIsExpanded(!isExpanded)
    if (onClick) onClick(rack)
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ 
        opacity: 1, 
        scale: 1,
        borderColor: isHighlighted 
          ? (theme === 'dark' ? 'rgba(6, 182, 212, 0.8)' : 'rgba(6, 182, 212, 0.6)')
          : undefined,
        boxShadow: isHighlighted
          ? theme === 'dark'
            ? '0 0 20px rgba(6, 182, 212, 0.5)'
            : '0 0 15px rgba(6, 182, 212, 0.3)'
          : undefined,
      }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={`relative rounded-lg border-2 backdrop-blur-sm cursor-pointer transition-all ${
        statusColors.bg
      } ${statusColors.border} ${isHighlighted ? 'ring-2 ring-cyan-400' : ''} ${
        rack.status !== 'ok' ? statusColors.pulse : ''
      }`}
      onClick={handleClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Status Light */}
      <div className="absolute top-2 right-2">
        <div className={`w-3 h-3 rounded-full ${statusLight} ${statusColors.pulse}`} />
      </div>

      {/* Main Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3
              className={`font-semibold text-sm ${
                theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
              }`}
            >
              {rack.id || rack.rackId}
            </h3>
            <span
              className={`text-xs capitalize ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}
            >
              {rack.status}
            </span>
          </div>
          <button
            className={`p-1 rounded ${
              theme === 'dark' ? 'hover:bg-gray-800' : 'hover:bg-gray-100'
            } transition-colors`}
            onClick={(e) => {
              e.stopPropagation()
              setIsExpanded(!isExpanded)
            }}
          >
            {isExpanded ? (
              <ChevronUp className="h-4 w-4 text-gray-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-gray-400" />
            )}
          </button>
        </div>

        {/* Metrics */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-xs">
            <Thermometer className="h-3 w-3 text-red-400" />
            <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
              {rack.temp}°C
            </span>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <Zap className="h-3 w-3 text-yellow-400" />
            <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
              {rack.power}%
            </span>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <Clock className="h-3 w-3 text-blue-400" />
            <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
              {rack.uptime}d uptime
            </span>
          </div>
        </div>

        {/* Expanded Details */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-4 pt-4 border-t border-gray-700/30 overflow-hidden"
            >
              <div className="space-y-2 text-xs">
                <div className="flex items-center space-x-2">
                  <Server className="h-3 w-3 text-cyan-400" />
                  <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                    {rack.nodes} nodes
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <User className="h-3 w-3 text-purple-400" />
                  <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                    {rack.technician || 'Unassigned'}
                  </span>
                </div>
                {rack.lastMaintenance && (
                  <div className="text-xs text-gray-500 mt-2">
                    Last maintenance:{' '}
                    {new Date(rack.lastMaintenance).toLocaleDateString()}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

export default RackCard

