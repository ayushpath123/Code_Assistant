'use client'

import { useTheme } from '../contexts/ThemeContext'

interface IOPanelProps {
  stdin: string
  onStdinChange: (stdin: string) => void
  output: string
  error?: string
  isRunning: boolean
}

/**
 * IOPanel Component
 * 
 * Input/Output panel for stdin and program output.
 * Displays both standard output and error messages.
 */
export default function IOPanel({
  stdin,
  onStdinChange,
  output,
  error,
  isRunning,
}: IOPanelProps) {
  const { isDark, isBlackWhite } = useTheme()

  const handleClear = () => {
    onStdinChange('')
  }

  return (
    <div className={`flex flex-col h-full transition-colors ${
      isDark ? 'bg-gray-900' : 'bg-gray-50'
    } ${isBlackWhite ? 'bg-white border border-gray-300' : ''}`}>
      {/* Header */}
      <div className={`px-4 py-3 border-b transition-colors ${
        isDark ? 'border-gray-800' : 'border-gray-200'
      } ${isBlackWhite ? 'border-gray-300' : ''}`}>
        <h3 className={`text-sm font-semibold transition-colors ${
          isDark ? 'text-white' : 'text-gray-900'
        } ${isBlackWhite ? 'text-black' : ''}`}>
          Input / Output
        </h3>
      </div>

      <div className="flex flex-col gap-4 p-4 h-full overflow-auto">
        {/* Input Section */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className={`text-xs font-semibold uppercase tracking-wide transition-colors ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            } ${isBlackWhite ? 'text-gray-700' : ''}`}>
              Input (stdin)
            </label>
            {stdin && (
              <button
                onClick={handleClear}
                className={`text-xs px-2 py-1 rounded transition-colors ${
                  isDark
                    ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                } ${isBlackWhite ? 'text-gray-600 hover:text-black hover:bg-gray-100' : ''}`}
              >
                Clear
              </button>
            )}
          </div>
          <textarea
            value={stdin}
            onChange={(e) => onStdinChange(e.target.value)}
            placeholder="Enter input here..."
            className={`w-full h-32 px-3 py-2 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-colors ${
              isDark
                ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500'
                : 'bg-white border border-gray-300 text-gray-900 placeholder-gray-400'
            } ${isBlackWhite ? 'bg-white border-gray-400 text-black placeholder-gray-500' : ''}`}
            disabled={isRunning}
          />
        </div>

        {/* Output Section */}
        <div className="flex flex-col gap-2 flex-1 min-h-[200px]">
          <label className={`text-xs font-semibold uppercase tracking-wide transition-colors ${
            isDark ? 'text-gray-400' : 'text-gray-600'
          } ${isBlackWhite ? 'text-gray-700' : ''}`}>
            Output
          </label>
          <div
            className={`flex-1 px-3 py-2 rounded-lg font-mono text-sm overflow-auto transition-colors ${
              isDark
                ? 'bg-gray-800 border border-gray-700 text-white'
                : 'bg-white border border-gray-300 text-gray-900'
            } ${isBlackWhite ? 'bg-white border-gray-400 text-black' : ''}`}
          >
            {isRunning ? (
              <div className={`flex items-center gap-2 transition-colors ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              } ${isBlackWhite ? 'text-gray-600' : ''}`}>
                <div className={`animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent`}></div>
                <span>Running...</span>
              </div>
            ) : error ? (
              <div className={`whitespace-pre-wrap ${
                isDark ? 'text-red-400' : 'text-red-600'
              } ${isBlackWhite ? 'text-red-700' : ''}`}>
                {error}
              </div>
            ) : output ? (
              <div className={`whitespace-pre-wrap ${
                isDark ? 'text-green-400' : 'text-green-700'
              } ${isBlackWhite ? 'text-black' : ''}`}>
                {output}
              </div>
            ) : (
              <div className={`transition-colors ${
                isDark ? 'text-gray-500' : 'text-gray-400'
              } ${isBlackWhite ? 'text-gray-500' : ''}`}>
                Output will appear here...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

