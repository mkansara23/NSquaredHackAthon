import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Zap, Thermometer, TrendingUp, Droplets, Leaf, Activity, AlertTriangle, Clock } from 'lucide-react'

function AdvancedMetrics({ theme, rackId }) {
  const [rack, setRack] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRack()
    const interval = setInterval(fetchRack, 3000)
    return () => clearInterval(interval)
  }, [rackId])

  const fetchRack = async () => {
    try {
      const url = rackId 
        ? `http://localhost:3001/api/racks/${rackId}`
        : 'http://localhost:3001/api/racks'
      const response = await fetch(url)
      const data = await response.json()
      setRack(rackId ? data : data[0]) // If no rackId, show first rack as example
      setLoading(false)
    } catch (error) {
      console.error('Error fetching rack:', error)
      setLoading(false)
    }
  }

  if (loading || !rack) {
    return (
      <div className={`p-4 rounded-lg border ${
        theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
      }`}>
        <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
          Loading advanced metrics...
        </p>
      </div>
    )
  }

  const getHealthColor = (score) => {
    if (score >= 80) return 'text-[#0cce6b]'
    if (score >= 60) return 'text-[#ffc400]'
    return 'text-[#f24822]'
  }

  const getRiskColor = (score) => {
    if (score < 20) return 'text-[#0cce6b]'
    if (score < 40) return 'text-[#ffc400]'
    return 'text-[#f24822]'
  }

  return (
    <div className="space-y-4">
      <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
        Advanced Metrics - {rack.rackId || `Rack ${rack.id}`}
      </h3>

      {/* Power Capacity vs Utilization */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-4 rounded-lg border ${
          theme === 'dark' ? 'border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.02)]' : 'border-[rgba(0,0,0,0.1)] bg-[rgba(0,0,0,0.02)]'
        }`}
      >
        <div className="flex items-center space-x-2 mb-3">
          <Zap className="h-5 w-5 text-[#ffc400]" />
          <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
            Power Capacity vs Utilization
          </h4>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Capacity:</span>
            <span className={theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}>{rack.powerCapacity} kW</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Utilization:</span>
            <span className={theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}>{rack.powerUtilization?.toFixed(1)} kW</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2.5">
            <div
              className={`h-2.5 rounded-full ${
                rack.powerUtilizationPercent > 80 ? 'bg-[#f24822]' :
                rack.powerUtilizationPercent > 60 ? 'bg-[#ffc400]' : 'bg-[#0cce6b]'
              }`}
              style={{ width: `${Math.min(100, rack.powerUtilizationPercent || 0)}%` }}
            />
          </div>
          <div className="text-xs text-gray-400">
            {rack.powerUtilizationPercent?.toFixed(1)}% of capacity
            {rack.powerUtilizationPercent < 40 && ' (Under-utilized)'}
            {rack.powerUtilizationPercent > 80 && ' (Over-utilized)'}
          </div>
        </div>
      </motion.div>

      {/* Delta T */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className={`p-4 rounded-lg border ${
          theme === 'dark' ? 'border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.02)]' : 'border-[rgba(0,0,0,0.1)] bg-[rgba(0,0,0,0.02)]'
        }`}
      >
        <div className="flex items-center space-x-2 mb-3">
          <Thermometer className="h-5 w-5 text-[#f24822]" />
          <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
            Delta T (Temperature Difference)
          </h4>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Inlet Temp:</span>
            <span className={theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}>{rack.inletTemp}°C</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Exhaust Temp:</span>
            <span className={theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}>{rack.exhaustTemp}°C</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Delta T:</span>
            <span className={
              rack.deltaT > 25 ? 'text-[#f24822]' :
              rack.deltaT < 5 ? 'text-[#ffc400]' : 'text-[#0cce6b]'
            }>
              {rack.deltaT}°C
              {rack.deltaT > 25 && ' (High - cooling inefficiency)'}
              {rack.deltaT < 5 && ' (Low - airflow issues)'}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Equipment Utilization */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className={`p-4 rounded-lg border ${
          theme === 'dark' ? 'border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.02)]' : 'border-[rgba(0,0,0,0.1)] bg-[rgba(0,0,0,0.02)]'
        }`}
      >
        <div className="flex items-center space-x-2 mb-3">
          <Activity className="h-5 w-5 text-[#18a0fb]" />
          <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
            Equipment Utilization
          </h4>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-xs text-gray-400 mb-1">CPU</div>
            <div className="text-lg font-semibold">{rack.cpuUsage}%</div>
          </div>
          <div>
            <div className="text-xs text-gray-400 mb-1">Memory</div>
            <div className="text-lg font-semibold">{rack.memoryUsage}%</div>
          </div>
          <div>
            <div className="text-xs text-gray-400 mb-1">GPU</div>
            <div className="text-lg font-semibold">{rack.gpuUtilization}%</div>
          </div>
          <div>
            <div className="text-xs text-gray-400 mb-1">Rack Load</div>
            <div className="text-lg font-semibold">{rack.rackLoadPercentage}%</div>
          </div>
        </div>
      </motion.div>

      {/* Cooling Efficiency Index */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className={`p-4 rounded-lg border ${
          theme === 'dark' ? 'border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.02)]' : 'border-[rgba(0,0,0,0.1)] bg-[rgba(0,0,0,0.02)]'
        }`}
      >
        <div className="flex items-center space-x-2 mb-3">
          <Droplets className="h-5 w-5 text-[#18a0fb]" />
          <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
            Cooling Efficiency Index
          </h4>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Airflow:</span>
            <span className={theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}>{rack.airflowCFM} CFM</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Efficiency Index:</span>
            <span className={theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}>{rack.coolingEfficiencyIndex?.toFixed(2)}</span>
          </div>
          <div className="text-xs text-gray-400">
            CFM per kW of heat removal
          </div>
        </div>
      </motion.div>

      {/* Sustainability Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className={`p-4 rounded-lg border ${
          theme === 'dark' ? 'border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.02)]' : 'border-[rgba(0,0,0,0.1)] bg-[rgba(0,0,0,0.02)]'
        }`}
      >
        <div className="flex items-center space-x-2 mb-3">
          <Leaf className="h-5 w-5 text-[#0cce6b]" />
          <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
            Sustainability Metrics
          </h4>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>CUE (Carbon):</span>
            <span className={theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}>{rack.cue?.toFixed(3)} kg CO₂/kWh</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>WUE (Water):</span>
            <span className={theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}>{rack.wue?.toFixed(6)} L/kWh</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>PUE:</span>
            <span className={theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}>{rack.pue}</span>
          </div>
        </div>
      </motion.div>

      {/* Health/Risk Score */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className={`p-4 rounded-lg border ${
          theme === 'dark' ? 'border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.02)]' : 'border-[rgba(0,0,0,0.1)] bg-[rgba(0,0,0,0.02)]'
        }`}
      >
        <div className="flex items-center space-x-2 mb-3">
          <AlertTriangle className="h-5 w-5 text-[#ffc400]" />
          <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
            Health & Risk Score
          </h4>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-gray-400 mb-1">Health Score</div>
            <div className={`text-3xl font-bold ${getHealthColor(rack.healthScore)}`}>
              {rack.healthScore}/100
            </div>
            <div className="text-xs text-gray-400 mt-1">
              {rack.healthScore >= 80 ? 'Excellent' :
               rack.healthScore >= 60 ? 'Good' :
               rack.healthScore >= 40 ? 'Fair' : 'Poor'}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-400 mb-1">Risk Score</div>
            <div className={`text-3xl font-bold ${getRiskColor(rack.riskScore)}`}>
              {rack.riskScore}/100
            </div>
            <div className="text-xs text-gray-400 mt-1">
              {rack.riskScore < 20 ? 'Low Risk' :
               rack.riskScore < 40 ? 'Moderate Risk' : 'High Risk'}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Time-to-Failure Predictions */}
      {(rack.hoursToFailure !== null || rack.hoursToMaintenance !== undefined) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className={`p-4 rounded-lg border ${
            theme === 'dark' ? 'border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.02)]' : 'border-[rgba(0,0,0,0.1)] bg-[rgba(0,0,0,0.02)]'
          }`}
        >
          <div className="flex items-center space-x-2 mb-3">
            <Clock className="h-5 w-5 text-[#f24822]" />
            <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
              Time-to-Failure Predictions
            </h4>
          </div>
          <div className="space-y-2">
            {rack.hoursToFailure !== null && (
              <div className={`p-2 rounded border ${
                rack.hoursToFailure < 24 
                  ? theme === 'dark' ? 'border-[#f24822] bg-[rgba(242,72,34,0.1)]' : 'border-[#f24822] bg-[rgba(242,72,34,0.05)]'
                  : theme === 'dark' ? 'border-[#ffc400] bg-[rgba(255,196,0,0.1)]' : 'border-[#ffc400] bg-[rgba(255,196,0,0.05)]'
              }`}>
                <div className="text-sm font-semibold text-[#f24822]">
                  Potential Failure: ~{Math.round(rack.hoursToFailure * 10) / 10} hours
                </div>
              </div>
            )}
            {rack.hoursToMaintenance !== undefined && (
              <div className={`p-2 rounded border ${
                theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
              }`}>
                <div className="text-sm">
                  <span className={theme === 'dark' ? 'text-gray-300' : 'text-[#1a1a1a]'}>
                    Maintenance Due: {Math.round(rack.hoursToMaintenance)} hours
                  </span>
                </div>
              </div>
            )}
            {rack.trendAlerts && rack.trendAlerts.length > 0 && (
              <div className="space-y-1 mt-2">
                {rack.trendAlerts.map((alert, idx) => (
                  <div key={idx} className={`text-xs p-2 rounded ${
                    theme === 'dark' ? 'bg-[rgba(255,196,0,0.1)]' : 'bg-[rgba(255,196,0,0.05)]'
                  }`}>
                    <span className="text-[#ffc400]">⚠️ {alert.message}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default AdvancedMetrics

