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
        className={`fixed bottom-6 right-6 w-16 h-16 rounded-full flex items-center justify-center shadow-lg ${
          theme === 'dark'
            ? 'bg-gradient-to-br from-cyan-500 to-green-500 text-white'
            : 'bg-gradient-to-br from-cyan-400 to-green-400 text-white'
        } hover:scale-110 transition-transform z-50`}
      >
        <Bot className="h-8 w-8" />
      </motion.button>
    )
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        className={`fixed bottom-6 right-6 w-96 h-[600px] rounded-2xl shadow-2xl flex flex-col ${
          theme === 'dark'
            ? 'bg-gray-900/95 border border-cyan-500/30'
            : 'bg-white/95 border border-cyan-200/50'
        } backdrop-blur-md z-50`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between p-4 border-b ${
            theme === 'dark' ? 'border-gray-800' : 'border-gray-200'
          }`}
        >
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-green-500 flex items-center justify-center">
              <Bot className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">AI Assistant</h3>
              <p className="text-xs text-gray-500">Powered by Gemini</p>
            </div>
          </div>
          <button
            onClick={toggleAIChat}
            className={`p-2 rounded-lg hover:bg-gray-800 transition-colors ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {aiMessages.length === 0 && (
            <div className="text-center py-8">
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Ask me anything about the data center!
              </p>
            </div>
          )}
          {aiMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  msg.role === 'user'
                    ? theme === 'dark'
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'bg-cyan-100 text-cyan-700'
                    : theme === 'dark'
                    ? 'bg-gray-800 text-gray-200'
                    : 'bg-gray-100 text-gray-800'
                }`}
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
            </div>
          ))}
          {isProcessing && (
            <div className="flex justify-start">
              <div className="bg-gray-800 rounded-lg p-3">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div
          className={`p-4 border-t ${
            theme === 'dark' ? 'border-gray-800' : 'border-gray-200'
          }`}
        >
          <div className="flex items-center space-x-2">
            <button
              onClick={startListening}
              disabled={isListening || isProcessing}
              className={`p-2 rounded-lg transition-colors ${
                isListening
                  ? 'bg-red-500/20 text-red-400'
                  : theme === 'dark'
                  ? 'hover:bg-gray-800 text-gray-400'
                  : 'hover:bg-gray-100 text-gray-600'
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
              className={`flex-1 px-3 py-2 rounded-lg text-sm outline-none ${
                theme === 'dark'
                  ? 'bg-gray-800 text-gray-200 placeholder-gray-500'
                  : 'bg-gray-100 text-gray-800 placeholder-gray-400'
              }`}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isProcessing}
              className={`p-2 rounded-lg transition-colors ${
                input.trim() && !isProcessing
                  ? theme === 'dark'
                    ? 'bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30'
                    : 'bg-cyan-100 text-cyan-600 hover:bg-cyan-200'
                  : 'opacity-50 cursor-not-allowed'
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

