import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { FileText, AlertCircle, Info, AlertTriangle, XCircle } from 'lucide-react'

function SystemLogs({ theme }) {
  const [logs, setLogs] = useState([])
  const [filter, setFilter] = useState('all')
  const logsEndRef = useRef(null)

  useEffect(() => {
    fetchLogs()
    const interval = setInterval(fetchLogs, 2000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  const fetchLogs = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/logs?limit=50')
      const data = await response.json()
      setLogs(data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)))
    } catch (error) {
      console.error('Error fetching logs:', error)
    }
  }

  const getLogIcon = (level) => {
    switch (level) {
      case 'info': return <Info className="h-4 w-4 text-[#18a0fb]" />
      case 'warning': return <AlertTriangle className="h-4 w-4 text-[#ffc400]" />
      case 'critical': return <XCircle className="h-4 w-4 text-[#f24822]" />
      case 'error': return <AlertCircle className="h-4 w-4 text-[#f24822]" />
      default: return <FileText className="h-4 w-4 text-gray-400" />
    }
  }

  const getLogColor = (level) => {
    switch (level) {
      case 'info': return 'text-[#18a0fb]'
      case 'warning': return 'text-[#ffc400]'
      case 'critical': return 'text-[#f24822]'
      case 'error': return 'text-[#f24822]'
      default: return theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
    }
  }

  const filteredLogs = filter === 'all' 
    ? logs 
    : logs.filter(log => log.level === filter)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
          System Logs
        </h2>
        <div className="flex items-center space-x-2">
          {['all', 'info', 'warning', 'critical', 'error'].map((level) => (
            <button
              key={level}
              onClick={() => setFilter(level)}
              className={`px-3 py-1 rounded text-xs border transition-all capitalize ${
                filter === level
                  ? theme === 'dark'
                    ? 'border-[#18a0fb] text-[#18a0fb] bg-[rgba(24,160,251,0.1)]'
                    : 'border-[#18a0fb] text-[#18a0fb] bg-[rgba(24,160,251,0.1)]'
                  : theme === 'dark'
                  ? 'border-[rgba(255,255,255,0.1)] text-gray-400 hover:bg-[rgba(255,255,255,0.05)]'
                  : 'border-[rgba(0,0,0,0.1)] text-gray-500 hover:bg-[rgba(0,0,0,0.05)]'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div className={`rounded-lg border ${
        theme === 'dark' ? 'border-[rgba(255,255,255,0.1)] bg-[#2d2d2d]' : 'border-[rgba(0,0,0,0.1)] bg-white'
      }`}>
        <div className="p-4 max-h-96 overflow-y-auto space-y-2 font-mono text-xs">
          {filteredLogs.length === 0 ? (
            <div className={`text-center py-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              No logs found
            </div>
          ) : (
            filteredLogs.map((log, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.01 }}
                className={`flex items-start space-x-3 py-2 px-3 rounded ${
                  theme === 'dark' ? 'hover:bg-[rgba(255,255,255,0.03)]' : 'hover:bg-[rgba(0,0,0,0.02)]'
                }`}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {getLogIcon(log.level)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className={`font-semibold ${getLogColor(log.level)}`}>
                      [{log.level.toUpperCase()}]
                    </span>
                    <span className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    {log.source && (
                      <span className={`px-2 py-0.5 rounded ${
                        theme === 'dark' ? 'bg-[rgba(255,255,255,0.05)] text-gray-400' : 'bg-[rgba(0,0,0,0.05)] text-gray-500'
                      }`}>
                        {log.source}
                      </span>
                    )}
                  </div>
                  <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}>
                    {log.message}
                  </p>
                </div>
              </motion.div>
            ))
          )}
          <div ref={logsEndRef} />
        </div>
      </div>
    </div>
  )
}

export default SystemLogs

