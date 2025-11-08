import { motion, AnimatePresence } from 'framer-motion'
import { User, Bot } from 'lucide-react'

function ConversationHistory({ conversations, theme }) {
  // Keep only last 3 conversations visible
  const visibleConversations = conversations.slice(-3)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`max-w-2xl mx-auto space-y-2 ${
        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
      }`}
    >
      <AnimatePresence>
        {visibleConversations.map((conv) => (
          <motion.div
            key={conv.id}
            initial={{ opacity: 0, x: conv.type === 'user' ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className={`flex items-start space-x-3 ${
              conv.type === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {conv.type === 'assistant' && (
              <div
                className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                  theme === 'dark' ? 'bg-cyan-500/20' : 'bg-cyan-100'
                }`}
              >
                <Bot className="h-3 w-3 text-cyan-400" />
              </div>
            )}

            <div
              className={`max-w-[80%] rounded-lg px-3 py-2 text-xs ${
                conv.type === 'user'
                  ? theme === 'dark'
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'bg-cyan-100 text-cyan-700'
                  : theme === 'dark'
                  ? 'bg-gray-800/50 text-gray-300'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {conv.text}
            </div>

            {conv.type === 'user' && (
              <div
                className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                }`}
              >
                <User className="h-3 w-3 text-gray-400" />
              </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  )
}

export default ConversationHistory

