import { Zap, Moon, Sun } from 'lucide-react'
import { motion } from 'framer-motion'

function Header({ theme, toggleTheme }) {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={`sticky top-0 z-50 border-b ${
        theme === 'dark' 
          ? 'bg-[#2d2d2d] border-[rgba(255,255,255,0.1)]' 
          : 'bg-white border-[rgba(0,0,0,0.12)]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded bg-[#18a0fb]">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#0a0a0a]'}`}>
              NMC² OpsMind
            </h1>
            <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>AI-Powered Datacenter Co-Pilot</p>
          </div>
        </div>

        <button
          onClick={toggleTheme}
          className={`p-2 rounded border transition-all ${
            theme === 'dark'
              ? 'border-[rgba(255,255,255,0.1)] text-gray-400 hover:bg-[rgba(255,255,255,0.05)]'
              : 'border-[rgba(0,0,0,0.12)] text-gray-600 hover:bg-[rgba(0,0,0,0.06)]'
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
