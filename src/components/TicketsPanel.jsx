import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Ticket, AlertCircle, CheckCircle, Clock, X, Plus } from 'lucide-react'

function TicketsPanel({ theme }) {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newTicket, setNewTicket] = useState({ target: '', issue: '', priority: 'medium' })
  const [activeTab, setActiveTab] = useState('open') // 'open' or 'completed'

  useEffect(() => {
    fetchTickets()
    const interval = setInterval(fetchTickets, 3000)
    return () => clearInterval(interval)
  }, [])

  const fetchTickets = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/tickets')
      const data = await response.json()
      setTickets(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
      setLoading(false)
    } catch (error) {
      console.error('Error fetching tickets:', error)
    }
  }

  const handleCreateTicket = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('http://localhost:3001/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTicket)
      })
      const ticket = await response.json()
      setTickets([ticket, ...tickets])
      setNewTicket({ target: '', issue: '', priority: 'medium' })
      setShowCreateForm(false)
    } catch (error) {
      console.error('Error creating ticket:', error)
    }
  }

  const handleUpdateStatus = async (id, status) => {
    try {
      const response = await fetch(`http://localhost:3001/api/tickets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })
      const updated = await response.json()
      setTickets(tickets.map(t => t.id === id ? updated : t))
    } catch (error) {
      console.error('Error updating ticket:', error)
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#f24822'
      case 'medium': return '#ffc400'
      case 'low': return '#18a0fb'
      default: return '#6b7280'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'open': return <Clock className="h-4 w-4" />
      case 'in-progress': return <AlertCircle className="h-4 w-4" />
      case 'completed': return <CheckCircle className="h-4 w-4" />
      default: return <Ticket className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
          Work Orders & Tickets
        </h2>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className={`p-2 rounded border transition-all ${
            theme === 'dark'
              ? 'border-[rgba(255,255,255,0.1)] text-[#18a0fb] hover:bg-[rgba(255,255,255,0.05)]'
              : 'border-[rgba(0,0,0,0.1)] text-[#18a0fb] hover:bg-[rgba(0,0,0,0.05)]'
          }`}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <AnimatePresence>
        {showCreateForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`p-4 rounded-lg border ${
              theme === 'dark' ? 'border-[rgba(255,255,255,0.1)] bg-[#2d2d2d]' : 'border-[rgba(0,0,0,0.1)] bg-white'
            }`}
          >
            <form onSubmit={handleCreateTicket} className="space-y-3">
              <div>
                <input
                  type="text"
                  placeholder="Target (e.g., Rack 5)"
                  value={newTicket.target}
                  onChange={(e) => setNewTicket({ ...newTicket, target: e.target.value })}
                  required
                  className={`w-full px-3 py-2 rounded text-sm outline-none border ${
                    theme === 'dark'
                      ? 'bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.1)] text-gray-300'
                      : 'bg-[rgba(0,0,0,0.02)] border-[rgba(0,0,0,0.1)] text-gray-700'
                  }`}
                />
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Issue description"
                  value={newTicket.issue}
                  onChange={(e) => setNewTicket({ ...newTicket, issue: e.target.value })}
                  required
                  className={`w-full px-3 py-2 rounded text-sm outline-none border ${
                    theme === 'dark'
                      ? 'bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.1)] text-gray-300'
                      : 'bg-[rgba(0,0,0,0.02)] border-[rgba(0,0,0,0.1)] text-gray-700'
                  }`}
                />
              </div>
              <div className="flex items-center space-x-4">
                <select
                  value={newTicket.priority}
                  onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value })}
                  className={`px-3 py-2 rounded text-sm outline-none border ${
                    theme === 'dark'
                      ? 'bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.1)] text-gray-300'
                      : 'bg-[rgba(0,0,0,0.02)] border-[rgba(0,0,0,0.1)] text-gray-700'
                  }`}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 rounded text-sm font-medium bg-[#18a0fb] text-white hover:bg-[#1592e6] transition-colors"
                >
                  Create Ticket
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className={`p-2 rounded border ${
                    theme === 'dark'
                      ? 'border-[rgba(255,255,255,0.1)] text-gray-400 hover:bg-[rgba(255,255,255,0.05)]'
                      : 'border-[rgba(0,0,0,0.1)] text-gray-500 hover:bg-[rgba(0,0,0,0.05)]'
                  }`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tabs for Open and Completed */}
      <div className="flex items-center space-x-2 border-b" style={{
        borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
      }}>
        <button
          onClick={() => setActiveTab('open')}
          className={`px-4 py-2 text-sm font-medium transition-all relative ${
            activeTab === 'open'
              ? theme === 'dark'
                ? 'text-[#18a0fb]'
                : 'text-[#18a0fb]'
              : theme === 'dark'
              ? 'text-gray-400 hover:text-white'
              : 'text-gray-500 hover:text-[#1a1a1a]'
          }`}
        >
          Open ({tickets.filter(t => t.status !== 'completed').length})
          {activeTab === 'open' && (
            <motion.div
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#18a0fb]"
              layoutId="activeTab"
              initial={false}
            />
          )}
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`px-4 py-2 text-sm font-medium transition-all relative ${
            activeTab === 'completed'
              ? theme === 'dark'
                ? 'text-[#0cce6b]'
                : 'text-[#0cce6b]'
              : theme === 'dark'
              ? 'text-gray-400 hover:text-white'
              : 'text-gray-500 hover:text-[#1a1a1a]'
          }`}
        >
          Completed ({tickets.filter(t => t.status === 'completed').length})
          {activeTab === 'completed' && (
            <motion.div
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0cce6b]"
              layoutId="activeTab"
              initial={false}
            />
          )}
        </button>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {loading ? (
          <div className={`text-center py-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            Loading tickets...
          </div>
        ) : (() => {
          const filteredTickets = activeTab === 'open' 
            ? tickets.filter(t => t.status !== 'completed')
            : tickets.filter(t => t.status === 'completed')
          
          return filteredTickets.length === 0 ? (
            <div className={`text-center py-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              {activeTab === 'open' ? 'No open tickets' : 'No completed tasks'}
            </div>
          ) : (
            filteredTickets.map((ticket) => (
            <motion.div
              key={ticket.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-lg border card ${
                theme === 'dark' ? 'border-[rgba(255,255,255,0.1)]' : 'border-[rgba(0,0,0,0.1)]'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    {getStatusIcon(ticket.status)}
                    <span className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-[#1a1a1a]'}`}>
                      #{ticket.id}
                    </span>
                    <span
                      className="px-2 py-0.5 rounded text-xs font-medium"
                      style={{
                        backgroundColor: `${getPriorityColor(ticket.priority)}20`,
                        color: getPriorityColor(ticket.priority)
                      }}
                    >
                      {ticket.priority}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-xs ${
                        ticket.status === 'open' ? 'bg-[rgba(24,160,251,0.2)] text-[#18a0fb]' :
                        ticket.status === 'in-progress' ? 'bg-[rgba(255,196,0,0.2)] text-[#ffc400]' :
                        'bg-[rgba(12,206,107,0.2)] text-[#0cce6b]'
                      }`}
                    >
                      {ticket.status}
                    </span>
                  </div>
                  <p className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    <span className="font-medium">{ticket.target}</span>: {ticket.issue}
                  </p>
                  {ticket.description && (
                    <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      {ticket.description}
                    </p>
                  )}
                  <p className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                    {new Date(ticket.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  {ticket.status === 'open' && (
                    <button
                      onClick={() => handleUpdateStatus(ticket.id, 'in-progress')}
                      className={`px-3 py-1 rounded text-xs border transition-all ${
                        theme === 'dark'
                          ? 'border-[rgba(255,255,255,0.1)] text-[#ffc400] hover:bg-[rgba(255,255,255,0.05)]'
                          : 'border-[rgba(0,0,0,0.1)] text-[#ffc400] hover:bg-[rgba(0,0,0,0.05)]'
                      }`}
                    >
                      Start
                    </button>
                  )}
                  {ticket.status === 'in-progress' && (
                    <button
                      onClick={() => handleUpdateStatus(ticket.id, 'completed')}
                      className={`px-3 py-1 rounded text-xs border transition-all ${
                        theme === 'dark'
                          ? 'border-[rgba(255,255,255,0.1)] text-[#0cce6b] hover:bg-[rgba(255,255,255,0.05)]'
                          : 'border-[rgba(0,0,0,0.1)] text-[#0cce6b] hover:bg-[rgba(0,0,0,0.05)]'
                      }`}
                    >
                      Complete
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
            ))
          )
        })()}
      </div>
    </div>
  )
}

export default TicketsPanel

