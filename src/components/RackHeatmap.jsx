import { useRackData } from '../hooks/useRackData'
import { useMemo } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

function RackHeatmap({ theme }) {
  const { racks, loading } = useRackData()

  const chartData = useMemo(() => {
    if (!racks || racks.length === 0) return null

    const rackIds = racks.map((r) => r.id || r.rackId)
    const temperatures = racks.map((r) => r.temp || 0)
    const powerLevels = racks.map((r) => r.power || 0)

    return {
      labels: rackIds,
      datasets: [
        {
          label: 'Temperature (°C)',
          data: temperatures,
          backgroundColor: temperatures.map((temp) => {
            if (temp > 85) return 'rgba(239, 68, 68, 0.8)' // red
            if (temp > 75) return 'rgba(245, 158, 11, 0.8)' // yellow
            return 'rgba(34, 197, 94, 0.8)' // green
          }),
          borderColor: temperatures.map((temp) => {
            if (temp > 85) return 'rgba(239, 68, 68, 1)'
            if (temp > 75) return 'rgba(245, 158, 11, 1)'
            return 'rgba(34, 197, 94, 1)'
          }),
          borderWidth: 1,
        },
        {
          label: 'Power Load (%)',
          data: powerLevels,
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 1,
          yAxisID: 'y1',
        },
      ],
    }
  }, [racks])

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: theme === 'dark' ? '#e5e7eb' : '#374151',
        },
      },
      title: {
        display: true,
        text: 'Rack Temperature & Power Heatmap',
        color: theme === 'dark' ? '#e5e7eb' : '#374151',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          color: theme === 'dark' ? '#9ca3af' : '#6b7280',
        },
        grid: {
          color: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        },
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        beginAtZero: true,
        max: 100,
        ticks: {
          color: theme === 'dark' ? '#9ca3af' : '#6b7280',
        },
        grid: {
          drawOnChartArea: false,
        },
      },
      x: {
        ticks: {
          color: theme === 'dark' ? '#9ca3af' : '#6b7280',
          maxRotation: 45,
          minRotation: 45,
        },
        grid: {
          color: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        },
      },
    },
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-cyan-400">Loading heatmap...</div>
      </div>
    )
  }

  if (!chartData) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
          No rack data available</div>
      </div>
    )
  }

  return (
    <div className="h-96">
      <Bar data={chartData} options={options} />
    </div>
  )
}

export default RackHeatmap

