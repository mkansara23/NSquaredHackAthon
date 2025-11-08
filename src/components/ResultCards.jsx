import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, FileText, CheckCircle2, Activity } from 'lucide-react'

function ResultCards({ results, theme }) {
  const getIcon = (action) => {
    switch (action) {
      case 'overheating':
        return <AlertTriangle className="h-5 w-5 text-red-400" />
      case 'create_ticket':
        return <FileText className="h-5 w-5 text-cyan-400" />
      case 'summary':
        return <Activity className="h-5 w-5 text-green-400" />
      case 'rack_status':
        return <Activity className="h-5 w-5 text-blue-400" />
      case 'average_temp':
        return <Activity className="h-5 w-5 text-purple-400" />
      default:
        return <CheckCircle2 className="h-5 w-5 text-cyan-400" />
    }
  }

  const getColor = (action) => {
    switch (action) {
      case 'overheating':
        return theme === 'dark' ? 'bg-red-500/10 border-red-500/30' : 'bg-red-50 border-red-200'
      case 'create_ticket':
        return theme === 'dark' ? 'bg-cyan-500/10 border-cyan-500/30' : 'bg-cyan-50 border-cyan-200'
      case 'summary':
        return theme === 'dark' ? 'bg-green-500/10 border-green-500/30' : 'bg-green-50 border-green-200'
      case 'rack_status':
        return theme === 'dark' ? 'bg-blue-500/10 border-blue-500/30' : 'bg-blue-50 border-blue-200'
      case 'average_temp':
        return theme === 'dark' ? 'bg-purple-500/10 border-purple-500/30' : 'bg-purple-50 border-purple-200'
      default:
        return theme === 'dark' ? 'bg-cyan-500/10 border-cyan-500/30' : 'bg-cyan-50 border-cyan-200'
    }
  }

  return (
    <div className="space-y-3">
      <AnimatePresence>
        {results.map((result, index) => (
          <motion.div
            key={result.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ delay: index * 0.1 }}
            className={`p-4 rounded-xl backdrop-blur-md border ${getColor(result.action)}`}
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 mt-0.5">{getIcon(result.action)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3
                    className={`text-sm font-semibold ${
                      theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                    }`}
                  >
                    {result.data?.title || 'Command Executed'}
                  </h3>
                  <span
                    className={`text-xs ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}
                  >
                    {new Date(result.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p
                  className={`text-xs ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                  }`}
                >
                  {result.data?.message || result.data?.status || 'Action completed'}
                </p>
                {result.data?.ticket_id && (
                  <p
                    className={`text-xs mt-2 font-mono ${
                      theme === 'dark' ? 'text-cyan-400' : 'text-cyan-600'
                    }`}
                  >
                    Ticket #{result.data.ticket_id}
                  </p>
                )}
                {result.data?.racks && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {result.data.racks.map((rack, i) => (
                      <span
                        key={i}
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          theme === 'dark'
                            ? 'bg-red-500/20 text-red-300'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {rack}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export default ResultCards

