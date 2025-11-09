import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Server, Thermometer, Zap, Clock, User, ChevronDown, ChevronUp } from 'lucide-react'

function RackCard({ rack, theme, isHighlighted, onClick }) {
  const [isExpanded, setIsExpanded] = useState(false)

  const getStatusColor = () => {
    switch (rack.status) {
      case 'critical':
        return {
          bg: 'bg-red-500/20',
          bgGradient: 'from-red-500/15 to-red-600/10',
          border: 'border-red-500/60',
          text: 'text-red-400',
          glow: 'shadow-red-500/30',
          pulse: 'animate-pulse',
        }
      case 'warning':
        return {
          bg: 'bg-amber-500/20',
          bgGradient: 'from-amber-500/15 to-amber-600/10',
          border: 'border-amber-500/60',
          text: 'text-amber-400',
          glow: 'shadow-amber-500/30',
          pulse: 'animate-pulse',
        }
      default:
        return {
          bg: 'bg-emerald-500/20',
          bgGradient: 'from-emerald-500/15 to-emerald-600/10',
          border: 'border-emerald-500/40',
          text: 'text-emerald-400',
          glow: 'shadow-emerald-500/20',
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
      }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={`relative rounded-lg border cursor-pointer transition-all group overflow-hidden ${
        isHighlighted ? 'ring-2 ring-[#18a0fb]' : ''
      }`}
      style={{
        background: theme === 'dark' 
          ? (rack.status === 'critical' ? '#2d1f1f' : rack.status === 'warning' ? '#2d281f' : '#1f2d1f')
          : (rack.status === 'critical' ? '#ffe5e5' : rack.status === 'warning' ? '#fff4d9' : '#e5f9f0'),
        borderColor: rack.status === 'critical' 
          ? (theme === 'dark' ? 'rgba(242, 72, 34, 0.3)' : 'rgba(242, 72, 34, 0.35)')
          : rack.status === 'warning'
          ? (theme === 'dark' ? 'rgba(255, 196, 0, 0.3)' : 'rgba(255, 196, 0, 0.35)')
          : (theme === 'dark' ? 'rgba(12, 206, 107, 0.3)' : 'rgba(12, 206, 107, 0.35)'),
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
      }}
      onClick={handleClick}
      whileHover={{ opacity: 0.9 }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Status Light */}
      <div className="absolute top-3 right-3">
        <motion.div 
          className={`w-4 h-4 rounded-full ${statusLight} ${statusColors.pulse}`}
        />
      </div>

      {/* Main Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className={`text-base font-semibold mb-1 ${
              theme === 'dark' ? 'text-white' : 'text-[#0a0a0a]'
            }`} style={{ fontFamily: 'Inter, sans-serif' }}>
              {rack.id || rack.rackId}
            </h3>
            <span className={`text-xs capitalize ${
              rack.status === 'critical' ? 'text-[#f24822]' 
              : rack.status === 'warning' ? 'text-[#ffc400]' 
              : 'text-[#0cce6b]'
            }`} style={{ fontFamily: 'Inter, sans-serif' }}>
              {rack.status}
            </span>
          </div>
          <button
            className={`p-1 rounded transition-colors ${
              theme === 'dark' 
                ? 'hover:bg-[rgba(255,255,255,0.05)]' 
                : 'hover:bg-[rgba(0,0,0,0.05)]'
            }`}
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
        <div className="space-y-2 mt-3">
          <div className={`flex items-center space-x-2 text-xs px-2 py-1 rounded border ${
            theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
          }`} style={{
            background: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)',
          }}>
            <Thermometer className="h-3.5 w-3.5 text-[#f24822]" />
            <motion.span 
              key={rack.temp}
              initial={{ scale: 1.1, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className={theme === 'dark' ? 'text-gray-300' : 'text-[#0a0a0a]'} 
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              {typeof rack.temp === 'number' ? rack.temp.toFixed(1) : rack.temp}°C
            </motion.span>
          </div>
          <div className={`flex items-center space-x-2 text-xs px-2 py-1 rounded border ${
            theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
          }`} style={{
            background: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)',
          }}>
            <Zap className="h-3.5 w-3.5 text-[#ffc400]" />
            <motion.span 
              key={rack.power}
              initial={{ scale: 1.1, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className={theme === 'dark' ? 'text-gray-300' : 'text-[#0a0a0a]'} 
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              {typeof rack.power === 'number' ? rack.power.toFixed(1) : rack.power}%
            </motion.span>
          </div>
          <div className={`flex items-center space-x-2 text-xs px-2 py-1 rounded border ${
            theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
          }`} style={{
            background: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)',
          }}>
            <Clock className="h-3.5 w-3.5 text-[#18a0fb]" />
            <span className={theme === 'dark' ? 'text-gray-300' : 'text-[#0a0a0a]'} style={{ fontFamily: 'Inter, sans-serif' }}>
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
              className={`mt-4 pt-4 border-t overflow-hidden ${
                theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
              }`}
            >
              <div className="space-y-2 text-xs">
                {rack.crashed && (
                  <div className={`px-2 py-1 rounded border ${
                    theme === 'dark' ? 'border-[#f24822] bg-[rgba(242,72,34,0.1)]' : 'border-[#f24822] bg-[rgba(242,72,34,0.05)]'
                  }`}>
                    <span className="text-[#f24822] font-semibold">⚠️ CRASHED</span>
                    {rack.crashCount > 0 && (
                      <span className={`ml-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        ({rack.crashCount} crash{rack.crashCount > 1 ? 'es' : ''})
                      </span>
                    )}
                  </div>
                )}
                {rack.predictions && rack.predictions.temperature && (
                  <div className={`px-2 py-1 rounded border ${
                    theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
                  }`}>
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-[#0a0a0a]'}>
                      🔮 Temp: {rack.predictions.temperature.value}°C ({rack.predictions.temperature.trend})
                    </span>
                  </div>
                )}
                {rack.healthScore !== undefined && (
                  <div className={`px-2 py-1 rounded border ${
                    rack.healthScore >= 80 
                      ? theme === 'dark' ? 'border-[#0cce6b] bg-[rgba(12,206,107,0.1)]' : 'border-[#0cce6b] bg-[rgba(12,206,107,0.05)]'
                      : rack.healthScore >= 60
                      ? theme === 'dark' ? 'border-[#ffc400] bg-[rgba(255,196,0,0.1)]' : 'border-[#ffc400] bg-[rgba(255,196,0,0.05)]'
                      : theme === 'dark' ? 'border-[#f24822] bg-[rgba(242,72,34,0.1)]' : 'border-[#f24822] bg-[rgba(242,72,34,0.05)]'
                  }`}>
                    <span className={
                      rack.healthScore >= 80 ? 'text-[#0cce6b]' :
                      rack.healthScore >= 60 ? 'text-[#ffc400]' : 'text-[#f24822]'
                    }>
                      Health: {rack.healthScore}/100 | Risk: {rack.riskScore}/100
                    </span>
                  </div>
                )}
                {rack.deltaT !== undefined && (
                  <div className={`px-2 py-1 rounded border ${
                    theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
                  }`}>
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-[#0a0a0a]'}>
                      ΔT: {rack.deltaT}°C (In: {rack.inletTemp}°C → Ex: {rack.exhaustTemp}°C)
                    </span>
                  </div>
                )}
                {rack.powerCapacity !== undefined && (
                  <div className={`px-2 py-1 rounded border ${
                    theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
                  }`}>
                    <span className={theme === 'dark' ? 'text-gray-300' : 'text-[#0a0a0a]'}>
                      Power: {rack.powerUtilization?.toFixed(1)}kW / {rack.powerCapacity}kW ({rack.powerUtilizationPercent?.toFixed(1)}%)
                    </span>
                  </div>
                )}
                {rack.hoursToFailure !== null && rack.hoursToFailure < 24 && (
                  <div className={`px-2 py-1 rounded border ${
                    theme === 'dark' ? 'border-[#f24822] bg-[rgba(242,72,34,0.1)]' : 'border-[#f24822] bg-[rgba(242,72,34,0.05)]'
                  }`}>
                    <span className="text-[#f24822] font-semibold">
                      ⚠️ Potential failure in ~{Math.round(rack.hoursToFailure * 10) / 10}h
                    </span>
                  </div>
                )}
                {rack.hoursToMaintenance !== undefined && rack.hoursToMaintenance < 168 && (
                  <div className={`px-2 py-1 rounded border ${
                    theme === 'dark' ? 'border-[#ffc400] bg-[rgba(255,196,0,0.1)]' : 'border-[#ffc400] bg-[rgba(255,196,0,0.05)]'
                  }`}>
                    <span className="text-[#ffc400]">
                      🔧 Maintenance due in {Math.round(rack.hoursToMaintenance)}h
                    </span>
                  </div>
                )}
                <div className={`flex items-center space-x-2 px-2 py-1 rounded border ${
                  theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
                }`} style={{
                  background: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)',
                }}>
                  <Server className="h-3.5 w-3.5 text-[#18a0fb]" />
                  <span className={theme === 'dark' ? 'text-gray-300' : 'text-[#0a0a0a]'} style={{ fontFamily: 'Inter, sans-serif' }}>
                    {rack.nodes} nodes
                  </span>
                </div>
                <div className={`flex items-center space-x-2 px-2 py-1 rounded border ${
                  theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
                }`} style={{
                  background: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)',
                }}>
                  <User className="h-3.5 w-3.5 text-[#18a0fb]" />
                  <span className={theme === 'dark' ? 'text-gray-300' : 'text-[#0a0a0a]'} style={{ fontFamily: 'Inter, sans-serif' }}>
                    {rack.technician || 'Unassigned'}
                  </span>
                </div>
                {rack.lastMaintenance && (
                  <div className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`} style={{ fontFamily: 'Inter, sans-serif' }}>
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

