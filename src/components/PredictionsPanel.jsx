import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-react'

function PredictionsPanel({ theme, rackId }) {
  const [predictions, setPredictions] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPredictions()
    const interval = setInterval(fetchPredictions, 3000)
    return () => clearInterval(interval)
  }, [rackId])

  const fetchPredictions = async () => {
    try {
      const url = rackId 
        ? `http://localhost:3001/api/predictions/${rackId}`
        : 'http://localhost:3001/api/predictions'
      const response = await fetch(url)
      const data = await response.json()
      setPredictions(rackId ? data : data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching predictions:', error)
      setLoading(false)
    }
  }

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'increasing':
        return <TrendingUp className="h-4 w-4 text-[#f24822]" />
      case 'decreasing':
        return <TrendingDown className="h-4 w-4 text-[#0cce6b]" />
      default:
        return <Minus className="h-4 w-4 text-gray-400" />
    }
  }

  const getTrendColor = (trend) => {
    switch (trend) {
      case 'increasing':
        return 'text-[#f24822]'
      case 'decreasing':
        return 'text-[#0cce6b]'
      default:
        return 'text-gray-400'
    }
  }

  if (loading) {
    return (
      <div className={`p-4 rounded-lg border ${
        theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
      }`}>
        <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
          Loading predictions...
        </p>
      </div>
    )
  }

  if (!predictions) {
    return (
      <div className={`p-4 rounded-lg border ${
        theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
      }`}>
        <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
          No predictions available yet. Need more historical data.
        </p>
      </div>
    )
  }

  // Handle both single rack and all racks response
  const predictionsList = rackId 
    ? [{ predictions: predictions.predictions, rackId: predictions.rackId }]
    : predictions

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
          Predictive Analytics
        </h3>
        <div className="flex items-center space-x-2 text-xs text-gray-400">
          <AlertTriangle className="h-3 w-3" />
          <span>5 min forecast</span>
        </div>
      </div>

      {predictionsList.map((item, idx) => {
        const preds = item.predictions || predictions
        if (!preds || Object.keys(preds).length === 0) return null

        return (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-lg border ${
              theme === 'dark' ? 'border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.02)]' : 'border-[rgba(0,0,0,0.1)] bg-[rgba(0,0,0,0.02)]'
            }`}
          >
            {!rackId && (
              <p className={`text-sm font-medium mb-3 ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
                {item.rackIdDisplay || `Rack ${item.rackId}`}
              </p>
            )}
            
            <div className="grid grid-cols-2 gap-3">
              {preds.temperature && (
                <div className={`p-3 rounded border ${
                  theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
                }`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      Temperature
                    </span>
                    {getTrendIcon(preds.temperature.trend)}
                  </div>
                  <p className={`text-lg font-semibold ${getTrendColor(preds.temperature.trend)}`}>
                    {preds.temperature.value}°C
                  </p>
                  <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                    {preds.temperature.confidence}% confidence
                  </p>
                </div>
              )}

              {preds.power && (
                <div className={`p-3 rounded border ${
                  theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
                }`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      Power
                    </span>
                    {getTrendIcon(preds.power.trend)}
                  </div>
                  <p className={`text-lg font-semibold ${getTrendColor(preds.power.trend)}`}>
                    {preds.power.value}%
                  </p>
                  <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                    {preds.power.confidence}% confidence
                  </p>
                </div>
              )}

              {preds.cpuUsage && (
                <div className={`p-3 rounded border ${
                  theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
                }`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      CPU Usage
                    </span>
                    {getTrendIcon(preds.cpuUsage.trend)}
                  </div>
                  <p className={`text-lg font-semibold ${getTrendColor(preds.cpuUsage.trend)}`}>
                    {preds.cpuUsage.value}%
                  </p>
                  <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                    {preds.cpuUsage.confidence}% confidence
                  </p>
                </div>
              )}

              {preds.memoryUsage && (
                <div className={`p-3 rounded border ${
                  theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
                }`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      Memory
                    </span>
                    {getTrendIcon(preds.memoryUsage.trend)}
                  </div>
                  <p className={`text-lg font-semibold ${getTrendColor(preds.memoryUsage.trend)}`}>
                    {preds.memoryUsage.value}%
                  </p>
                  <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                    {preds.memoryUsage.confidence}% confidence
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

export default PredictionsPanel

