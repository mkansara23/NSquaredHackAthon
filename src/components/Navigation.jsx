import { NavLink, useLocation } from 'react-router-dom'
import { Home, Server, ClipboardList, BarChart3, Settings, Map, Brain } from 'lucide-react'
import { motion } from 'framer-motion'
import { useAppStore } from '../store/useAppStore'

const navItems = [
  { path: '/', icon: Home, label: 'Dashboard' },
  { path: '/opsmind', icon: Brain, label: 'OpsMind' },
  { path: '/racks', icon: Server, label: 'Racks' },
  { path: '/workorders', icon: ClipboardList, label: 'Work Orders' },
  { path: '/analytics', icon: BarChart3, label: 'Analytics' },
  { path: '/global', icon: Map, label: 'Global View' },
  { path: '/settings', icon: Settings, label: 'Settings' },
]

function Navigation({ theme }) {
  const location = useLocation()
  const { setRoute } = useAppStore()

  return (
    <nav className={`h-full w-64 flex flex-col border-r ${
      theme === 'dark'
        ? 'bg-[#2d2d2d] border-[rgba(255,255,255,0.1)]'
        : 'bg-white border-[rgba(0,0,0,0.12)]'
    }`}>
      <div className={`p-6 border-b ${theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.12)]'}`}>
        <h1 className={`text-xl font-semibold mb-1 ${theme === 'dark' ? 'text-white' : 'text-[#0a0a0a]'}`}>
          NMC² OpsMind
        </h1>
        <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>AI Co-Pilot</p>
      </div>

      <div className="flex-1 px-3 py-4 space-y-2">
        {navItems.map((item, index) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path

          return (
            <motion.div
              key={item.path}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <NavLink
                to={item.path}
                onClick={() => setRoute(item.path)}
                className={`flex items-center space-x-3 px-4 py-2 rounded text-sm font-medium transition-all relative group ${
                  isActive
                    ? theme === 'dark'
                      ? 'bg-[rgba(24,160,251,0.15)] text-[#18a0fb]'
                      : 'bg-[rgba(24,160,251,0.12)] text-[#18a0fb]'
                    : theme === 'dark'
                    ? 'text-gray-400 hover:bg-[rgba(255,255,255,0.05)] hover:text-white'
                    : 'text-gray-700 hover:bg-[rgba(0,0,0,0.06)] hover:text-[#0a0a0a]'
                }`}
              >
                {isActive && (
                  <motion.div
                    className="absolute left-0 top-0 bottom-0 w-1 bg-[#18a0fb] rounded-l"
                    layoutId="activeIndicator"
                    initial={false}
                  />
                )}
                <Icon className={`h-5 w-5 ${isActive ? 'text-[#18a0fb]' : theme === 'dark' ? 'text-gray-500 group-hover:text-white' : 'text-gray-600 group-hover:text-[#0a0a0a]'} transition-colors`} />
                <span>{item.label}</span>
              </NavLink>
            </motion.div>
          )
        })}
      </div>
    </nav>
  )
}

export default Navigation

