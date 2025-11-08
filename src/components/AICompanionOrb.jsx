import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, Bot } from 'lucide-react'

function AICompanionOrb({ isListening, isProcessing, onStartListening, onStopListening, onCommand }) {
  const recognitionRef = useRef(null)
  const [transcript, setTranscript] = useState('')

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = false
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = 'en-US'

        recognitionRef.current.onresult = (event) => {
          let interimTranscript = ''
          let finalTranscript = ''

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript
            if (event.results[i].isFinal) {
              finalTranscript += transcript
            } else {
              interimTranscript += transcript
            }
          }

          setTranscript(interimTranscript || finalTranscript)

          if (finalTranscript) {
            onCommand(finalTranscript)
            setTranscript('')
            onStopListening()
          }
        }

        recognitionRef.current.onerror = () => {
          setTranscript('')
          onStopListening()
        }

        recognitionRef.current.onend = () => {
          if (isListening) {
            // Restart if still listening
            try {
              recognitionRef.current.start()
            } catch (e) {
              onStopListening()
            }
          } else {
            setTranscript('')
          }
        }
      }
    }
  }, [isListening, onCommand, onStopListening])

  const handleClick = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      onStopListening()
      setTranscript('')
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start()
          onStartListening()
        } catch (e) {
          console.error('Speech recognition error:', e)
        }
      }
    }
  }

  const getOrbState = () => {
    if (isProcessing) return 'processing'
    if (isListening) return 'listening'
    return 'idle'
  }

  const state = getOrbState()

  return (
    <div className="relative">
      {/* Orb */}
      <motion.button
        onClick={handleClick}
        className="relative w-32 h-32 rounded-full flex items-center justify-center cursor-pointer focus:outline-none"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {/* Outer glow rings */}
        <AnimatePresence>
          {state === 'listening' && (
            <motion.div
              initial={{ scale: 1, opacity: 0.8 }}
              animate={{ scale: 1.5, opacity: 0 }}
              exit={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="absolute inset-0 rounded-full bg-cyan-400"
            />
          )}
          {state === 'listening' && (
            <motion.div
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 1.8, opacity: 0 }}
              exit={{ scale: 1.8, opacity: 0 }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
              className="absolute inset-0 rounded-full bg-green-400"
            />
          )}
        </AnimatePresence>

        {/* Main orb */}
        <motion.div
          animate={{
            scale: state === 'listening' ? [1, 1.1, 1] : state === 'processing' ? [1, 1.05, 1] : 1,
            boxShadow:
              state === 'listening'
                ? '0 0 40px rgba(6, 182, 212, 0.8), 0 0 80px rgba(6, 182, 212, 0.4)'
                : state === 'processing'
                ? '0 0 30px rgba(34, 197, 94, 0.6), 0 0 60px rgba(34, 197, 94, 0.3)'
                : '0 0 20px rgba(6, 182, 212, 0.3)',
          }}
          transition={{ duration: 1, repeat: state !== 'idle' ? Infinity : 0 }}
          className={`absolute inset-0 rounded-full ${
            state === 'listening'
              ? 'bg-gradient-to-br from-cyan-400 to-cyan-600'
              : state === 'processing'
              ? 'bg-gradient-to-br from-green-400 to-green-600'
              : 'bg-gradient-to-br from-cyan-500/80 to-green-500/80'
          }`}
        />

        {/* Icon */}
        <div className="relative z-10">
          {state === 'listening' ? (
            <Mic className="h-8 w-8 text-white" />
          ) : state === 'processing' ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            >
              <Bot className="h-8 w-8 text-white" />
            </motion.div>
          ) : (
            <Bot className="h-8 w-8 text-white" />
          )}
        </div>
      </motion.button>

      {/* Status text */}
      <AnimatePresence>
        {(state === 'listening' || state === 'processing' || transcript) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute top-full left-1/2 transform -translate-x-1/2 mt-4 text-center"
          >
            <p className="text-sm text-cyan-400 font-medium">
              {transcript ? (
                <>
                  <span className="text-cyan-300">Listening...</span>
                  <br />
                  <span className="text-xs mt-1 block">{transcript}</span>
                </>
              ) : state === 'processing' ? (
                'Interpreting...'
              ) : (
                'Listening...'
              )}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default AICompanionOrb

