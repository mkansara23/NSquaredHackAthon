import { useState } from 'react'
import { Grid3x3, Map, Box } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import RackGrid from '../components/RackGrid'
import RackHeatmap from '../components/RackHeatmap'
import Rack3D from '../components/Rack3D'

function Racks({ theme }) {
  const { visualizationMode, setVisualizationMode } = useAppStore()
  const [highlightedRacks, setHighlightedRacks] = useState([])

  const modes = [
    { id: 'grid', icon: Grid3x3, label: 'Grid View' },
    { id: 'heatmap', icon: Map, label: 'Heat Map' },
    { id: '3d', icon: Box, label: '3D View' },
  ]

  return (
    <div className="flex-1 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className={`text-2xl font-bold mb-1 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
              Rack Visualization
            </h1>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Monitor and manage data center racks
            </p>
          </div>

          {/* Mode Selector */}
          <div className="flex items-center space-x-2">
            {modes.map((mode) => {
              const Icon = mode.icon
              return (
                <button
                  key={mode.id}
                  onClick={() => setVisualizationMode(mode.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm transition-colors ${
                    visualizationMode === mode.id
                      ? theme === 'dark'
                        ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                        : 'bg-cyan-100 text-cyan-600 border border-cyan-200'
                      : theme === 'dark'
                      ? 'text-gray-400 hover:bg-gray-800'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{mode.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Visualization */}
        <div className={`p-6 rounded-lg border ${
          theme === 'dark'
            ? 'bg-gray-800/30 border-gray-700'
            : 'bg-white/50 border-gray-200'
        }`}>
          {visualizationMode === 'grid' && (
            <RackGrid theme={theme} highlightedRacks={highlightedRacks} />
          )}
          {visualizationMode === 'heatmap' && (
            <RackHeatmap theme={theme} />
          )}
          {visualizationMode === '3d' && (
            <Rack3D theme={theme} />
          )}
        </div>
      </div>
    </div>
  )
}

export default Racks

