import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, X, Mic, Send, Minimize2 } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { useRackData } from '../hooks/useRackData'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { processAICommand } from '../utils/geminiAI'

function AIAssistant({ theme }) {
  const { aiChatOpen, toggleAIChat, aiMessages, addAIMessage } = useAppStore()
  const { racks } = useRackData()
  const [input, setInput] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const messagesEndRef = useRef(null)
  const recognitionRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [aiMessages])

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
  }, [])

  const handleSend = async (message = input) => {
    if (!message.trim() || isProcessing) return

    const userMessage = {
      role: 'user',
      content: message,
    }
    addAIMessage(userMessage)
    setInput('')
    setIsProcessing(true)

    try {
      // Process with Gemini AI (or fallback)
      const response = await processAICommand(message, racks)
      
      const aiMessage = {
        role: 'assistant',
        content: response.content || response.message,
        data: response.data,
        type: response.type || 'text',
      }
      addAIMessage(aiMessage)
    } catch (error) {
      console.error('AI Error:', error)
      addAIMessage({
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        type: 'error',
      })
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
    }
  }

  if (!aiChatOpen) {
    return (
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        onClick={toggleAIChat}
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
        className={`fixed bottom-6 right-6 w-96 h-[600px] rounded-lg border flex flex-col z-50 ${
          theme === 'dark'
            ? 'bg-[#2d2d2d] border-[rgba(255,255,255,0.1)]'
            : 'bg-white border-[rgba(0,0,0,0.12)]'
        }`}
        style={{ boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)' }}
      >
        {/* Header */}
        <div className={`flex items-center justify-between p-4 border-b ${
          theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.12)]'
        }`}>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-[#18a0fb] flex items-center justify-center">
              <Bot className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#0a0a0a]'}`} style={{ fontFamily: 'Inter, sans-serif' }}>AI Assistant</h3>
              <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`} style={{ fontFamily: 'Inter, sans-serif' }}>Powered by Gemini</p>
            </div>
          </div>
          <button
            onClick={toggleAIChat}
            className={`p-2 rounded border transition-all ${
              theme === 'dark'
                ? 'border-[rgba(255,255,255,0.1)] text-gray-400 hover:bg-[rgba(255,255,255,0.05)]'
                : 'border-[rgba(0,0,0,0.12)] text-gray-600 hover:bg-[rgba(0,0,0,0.06)]'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {aiMessages.length === 0 && (
            <div className="text-center py-8">
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`} style={{ fontFamily: 'Inter, sans-serif' }}>
                Ask me anything about the data center!
              </p>
            </div>
          )}
          {aiMessages.map((msg) => (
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
                    : 'bg-[rgba(0,0,0,0.03)] border-[rgba(0,0,0,0.12)] text-[#0a0a0a]'
                }`}
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                {msg.role === 'assistant' ? (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    className="prose prose-sm dark:prose-invert max-w-none"
                  >
                    {msg.content}
                  </ReactMarkdown>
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
                  : 'bg-[rgba(0,0,0,0.03)] border-[rgba(0,0,0,0.12)]'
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
          theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.12)]'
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
                  : 'border-[rgba(0,0,0,0.12)] text-[#18a0fb] hover:bg-[rgba(0,0,0,0.06)]'
              }`}
            >
              <Mic className="h-4 w-4" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type or speak a command..."
              disabled={isProcessing}
              className={`flex-1 px-3 py-2 rounded text-sm outline-none border transition-all ${
                theme === 'dark'
                  ? 'bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.1)] text-gray-300 placeholder-gray-500 focus:border-[#18a0fb]'
                  : 'bg-[rgba(0,0,0,0.03)] border-[rgba(0,0,0,0.12)] text-[#0a0a0a] placeholder-gray-500 focus:border-[#18a0fb]'
              }`}
              style={{ fontFamily: 'Inter, sans-serif' }}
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
                  : 'border-[rgba(0,0,0,0.12)] text-gray-500 opacity-50 cursor-not-allowed'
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

export default AIAssistant

