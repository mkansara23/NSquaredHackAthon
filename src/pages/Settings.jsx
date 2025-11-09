import { useAppStore } from '../store/useAppStore'

function Settings({ theme }) {
  const { toggleTheme, visualizationMode, setVisualizationMode } = useAppStore()

  return (
    <div className="flex-1 p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className={`text-2xl font-bold mb-6 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
          Settings
        </h1>

        <div className="space-y-6">
          {/* Theme Settings */}
          <div className={`p-6 rounded-lg border ${
            theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            <h2 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
              Appearance
            </h2>
            <div className="flex items-center justify-between">
              <div>
                <p className={`font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Theme
                </p>
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Switch between dark and light mode
                </p>
              </div>
              <button
                onClick={toggleTheme}
                className={`px-4 py-2 rounded-lg ${
                  theme === 'dark'
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                    : 'bg-cyan-100 text-cyan-600 border border-cyan-200'
                }`}
              >
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>
            </div>
          </div>

          {/* Visualization Settings */}
          <div className={`p-6 rounded-lg border ${
            theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            <h2 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
              Visualization
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    Default View Mode
                  </p>
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Choose default visualization for rack view
                  </p>
                </div>
                <select
                  value={visualizationMode}
                  onChange={(e) => setVisualizationMode(e.target.value)}
                  className={`px-4 py-2 rounded-lg ${
                    theme === 'dark'
                      ? 'bg-gray-900 text-gray-200 border border-gray-700'
                      : 'bg-gray-50 text-gray-800 border border-gray-200'
                  }`}
                >
                  <option value="grid">Grid</option>
                  <option value="heatmap">Heatmap</option>
                  <option value="3d">3D</option>
                </select>
              </div>
            </div>
          </div>

          {/* API Settings */}
          <div className={`p-6 rounded-lg border ${
            theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            <h2 className={`text-lg font-semibold mb-4 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
              API Configuration
            </h2>
            <div className="space-y-3">
              <div>
                <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  Gemini API Key
                </label>
                <input
                  type="password"
                  placeholder="Enter API key (optional)"
                  className={`w-full px-3 py-2 rounded-lg ${
                    theme === 'dark'
                      ? 'bg-gray-900 text-gray-200 border border-gray-700'
                      : 'bg-gray-50 text-gray-800 border border-gray-200'
                  }`}
                />
                <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                  Leave empty to use fallback mode. Set VITE_GEMINI_API_KEY in .env file.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings

