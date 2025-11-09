import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Thermometer, Zap, Droplets, Gauge, TrendingUp, TrendingDown } from 'lucide-react'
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

function SensorMetrics({ theme }) {
  const [sensors, setSensors] = useState([])
  const [history, setHistory] = useState({ temperature: [], power: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSensors()
    // Poll every 2 seconds for real-time updates
    const interval = setInterval(fetchSensors, 2000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    fetchHistory()
    // Poll every 2 seconds for real-time updates
    const interval = setInterval(fetchHistory, 2000)
    return () => clearInterval(interval)
  }, [])

  const fetchSensors = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/sensors')
      const data = await response.json()
      setSensors(data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching sensors:', error)
    }
  }

  const fetchHistory = async () => {
    try {
      const tempResponse = await fetch('http://localhost:3001/api/sensors/history?type=temperature&limit=20')
      const powerResponse = await fetch('http://localhost:3001/api/sensors/history?type=power&limit=20')
      const tempData = await tempResponse.json()
      const powerData = await powerResponse.json()
      setHistory({ temperature: tempData, power: powerData })
    } catch (error) {
      console.error('Error fetching history:', error)
    }
  }

  const avgTemp = sensors.length > 0
    ? Math.round(sensors.reduce((sum, s) => sum + (s.temperature || 0), 0) / sensors.length * 10) / 10
    : 0
  const avgPower = sensors.length > 0
    ? Math.round(sensors.reduce((sum, s) => sum + (s.power || 0), 0) / sensors.length * 10) / 10
    : 0
  const avgHumidity = sensors.length > 0
    ? Math.round(sensors.reduce((sum, s) => sum + (s.humidity || 0), 0) / sensors.length * 10) / 10
    : 0
  const avgVoltage = sensors.length > 0
    ? Math.round((sensors.reduce((sum, s) => sum + (s.voltage || 0), 0) / sensors.length) * 10) / 10
    : 0
  const avgCpuUsage = sensors.length > 0
    ? Math.round(sensors.reduce((sum, s) => sum + (s.cpuUsage || 0), 0) / sensors.length * 10) / 10
    : 0
  const avgNetworkTraffic = sensors.length > 0
    ? Math.round(sensors.reduce((sum, s) => sum + (s.networkTraffic || 0), 0) / sensors.length * 10) / 10
    : 0

  const tempChartData = {
    labels: history.temperature.slice(-10).map((_, i) => `T-${i + 1}`),
    datasets: [
      {
        label: 'Temperature (°C)',
        data: history.temperature.slice(-10).map(h => h.value),
        borderColor: '#f24822',
        backgroundColor: 'rgba(242, 72, 34, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  }

  const powerChartData = {
    labels: history.power.slice(-10).map((_, i) => `T-${i + 1}`),
    datasets: [
      {
        label: 'Power (%)',
        data: history.power.slice(-10).map(h => h.value),
        borderColor: '#ffc400',
        backgroundColor: 'rgba(255, 196, 0, 0.1)',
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
        display: false
      },
      tooltip: {
        backgroundColor: theme === 'dark' ? '#2d2d2d' : '#ffffff',
        titleColor: theme === 'dark' ? '#ffffff' : '#1a1a1a',
        bodyColor: theme === 'dark' ? '#ffffff' : '#1a1a1a',
        borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
        borderWidth: 1
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        grid: {
          color: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
        },
        ticks: {
          color: theme === 'dark' ? '#9ca3af' : '#6b7280'
        }
      },
      x: {
        grid: {
          color: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
        },
        ticks: {
          color: theme === 'dark' ? '#9ca3af' : '#6b7280'
        }
      }
    }
  }

  return (
    <div className="space-y-4">
      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-lg border card ${
            theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <Thermometer className="h-5 w-5 text-[#f24822]" />
            {avgTemp > 75 ? (
              <TrendingUp className="h-4 w-4 text-[#f24822]" />
            ) : (
              <TrendingDown className="h-4 w-4 text-[#0cce6b]" />
            )}
          </div>
          <p className={`text-xs mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            Temperature
          </p>
          <motion.p 
            key={avgTemp}
            initial={{ scale: 1.05 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.2 }}
            className="text-2xl font-semibold text-[#f24822]"
          >
            {avgTemp.toFixed(1)}°C
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`p-4 rounded-lg border card ${
            theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <Zap className="h-5 w-5 text-[#ffc400]" />
            {avgPower > 65 ? (
              <TrendingUp className="h-4 w-4 text-[#ffc400]" />
            ) : (
              <TrendingDown className="h-4 w-4 text-[#0cce6b]" />
            )}
          </div>
          <p className={`text-xs mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            Power Draw
          </p>
          <motion.p 
            key={avgPower}
            initial={{ scale: 1.05 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.2 }}
            className="text-2xl font-semibold text-[#ffc400]"
          >
            {avgPower.toFixed(1)}%
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`p-4 rounded-lg border card ${
            theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <Droplets className="h-5 w-5 text-[#18a0fb]" />
          </div>
          <p className={`text-xs mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            Humidity
          </p>
          <motion.p 
            key={avgHumidity}
            initial={{ scale: 1.05 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.2 }}
            className="text-2xl font-semibold text-[#18a0fb]"
          >
            {avgHumidity.toFixed(1)}%
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={`p-4 rounded-lg border card ${
            theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <Gauge className="h-5 w-5 text-[#0cce6b]" />
          </div>
          <p className={`text-xs mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            Voltage
          </p>
          <motion.p 
            key={avgVoltage}
            initial={{ scale: 1.05 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.2 }}
            className="text-2xl font-semibold text-[#0cce6b]"
          >
            {avgVoltage.toFixed(1)}V
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className={`p-4 rounded-lg border card ${
            theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <Zap className="h-5 w-5 text-[#18a0fb]" />
          </div>
          <p className={`text-xs mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            CPU Usage
          </p>
          <motion.p 
            key={avgCpuUsage}
            initial={{ scale: 1.05 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.2 }}
            className="text-2xl font-semibold text-[#18a0fb]"
          >
            {avgCpuUsage.toFixed(1)}%
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className={`p-4 rounded-lg border card ${
            theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="h-5 w-5 text-[#0cce6b]" />
          </div>
          <p className={`text-xs mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            Network
          </p>
          <p className="text-2xl font-semibold text-[#0cce6b]">{avgNetworkTraffic.toFixed(1)} Gbps</p>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-lg border card ${
            theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
          }`}
        >
          <h3 className={`text-sm font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
            Temperature Trend
          </h3>
          <div className="h-48">
            {history.temperature.length > 0 ? (
              <Line data={tempChartData} options={chartOptions} />
            ) : (
              <div className={`h-full flex items-center justify-center ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                Loading data...
              </div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`p-4 rounded-lg border card ${
            theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
          }`}
        >
          <h3 className={`text-sm font-semibold mb-3 ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
            Power Draw Trend
          </h3>
          <div className="h-48">
            {history.power.length > 0 ? (
              <Line data={powerChartData} options={chartOptions} />
            ) : (
              <div className={`h-full flex items-center justify-center ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                Loading data...
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default SensorMetrics

