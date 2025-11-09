import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Leaf, Droplets, Zap, DollarSign, TrendingDown, TrendingUp } from 'lucide-react'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

function Sustainability({ theme }) {
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [history, setHistory] = useState([])

  useEffect(() => {
    fetchMetrics()
    const interval = setInterval(fetchMetrics, 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (metrics) {
      setHistory(prev => [...prev, metrics].slice(-20))
    }
  }, [metrics])

  const fetchMetrics = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/sustainability')
      const data = await response.json()
      setMetrics(data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching sustainability metrics:', error)
      setLoading(false)
    }
  }

  const chartData = {
    labels: history.map((_, i) => `T-${history.length - i}`),
    datasets: [
      {
        label: 'PUE',
        data: history.map(h => parseFloat(h.pue)),
        borderColor: '#18a0fb',
        backgroundColor: 'rgba(24, 160, 251, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: theme === 'dark' ? '#fff' : '#1a1a1a'
        }
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        min: 1.0,
        max: 1.6,
        ticks: {
          color: theme === 'dark' ? '#999' : '#666'
        },
        grid: {
          color: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
        }
      },
      x: {
        ticks: {
          color: theme === 'dark' ? '#999' : '#666'
        },
        grid: {
          color: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
        }
      }
    }
  }

  if (loading || !metrics) {
    return (
      <div className="flex-1 p-6">
        <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
          Loading sustainability metrics...
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className={`text-2xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
            Sustainability Dashboard
          </h1>
          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            Environmental impact and energy efficiency metrics
          </p>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-5 rounded-lg border card ${
              theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <Zap className="h-5 w-5 text-[#ffc400]" />
              <span className={`text-xs px-2 py-1 rounded ${
                parseFloat(metrics.pue) < 1.3 
                  ? 'bg-[rgba(12,206,107,0.2)] text-[#0cce6b]'
                  : parseFloat(metrics.pue) < 1.5
                  ? 'bg-[rgba(255,196,0,0.2)] text-[#ffc400]'
                  : 'bg-[rgba(242,72,34,0.2)] text-[#f24822]'
              }`}>
                {parseFloat(metrics.pue) < 1.3 ? 'Excellent' : parseFloat(metrics.pue) < 1.5 ? 'Good' : 'Needs Improvement'}
              </span>
            </div>
            <p className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Power Usage Effectiveness (PUE)
            </p>
            <p className="text-3xl font-semibold text-[#ffc400]">{metrics.pue}</p>
            <p className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
              Lower is better (ideal: 1.0)
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={`p-5 rounded-lg border card ${
              theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <Leaf className="h-5 w-5 text-[#0cce6b]" />
            </div>
            <p className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Carbon Intensity
            </p>
            <p className="text-3xl font-semibold text-[#0cce6b]">{metrics.carbonIntensity}</p>
            <p className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
              kg CO₂ per kWh
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`p-5 rounded-lg border card ${
              theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <Droplets className="h-5 w-5 text-[#18a0fb]" />
            </div>
            <p className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Water Usage
            </p>
            <p className="text-3xl font-semibold text-[#18a0fb]">{metrics.totalWater}</p>
            <p className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
              Liters per hour
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className={`p-5 rounded-lg border card ${
              theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <DollarSign className="h-5 w-5 text-[#0cce6b]" />
            </div>
            <p className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Energy Cost
            </p>
            <p className="text-3xl font-semibold text-[#0cce6b]">${metrics.energyCostPerHour}</p>
            <p className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
              Per hour
            </p>
          </motion.div>
        </div>

        {/* Detailed Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* PUE Trend Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className={`p-6 rounded-lg border card ${
              theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
            }`}
          >
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
              PUE Trend
            </h3>
            <div className="h-64">
              <Line data={chartData} options={chartOptions} />
            </div>
          </motion.div>

          {/* Additional Metrics */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className={`p-6 rounded-lg border card ${
              theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
            }`}
          >
            <h3 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
              Environmental Impact
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  Total CO₂ Emissions
                </span>
                <span className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
                  {metrics.totalCO2} kg
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  Average Uptime
                </span>
                <span className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
                  {metrics.averageUptime} days
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  Total Racks Monitored
                </span>
                <span className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
                  {metrics.totalRacks}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default Sustainability

