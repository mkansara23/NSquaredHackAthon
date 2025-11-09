import { NavLink, useLocation } from 'react-router-dom'
import { Home, Server, ClipboardList, BarChart3, Settings, Map } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'

const navItems = [
  { path: '/', icon: Home, label: 'Dashboard' },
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
    <nav
      className={`h-full w-64 flex flex-col border-r ${
        theme === 'dark'
          ? 'bg-gray-900/50 border-gray-800'
          : 'bg-white/80 border-gray-200'
      } backdrop-blur-md`}
    >
      <div className="p-6">
        <h1
          className={`text-xl font-bold mb-1 ${
            theme === 'dark' ? 'text-cyan-400' : 'text-cyan-600'
          }`}
          style={{ fontFamily: 'Inter, sans-serif' }}
        >
          Command Center
        </h1>
        <p className="text-xs text-gray-500">NMC²</p>
      </div>

      <div className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setRoute(item.path)}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? theme === 'dark'
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                    : 'bg-cyan-100 text-cyan-600 border border-cyan-200'
                  : theme === 'dark'
                  ? 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
              }`}
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}

export default Navigation

