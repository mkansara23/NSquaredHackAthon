import { useState } from 'react'
import { Send, Mic } from 'lucide-react'
import { motion } from 'framer-motion'

function CommandInput({ onCommand, isListening, setIsListening, isProcessing, theme }) {
  const [input, setInput] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (input.trim() && !isProcessing) {
      onCommand(input)
      setInput('')
    }
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className={`relative max-w-2xl mx-auto ${
        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
      }`}
    >
      <div
        className={`flex items-center space-x-3 p-4 rounded-2xl backdrop-blur-md border ${
          theme === 'dark'
            ? 'bg-gray-900/50 border-cyan-500/30 focus-within:border-cyan-400/50'
            : 'bg-white/80 border-cyan-200/50 focus-within:border-cyan-400/70'
        } transition-colors`}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a command or click the orb to speak..."
          disabled={isProcessing}
          className={`flex-1 bg-transparent outline-none text-sm placeholder:${
            theme === 'dark' ? 'gray-500' : 'gray-400'
          }`}
        />

        <div className="flex items-center space-x-2">
          {isListening && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"
            />
          )}

          <button
            type="button"
            onClick={() => setIsListening(!isListening)}
            className={`p-2 rounded-lg transition-colors ${
              theme === 'dark'
                ? isListening
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'hover:bg-gray-800 text-gray-400'
                : isListening
                ? 'bg-cyan-100 text-cyan-600'
                : 'hover:bg-gray-100 text-gray-500'
            }`}
            aria-label="Toggle voice input"
          >
            <Mic className="h-4 w-4" />
          </button>

          <button
            type="submit"
            disabled={!input.trim() || isProcessing}
            className={`p-2 rounded-lg transition-colors ${
              theme === 'dark'
                ? input.trim() && !isProcessing
                  ? 'bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30'
                  : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                : input.trim() && !isProcessing
                ? 'bg-cyan-100 text-cyan-600 hover:bg-cyan-200'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
            aria-label="Send command"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.form>
  )
}

export default CommandInput

