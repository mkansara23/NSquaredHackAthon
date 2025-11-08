import { useState, useEffect } from 'react'
import Header from './components/Header'
import AICompanionOrb from './components/AICompanionOrb'
import CommandInput from './components/CommandInput'
import ResultCards from './components/ResultCards'
import ConversationHistory from './components/ConversationHistory'
import RackGrid from './components/RackGrid'
import { useTheme } from './hooks/useTheme'
import { useRackData } from './hooks/useRackData'
import { parseCommand } from './utils/commandParser'

function App() {
  const { theme, toggleTheme } = useTheme()
  const { racks: rackData } = useRackData()
  const [isListening, setIsListening] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [conversations, setConversations] = useState([])
  const [results, setResults] = useState([])
  const [highlightedRacks, setHighlightedRacks] = useState([])
  const [showRackGrid, setShowRackGrid] = useState(true)

  // Keep only last 3 results visible
  useEffect(() => {
    if (results.length > 3) {
      setResults(results.slice(-3))
    }
  }, [results])

  // Auto-remove highlight after 3 seconds
  useEffect(() => {
    if (highlightedRacks.length > 0) {
      const timer = setTimeout(() => {
        setHighlightedRacks([])
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [highlightedRacks])

  const handleCommand = async (command) => {
    if (!command.trim()) return

    // Add user message to conversation
    const userMsg = {
      id: Date.now(),
      type: 'user',
      text: command,
      timestamp: new Date(),
    }
    setConversations((prev) => [...prev.slice(-2), userMsg])

    setIsProcessing(true)

    // Simulate AI processing delay
    await new Promise((resolve) => setTimeout(resolve, 800))

    // Parse command with rack data
    const response = await parseCommand(command, rackData)

    // Add AI response to conversation
    const aiMsg = {
      id: Date.now() + 1,
      type: 'assistant',
      text: response.message,
      timestamp: new Date(),
    }
    setConversations((prev) => [...prev.slice(-2), aiMsg])

    // Add result card
    const resultCard = {
      id: Date.now(),
      action: response.action,
      data: response.data,
      timestamp: new Date(),
    }
    setResults((prev) => [...prev, resultCard])

    // Highlight racks if mentioned in response
    if (response.data && response.data.racks && response.data.racks.length > 0) {
      setHighlightedRacks(response.data.racks)
    }

    setIsProcessing(false)
  }

  const handleRackClick = (rack) => {
    // Query rack details via AI
    handleCommand(`Show details for ${rack.id || rack.rackId}`)
  }

  return (
    <div className={`min-h-screen relative overflow-hidden ${theme === 'dark' ? 'dark' : 'light'}`}>
      {/* Ambient background */}
      <div className="absolute inset-0 ambient-grid opacity-50 pointer-events-none" />

      {/* Gradient overlay */}
      <div
        className={`absolute inset-0 pointer-events-none ${
          theme === 'dark'
            ? 'bg-gradient-to-br from-cyan-900/10 via-transparent to-green-900/10'
            : 'bg-gradient-to-br from-cyan-50/50 via-transparent to-green-50/50'
        }`}
      />

      {/* Main content */}
      <div className="relative z-10 flex flex-col h-screen">
        <Header theme={theme} toggleTheme={toggleTheme} />

        <div className="flex-1 flex overflow-hidden">
          {/* Left Sidebar - AI Companion & Chat */}
          <div
            className={`w-96 flex-shrink-0 border-r backdrop-blur-md p-4 overflow-y-auto ${
              theme === 'dark' ? 'border-cyan-500/20' : 'border-cyan-200/30'
            }`}
          >
            <div className="flex flex-col space-y-4">
              {/* AI Companion Orb */}
              <div className="flex justify-center">
                <AICompanionOrb
                  isListening={isListening}
                  isProcessing={isProcessing}
                  onStartListening={() => setIsListening(true)}
                  onStopListening={() => setIsListening(false)}
                  onCommand={handleCommand}
                />
              </div>

              {/* Result Cards */}
              {results.length > 0 && (
                <div className="space-y-3">
                  <ResultCards results={results} theme={theme} />
                </div>
              )}

              {/* Command Input */}
              <CommandInput
                onCommand={handleCommand}
                isListening={isListening}
                setIsListening={setIsListening}
                isProcessing={isProcessing}
                theme={theme}
              />

              {/* Conversation History */}
              {conversations.length > 0 && (
                <div className="flex-1 min-h-0">
                  <ConversationHistory conversations={conversations} theme={theme} />
                </div>
              )}

              {/* Toggle Rack Grid */}
              <button
                onClick={() => setShowRackGrid(!showRackGrid)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  theme === 'dark'
                    ? showRackGrid
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    : showRackGrid
                    ? 'bg-cyan-100 text-cyan-600 border border-cyan-200'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {showRackGrid ? '📊 Hide Rack Grid' : '📊 Show Rack Grid'}
              </button>
            </div>
          </div>

          {/* Right Side - Rack Grid */}
          {showRackGrid && (
            <div className="flex-1 overflow-y-auto p-6">
              <RackGrid
                theme={theme}
                highlightedRacks={highlightedRacks}
                onRackClick={handleRackClick}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
