export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="mb-6">
          <div className="mx-auto w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
            <svg 
              className="w-8 h-8 text-orange-600" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            You're Offline
          </h1>
          <p className="text-gray-600 mb-6">
            No internet connection detected. Don't worry - you can still access your cached data!
          </p>
        </div>

        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h2 className="font-semibold text-green-900 mb-2">✅ Available Offline</h2>
            <ul className="text-green-800 text-sm space-y-1">
              <li>• View your pantry items</li>
              <li>• Browse cached recipes</li>
              <li>• Check shopping lists</li>
              <li>• Use basic app features</li>
            </ul>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h2 className="font-semibold text-yellow-900 mb-2">⚠️ Limited Functionality</h2>
            <ul className="text-yellow-800 text-sm space-y-1">
              <li>• No real-time updates</li>
              <li>• Can't add new items</li>
              <li>• No sync with server</li>
            </ul>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h2 className="font-semibold text-blue-900 mb-2">🔄 Getting Back Online</h2>
            <p className="text-blue-800 text-sm">
              Once you're back online, the app will automatically sync your changes and fetch the latest data.
            </p>
          </div>
        </div>

        <div className="mt-8">
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>

        <div className="mt-6 text-xs text-gray-500">
          Kitchen Helper • PWA Offline Mode
        </div>
      </div>
    </div>
  );
}