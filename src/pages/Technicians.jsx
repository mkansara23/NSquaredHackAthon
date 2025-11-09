import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { User, Briefcase, Activity, Clock, TrendingUp, AlertCircle } from 'lucide-react'

function Technicians({ theme }) {
  const [technicians, setTechnicians] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedLocation, setSelectedLocation] = useState(null)

  useEffect(() => {
    fetchTechnicians()
    const interval = setInterval(fetchTechnicians, 3000)
    return () => clearInterval(interval)
  }, [selectedLocation])

  const fetchTechnicians = async () => {
    try {
      const url = selectedLocation 
        ? `http://localhost:3001/api/technicians?location=${selectedLocation}`
        : 'http://localhost:3001/api/technicians'
      const response = await fetch(url)
      const data = await response.json()
      setTechnicians(data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching technicians:', error)
      setLoading(false)
    }
  }

  const getWorkloadColor = (workload) => {
    switch (workload) {
      case 'high': return 'text-[#f24822]'
      case 'medium': return 'text-[#ffc400]'
      default: return 'text-[#0cce6b]'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return 'text-[#0cce6b]'
      case 'busy': return 'text-[#f24822]'
      case 'on-break': return 'text-[#ffc400]'
      default: return 'text-gray-400'
    }
  }

  const getCertificationBadge = (level) => {
    switch (level) {
      case 'expert': return 'bg-[#18a0fb] text-white'
      case 'senior': return 'bg-[#0cce6b] text-white'
      default: return 'bg-gray-500 text-white'
    }
  }

  return (
    <div className="flex-1 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className={`text-2xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
              Technician Management
            </h1>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Digital twin system with intelligent work order assignment
            </p>
          </div>
          
          {/* Location Filter */}
          <select
            value={selectedLocation || ''}
            onChange={(e) => setSelectedLocation(e.target.value || null)}
            className={`px-4 py-2 rounded-lg border ${
              theme === 'dark'
                ? 'bg-[#2d2d2d] border-[rgba(255,255,255,0.1)] text-white'
                : 'bg-white border-[rgba(0,0,0,0.1)] text-[#1a1a1a]'
            }`}
          >
            <option value="">All Locations</option>
            <option value="Dallas">Dallas</option>
            <option value="Singapore">Singapore</option>
            <option value="Frankfurt">Frankfurt</option>
            <option value="Tokyo">Tokyo</option>
          </select>
        </div>

        {/* Technician Grid */}
        {loading ? (
          <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            Loading technicians...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {technicians.map((tech, index) => (
              <motion.div
                key={tech.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-6 rounded-lg border card ${
                  theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#18a0fb] to-[#0c7bb8] flex items-center justify-center">
                      <User className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
                        {tech.name}
                      </h3>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        {tech.specialization}
                      </p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getCertificationBadge(tech.certificationLevel)}`}>
                    {tech.certificationLevel}
                  </span>
                </div>

                {/* Status */}
                <div className="flex items-center space-x-2 mb-4">
                  <div className={`w-2 h-2 rounded-full ${
                    tech.status === 'available' ? 'bg-[#0cce6b]' :
                    tech.status === 'busy' ? 'bg-[#f24822]' :
                    'bg-[#ffc400]'
                  }`} />
                  <span className={`text-sm font-medium ${getStatusColor(tech.status)}`}>
                    {tech.status.charAt(0).toUpperCase() + tech.status.slice(1)}
                  </span>
                  <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    • {tech.location}
                  </span>
                </div>

                {/* Metrics */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Briefcase className="h-4 w-4 text-[#18a0fb]" />
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Active Work Orders
                      </span>
                    </div>
                    <span className={`text-lg font-semibold ${getWorkloadColor(tech.activeWorkOrders >= tech.maxConcurrent ? 'high' : tech.activeWorkOrders > 0 ? 'medium' : 'low')}`}>
                      {tech.activeWorkOrders} / {tech.maxConcurrent}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Activity className="h-4 w-4 text-[#0cce6b]" />
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Completed Today
                      </span>
                    </div>
                    <span className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
                      {tech.completedToday || 0}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="h-4 w-4 text-[#ffc400]" />
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Fatigue Level
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            tech.fatigueLevel < 30 ? 'bg-[#0cce6b]' :
                            tech.fatigueLevel < 60 ? 'bg-[#ffc400]' : 'bg-[#f24822]'
                          }`}
                          style={{ width: `${tech.fatigueLevel}%` }}
                        />
                      </div>
                      <span className={`text-sm font-medium ${
                        tech.fatigueLevel < 30 ? 'text-[#0cce6b]' :
                        tech.fatigueLevel < 60 ? 'text-[#ffc400]' : 'text-[#f24822]'
                      }`}>
                        {tech.fatigueLevel}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-[#18a0fb]" />
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        Shift
                      </span>
                    </div>
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
                      {tech.shift.charAt(0).toUpperCase() + tech.shift.slice(1)}
                    </span>
                  </div>
                </div>

                {/* Skills */}
                {tech.skills && tech.skills.length > 0 && (
                  <div className="mt-4 pt-4 border-t" style={{
                    borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
                  }}>
                    <p className={`text-xs mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      Skills
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {tech.skills.map((skill, idx) => (
                        <span
                          key={idx}
                          className={`px-2 py-1 rounded text-xs ${
                            theme === 'dark'
                              ? 'bg-[rgba(24,160,251,0.1)] text-[#18a0fb]'
                              : 'bg-[rgba(24,160,251,0.1)] text-[#18a0fb]'
                          }`}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {technicians.length === 0 && !loading && (
          <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            No technicians found
          </div>
        )}
      </div>
    </div>
  )
}

export default Technicians

