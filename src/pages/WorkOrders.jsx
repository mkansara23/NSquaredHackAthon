import { useState } from 'react'
import { motion } from 'framer-motion'
import { ClipboardList, Plus, Filter, Search, CheckCircle2, Clock, AlertCircle } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { useRackData } from '../hooks/useRackData'

function WorkOrders({ theme }) {
  const { workOrders, addWorkOrder, updateWorkOrder } = useAppStore()
  const { racks } = useRackData()
  const [showCreate, setShowCreate] = useState(false)
  const [filter, setFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [newOrder, setNewOrder] = useState({
    title: '',
    description: '',
    priority: 'medium',
    rackId: '',
    assignee: '',
  })

  const filteredOrders = workOrders.filter((order) => {
    const matchesFilter = filter === 'all' || order.status === filter
    const matchesSearch = searchQuery === '' || 
      order.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.description?.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const handleCreate = () => {
    if (newOrder.title.trim()) {
      addWorkOrder(newOrder)
      setNewOrder({ title: '', description: '', priority: 'medium', rackId: '', assignee: '' })
      setShowCreate(false)
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'closed':
        return <CheckCircle2 className="h-4 w-4 text-green-400" />
      case 'in-progress':
        return <Clock className="h-4 w-4 text-blue-400" />
      default:
        return <AlertCircle className="h-4 w-4 text-yellow-400" />
    }
  }

  return (
    <div className="flex-1 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className={`text-2xl font-bold mb-1 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
              Work Orders
            </h1>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Manage maintenance tasks and issues
            </p>
          </div>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-cyan-500 text-white hover:bg-cyan-600 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New Order</span>
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-400" />
            {['all', 'open', 'in-progress', 'closed'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                  filter === f
                    ? theme === 'dark'
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      : 'bg-cyan-100 text-cyan-600 border border-cyan-200'
                    : theme === 'dark'
                    ? 'text-gray-400 hover:bg-gray-800'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search work orders..."
                className={`w-full pl-10 pr-4 py-2 rounded-lg text-sm ${
                  theme === 'dark'
                    ? 'bg-gray-800 text-gray-200 placeholder-gray-500'
                    : 'bg-gray-100 text-gray-800 placeholder-gray-400'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Create Form */}
        {showCreate && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-6 p-4 rounded-lg border ${
              theme === 'dark'
                ? 'bg-gray-800/50 border-gray-700'
                : 'bg-white border-gray-200'
            }`}
          >
            <h3 className="font-semibold mb-4">Create Work Order</h3>
            <div className="space-y-3">
              <input
                type="text"
                value={newOrder.title}
                onChange={(e) => setNewOrder({ ...newOrder, title: e.target.value })}
                placeholder="Title"
                className={`w-full px-3 py-2 rounded-lg text-sm ${
                  theme === 'dark'
                    ? 'bg-gray-900 text-gray-200'
                    : 'bg-gray-50 text-gray-800'
                }`}
              />
              <textarea
                value={newOrder.description}
                onChange={(e) => setNewOrder({ ...newOrder, description: e.target.value })}
                placeholder="Description"
                rows={3}
                className={`w-full px-3 py-2 rounded-lg text-sm ${
                  theme === 'dark'
                    ? 'bg-gray-900 text-gray-200'
                    : 'bg-gray-50 text-gray-800'
                }`}
              />
              <div className="flex items-center space-x-3">
                <select
                  value={newOrder.priority}
                  onChange={(e) => setNewOrder({ ...newOrder, priority: e.target.value })}
                  className={`px-3 py-2 rounded-lg text-sm ${
                    theme === 'dark'
                      ? 'bg-gray-900 text-gray-200'
                      : 'bg-gray-50 text-gray-800'
                  }`}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <select
                  value={newOrder.rackId}
                  onChange={(e) => setNewOrder({ ...newOrder, rackId: e.target.value })}
                  className={`flex-1 px-3 py-2 rounded-lg text-sm ${
                    theme === 'dark'
                      ? 'bg-gray-900 text-gray-200'
                      : 'bg-gray-50 text-gray-800'
                  }`}
                >
                  <option value="">Select Rack</option>
                  {racks.map((rack) => (
                    <option key={rack.id || rack.rackId} value={rack.id || rack.rackId}>
                      {rack.id || rack.rackId}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreate}
                  className="px-4 py-2 rounded-lg text-sm bg-cyan-500 text-white hover:bg-cyan-600"
                >
                  Create
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Orders List */}
        <div className="space-y-3">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12">
              <ClipboardList className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                No work orders found
              </p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-lg border ${
                  theme === 'dark'
                    ? 'bg-gray-800/50 border-gray-700 hover:border-cyan-500/30'
                    : 'bg-white border-gray-200 hover:border-cyan-200'
                } transition-colors`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      {getStatusIcon(order.status)}
                      <h3 className={`font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                        {order.title}
                      </h3>
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          order.priority === 'high'
                            ? 'bg-red-500/20 text-red-400'
                            : order.priority === 'medium'
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-green-500/20 text-green-400'
                        }`}
                      >
                        {order.priority}
                      </span>
                    </div>
                    {order.description && (
                      <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {order.description}
                      </p>
                    )}
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      {order.rackId && <span>Rack: {order.rackId}</span>}
                      {order.assignee && <span>Assigned to: {order.assignee}</span>}
                      <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {order.status === 'open' && (
                      <button
                        onClick={() => updateWorkOrder(order.id, { status: 'in-progress' })}
                        className="px-3 py-1 rounded text-xs bg-blue-500/20 text-blue-400 hover:bg-blue-500/30"
                      >
                        Start
                      </button>
                    )}
                    {order.status === 'in-progress' && (
                      <button
                        onClick={() => updateWorkOrder(order.id, { status: 'closed' })}
                        className="px-3 py-1 rounded text-xs bg-green-500/20 text-green-400 hover:bg-green-500/30"
                      >
                        Complete
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default WorkOrders

