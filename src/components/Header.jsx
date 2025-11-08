import { Zap, Moon, Sun } from 'lucide-react'
import { motion } from 'framer-motion'

function Header({ theme, toggleTheme }) {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={`sticky top-0 z-50 backdrop-blur-md border-b ${
        theme === 'dark'
          ? 'bg-dark-surface/80 border-cyan-500/20'
          : 'bg-white/80 border-cyan-200/30'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div
            className={`p-2 rounded-lg ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-cyan-500 to-green-500'
                : 'bg-gradient-to-br from-cyan-400 to-green-400'
            }`}
          >
            <Zap className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1
              className={`text-lg font-bold ${
                theme === 'dark' ? 'text-cyan-400' : 'text-cyan-600'
              }`}
            >
              Command Center GPT
            </h1>
            <p className="text-xs text-gray-500">NMC²</p>
          </div>
        </div>

        <button
          onClick={toggleTheme}
          className={`p-2 rounded-lg transition-colors ${
            theme === 'dark'
              ? 'text-gray-400 hover:bg-gray-800'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>
    </motion.header>
  )
}

export default Header
