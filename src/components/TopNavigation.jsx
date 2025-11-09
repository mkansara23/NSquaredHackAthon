import { NavLink, useLocation } from 'react-router-dom'
import { Zap, Home, ClipboardList, MessageSquare, BarChart3, User as UserIcon, Moon, Sun, Volume2, VolumeX, Leaf } from 'lucide-react'
import { motion } from 'framer-motion'
import { useAppStore } from '../store/useAppStore'

const navItems = [
  { path: '/', icon: Home, label: 'Dashboard' },
  { path: '/workorders', icon: ClipboardList, label: 'Work Orders' },
  { path: '/technicians', icon: UserIcon, label: 'Technicians' },
  { path: '/sustainability', icon: Leaf, label: 'Sustainability' },
  { path: '/chat', icon: MessageSquare, label: 'AI Chat' },
  { path: '/reports', icon: BarChart3, label: 'Reports' },
]

function TopNavigation({ theme, toggleTheme }) {
  const location = useLocation()
  const { setRoute, voiceMode, toggleVoiceMode } = useAppStore()

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={`sticky top-0 z-50 border-b ${
        theme === 'dark' 
          ? 'bg-[#1a1a1a] border-[rgba(255,255,255,0.1)]' 
          : 'bg-white border-[rgba(0,0,0,0.1)]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo - Top Left */}
          <NavLink to="/" className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-[#18a0fb] to-[#0c7bb8]">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
                DataDash
              </h1>
              <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                Datacenter Co-Pilot
              </p>
            </div>
          </NavLink>

          {/* Nav Links - Center */}
          <nav className="flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setRoute(item.path)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all relative ${
                    isActive
                      ? theme === 'dark'
                        ? 'bg-[rgba(24,160,251,0.15)] text-[#18a0fb]'
                        : 'bg-[rgba(24,160,251,0.1)] text-[#18a0fb]'
                      : theme === 'dark'
                      ? 'text-gray-400 hover:bg-[rgba(255,255,255,0.05)] hover:text-white'
                      : 'text-gray-600 hover:bg-[rgba(0,0,0,0.05)] hover:text-[#1a1a1a]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.div
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#18a0fb] rounded-t"
                      layoutId="activeNavIndicator"
                      initial={false}
                    />
                  )}
                </NavLink>
              )
            })}
          </nav>

          {/* Right Side - Voice Toggle, Theme Toggle & Profile */}
          <div className="flex items-center space-x-3">
            {/* Voice Mode Toggle */}
            <button
              onClick={toggleVoiceMode}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-all ${
                voiceMode
                  ? theme === 'dark'
                    ? 'border-[#18a0fb] bg-[rgba(24,160,251,0.1)] text-[#18a0fb]'
                    : 'border-[#18a0fb] bg-[rgba(24,160,251,0.1)] text-[#18a0fb]'
                  : theme === 'dark'
                  ? 'border-[rgba(255,255,255,0.1)] text-gray-400 hover:bg-[rgba(255,255,255,0.05)]'
                  : 'border-[rgba(0,0,0,0.1)] text-gray-600 hover:bg-[rgba(0,0,0,0.05)]'
              }`}
              aria-label="Toggle voice mode"
            >
              {voiceMode ? (
                <>
                  <Volume2 className="h-4 w-4" />
                  <span className="text-xs font-medium">Voice ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4" />
                  <span className="text-xs font-medium">Voice OFF</span>
                </>
              )}
            </button>
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg border transition-all ${
                theme === 'dark'
                  ? 'border-[rgba(255,255,255,0.1)] text-gray-400 hover:bg-[rgba(255,255,255,0.05)]'
                  : 'border-[rgba(0,0,0,0.1)] text-gray-600 hover:bg-[rgba(0,0,0,0.05)]'
              }`}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              className={`p-2 rounded-lg border transition-all ${
                theme === 'dark'
                  ? 'border-[rgba(255,255,255,0.1)] text-gray-400 hover:bg-[rgba(255,255,255,0.05)]'
                  : 'border-[rgba(0,0,0,0.1)] text-gray-600 hover:bg-[rgba(0,0,0,0.05)]'
              }`}
              aria-label="Profile"
            >
              <UserIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </motion.header>
  )
}

export default TopNavigation

