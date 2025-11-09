import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, X, Mic, Send, VolumeX } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'

function AICommandConsole({ theme, criticalRacks = [], onWorkOrderCreated }) {
  const { voiceMode } = useAppStore()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [awaitingWorkOrderDescription, setAwaitingWorkOrderDescription] = useState(null)
  const messagesEndRef = useRef(null)
  const recognitionRef = useRef(null)
  const synthesisRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Prompt user for work order when critical rack detected
  useEffect(() => {
    if (criticalRacks.length > 0 && !awaitingWorkOrderDescription) {
      const rack = criticalRacks[0]
      const rackId = rack.id || parseInt(rack.rackId?.replace('Rack ', '') || '0')
      const rackDisplayName = rack.rackId || `Rack ${rackId}`
      setAwaitingWorkOrderDescription(rackId)
      
      const promptMessage = {
        id: Date.now(),
        role: 'assistant',
        content: `${rackDisplayName} entered critical state. Please describe the issue for work order logging.`,
        timestamp: new Date().toISOString()
      }
      setMessages(prev => [...prev, promptMessage])
      
      // Speak prompt only if voice mode is ON
      if (voiceMode && synthesisRef.current) {
        const utterance = new SpeechSynthesisUtterance(
          `${rackDisplayName} entered critical state. Please describe the issue.`
        )
        utterance.rate = 0.9
        utterance.volume = 0.9
        synthesisRef.current.speak(utterance)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [criticalRacks, awaitingWorkOrderDescription, voiceMode])

  // Initialize speech recognition and synthesis
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Speech Recognition
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
        if (SpeechRecognition) {
          recognitionRef.current = new SpeechRecognition()
          recognitionRef.current.continuous = false
          recognitionRef.current.interimResults = true
          recognitionRef.current.lang = 'en-US'

          recognitionRef.current.onresult = (event) => {
            let finalTranscript = ''
            for (let i = event.resultIndex; i < event.results.length; i++) {
              if (event.results[i].isFinal) {
                finalTranscript += event.results[i][0].transcript
              }
            }
            if (finalTranscript) {
              setInput(finalTranscript)
              handleSend(finalTranscript)
            }
          }

          recognitionRef.current.onerror = () => {
            setIsListening(false)
          }

          recognitionRef.current.onend = () => {
            setIsListening(false)
          }
        }
      }

      // Speech Synthesis
      if ('speechSynthesis' in window) {
        synthesisRef.current = window.speechSynthesis
      }
    }
  }, [])

  // Text-to-Speech function
  const speak = (text) => {
    if (!synthesisRef.current) return

    // Stop any ongoing speech
    synthesisRef.current.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.9 // Slightly slower for clarity
    utterance.pitch = 1.0
    utterance.volume = 0.8

    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)

    synthesisRef.current.speak(utterance)
  }

  const stopSpeaking = () => {
    if (synthesisRef.current) {
      synthesisRef.current.cancel()
      setIsSpeaking(false)
    }
  }

  const handleSend = async (message = input) => {
    if (!message.trim() || isProcessing) return

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsProcessing(true)

    // If awaiting work order description, create work order
    if (awaitingWorkOrderDescription) {
      try {
        const rackId = awaitingWorkOrderDescription
        const rackDisplayName = `Rack ${rackId}`
        const response = await fetch('http://localhost:3001/api/tickets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            target: rackDisplayName,
            issue: message,
            priority: 'high',
            description: `User-reported issue for ${rackDisplayName}: ${message}`
          })
        })

        if (response.ok) {
          const ticket = await response.json()
          const aiMessage = {
            id: Date.now() + 1,
            role: 'assistant',
            content: `Work order #${ticket.id} created for ${rackDisplayName}.`,
            timestamp: new Date().toISOString()
          }
          setMessages(prev => [...prev, aiMessage])
          setAwaitingWorkOrderDescription(null)
          
          if (onWorkOrderCreated) {
            onWorkOrderCreated(rackId)
          }
          
          // Speak confirmation only if voice mode is ON
          if (voiceMode) {
            speak(`Work order ${ticket.id} created for ${rackDisplayName}`)
          }
        }
      } catch (error) {
        console.error('Error creating work order:', error)
        const errorMessage = {
          id: Date.now() + 1,
          role: 'assistant',
          content: 'Sorry, I encountered an error creating the work order. Please try again.',
          timestamp: new Date().toISOString()
        }
        setMessages(prev => [...prev, errorMessage])
      } finally {
        setIsProcessing(false)
      }
      return
    }

    // Normal AI command processing
    try {
      const response = await fetch('http://localhost:3001/api/agent/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: message })
      })

      const result = await response.json()

      // Don't show workflow steps - just the conversational response
      const aiMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: result.result?.message || 'Command executed successfully.',
        timestamp: new Date().toISOString()
      }
      setMessages(prev => [...prev, aiMessage])
      
      // Speak the AI response only if voice mode is ON
      if (voiceMode) {
        const responseText = result.result?.message || 'Command executed successfully.'
        speak(responseText)
      }
    } catch (error) {
      console.error('AI Error:', error)
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        error: error.message,
        timestamp: new Date().toISOString()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsProcessing(false)
    }
  }

  const startListening = () => {
    if (recognitionRef.current) {
      try {
        setIsListening(true)
        recognitionRef.current.start()
      } catch (error) {
        console.error('Speech recognition error:', error)
        setIsListening(false)
      }
    } else {
      alert('Speech recognition not supported in this browser')
    }
  }


  if (!isOpen) {
    return (
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 w-16 h-16 rounded-full flex items-center justify-center border-2 z-50 transition-all ${
          theme === 'dark'
            ? 'bg-[#2d2d2d] border-[rgba(255,255,255,0.1)] hover:border-[#18a0fb]'
            : 'bg-white border-[rgba(0,0,0,0.1)] hover:border-[#18a0fb]'
        }`}
        style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)' }}
      >
        <Bot className="h-8 w-8 text-[#18a0fb]" />
      </motion.button>
    )
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        className={`fixed bottom-6 right-6 w-[500px] h-[700px] rounded-lg border flex flex-col z-50 ${
          theme === 'dark'
            ? 'bg-[#2d2d2d] border-[rgba(255,255,255,0.1)]'
            : 'bg-white border-[rgba(0,0,0,0.1)]'
        }`}
        style={{ boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)' }}
      >
        {/* Header */}
        <div className={`flex items-center justify-between p-4 border-b ${
          theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
        }`}>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-[#18a0fb] flex items-center justify-center">
              <Bot className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
                OpsGPT
              </h3>
              <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                {voiceMode ? (isSpeaking ? 'Speaking...' : 'Voice ON') : 'Voice OFF'} • Intelligent Datacenter Assistant
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {isSpeaking && (
              <button
                onClick={stopSpeaking}
                className={`p-2 rounded border transition-all ${
                  theme === 'dark'
                    ? 'border-[#f24822] text-[#f24822] bg-[rgba(242,72,34,0.1)] hover:bg-[rgba(242,72,34,0.2)]'
                    : 'border-[#f24822] text-[#f24822] bg-[rgba(242,72,34,0.1)] hover:bg-[rgba(242,72,34,0.2)]'
                }`}
                title="Stop speaking"
              >
                <VolumeX className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={() => setIsOpen(false)}
              className={`p-2 rounded border transition-all ${
                theme === 'dark'
                  ? 'border-[rgba(255,255,255,0.1)] text-gray-400 hover:bg-[rgba(255,255,255,0.05)]'
                  : 'border-[rgba(0,0,0,0.1)] text-gray-500 hover:bg-[rgba(0,0,0,0.05)]'
              }`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>


        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                I'm OpsGPT, your intelligent datacenter assistant. I know all rack data and can help you monitor, diagnose, and manage issues.
              </p>
              <div className="mt-4 space-y-2 text-left">
                <p className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                  Try asking me:
                </p>
                <ul className={`text-xs space-y-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  <li>• "What's the status of Rack 12?"</li>
                  <li>• "Are there any problems?"</li>
                  <li>• "What should I do about Rack 7?"</li>
                  <li>• "How are all the racks doing?"</li>
                </ul>
              </div>
            </div>
          )}
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 border ${
                  msg.role === 'user'
                    ? theme === 'dark'
                      ? 'bg-[rgba(24,160,251,0.15)] border-[rgba(24,160,251,0.3)] text-[#18a0fb]'
                      : 'bg-[rgba(24,160,251,0.1)] border-[rgba(24,160,251,0.2)] text-[#18a0fb]'
                    : theme === 'dark'
                    ? 'bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.1)] text-gray-300'
                    : 'bg-[rgba(0,0,0,0.02)] border-[rgba(0,0,0,0.1)] text-gray-700'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                ) : (
                  <p className="text-sm">{msg.content}</p>
                )}
              </div>
            </motion.div>
          ))}
          {isProcessing && (
            <div className="flex justify-start">
              <div className={`border rounded-lg p-3 ${
                theme === 'dark'
                  ? 'bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.1)]'
                  : 'bg-[rgba(0,0,0,0.02)] border-[rgba(0,0,0,0.1)]'
              }`}>
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-[#18a0fb] rounded-full animate-pulse" />
                  <div className="w-2 h-2 bg-[#18a0fb] rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <div className="w-2 h-2 bg-[#18a0fb] rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className={`p-4 border-t ${
          theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
        }`}>
          <div className="flex items-center space-x-2">
            <button
              onClick={startListening}
              disabled={isListening || isProcessing}
              className={`p-2 rounded border transition-all ${
                isListening
                  ? theme === 'dark'
                    ? 'border-[#f24822] text-[#f24822] bg-[rgba(242,72,34,0.1)]'
                    : 'border-[#f24822] text-[#f24822] bg-[rgba(242,72,34,0.1)]'
                  : theme === 'dark'
                  ? 'border-[rgba(255,255,255,0.1)] text-[#18a0fb] hover:bg-[rgba(255,255,255,0.05)]'
                  : 'border-[rgba(0,0,0,0.1)] text-[#18a0fb] hover:bg-[rgba(0,0,0,0.05)]'
              }`}
            >
              <Mic className="h-4 w-4" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask OpsGPT anything about the racks..."
              disabled={isProcessing}
              className={`flex-1 px-3 py-2 rounded text-sm outline-none border transition-all ${
                theme === 'dark'
                  ? 'bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.1)] text-gray-300 placeholder-gray-500 focus:border-[#18a0fb]'
                  : 'bg-[rgba(0,0,0,0.02)] border-[rgba(0,0,0,0.1)] text-gray-700 placeholder-gray-400 focus:border-[#18a0fb]'
              }`}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isProcessing}
              className={`p-2 rounded border transition-all ${
                input.trim() && !isProcessing
                  ? theme === 'dark'
                    ? 'border-[#18a0fb] text-[#18a0fb] hover:bg-[rgba(24,160,251,0.1)]'
                    : 'border-[#18a0fb] text-[#18a0fb] hover:bg-[rgba(24,160,251,0.1)]'
                  : theme === 'dark'
                  ? 'border-[rgba(255,255,255,0.1)] text-gray-500 opacity-50 cursor-not-allowed'
                  : 'border-[rgba(0,0,0,0.1)] text-gray-400 opacity-50 cursor-not-allowed'
              }`}
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

export default AICommandConsole

