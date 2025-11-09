import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, X } from 'lucide-react'

function AlertBanner({ theme, criticalRacks, onAcknowledge }) {
  const [visible, setVisible] = useState(false)
  const [currentAlert, setCurrentAlert] = useState(null)
  const [spokenAlerts, setSpokenAlerts] = useState(new Set())
  const synthesisRef = useRef(null)

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthesisRef.current = window.speechSynthesis
    }
  }, [])

  useEffect(() => {
    if (criticalRacks && criticalRacks.length > 0) {
      const newCritical = criticalRacks.find(rack => {
        const rackId = rack.id || rack.rackId
        return rack.status === 'critical' && !spokenAlerts.has(rackId)
      })
      
      if (newCritical) {
        const rackId = newCritical.id || newCritical.rackId
        const alert = {
          rackId,
          message: `Rack ${rackId} has entered critical status`,
          timestamp: new Date().toISOString()
        }
        
        setCurrentAlert(alert)
        setVisible(true)
        setSpokenAlerts(prev => new Set([...prev, rackId]))
        
        // Voice alert
        if (synthesisRef.current) {
          const utterance = new SpeechSynthesisUtterance(
            `Alert: Rack ${rackId} has entered critical status. Please describe the issue.`
          )
          utterance.rate = 0.9
          utterance.volume = 0.9
          synthesisRef.current.speak(utterance)
        }
      }
    }
  }, [criticalRacks, spokenAlerts])

  const handleClose = () => {
    setVisible(false)
    if (currentAlert && onAcknowledge) {
      onAcknowledge(currentAlert.rackId)
    }
  }

  if (!visible || !currentAlert) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -100, opacity: 0 }}
        className={`fixed top-20 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-2xl px-4`}
      >
        <div className={`rounded-lg border-2 p-4 shadow-lg ${
          theme === 'dark'
            ? 'bg-[#2d1f1f] border-[#f24822]'
            : 'bg-[#fff5f5] border-[#f24822]'
        }`}>
          <div className="flex items-start space-x-3">
            <AlertTriangle className="h-6 w-6 text-[#f24822] flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className={`font-semibold mb-1 ${
                theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'
              }`}>
                Critical Alert
              </h3>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                {currentAlert.message}
              </p>
              <p className={`text-xs mt-1 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>
                {new Date(currentAlert.timestamp).toLocaleString()}
              </p>
            </div>
            <button
              onClick={handleClose}
              className={`p-1 rounded transition-colors ${
                theme === 'dark'
                  ? 'hover:bg-[rgba(255,255,255,0.1)] text-gray-400 hover:text-white'
                  : 'hover:bg-[rgba(0,0,0,0.05)] text-gray-500 hover:text-gray-700'
              }`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

export default AlertBanner

