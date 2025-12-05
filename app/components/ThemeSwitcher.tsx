'use client'

import { useTheme } from '../contexts/ThemeContext'

export default function ThemeSwitcher() {
  const { theme, setTheme, isDark, isBlackWhite } = useTheme()

  return (
    <div className={`flex items-center gap-2 rounded-lg p-1 transition-colors ${
      isDark ? 'bg-gray-800' : 'bg-white border border-gray-300'
    } ${isBlackWhite ? 'bg-white border border-gray-300' : ''}`}>
      <button
        onClick={() => setTheme('dark')}
        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
          isDark
            ? 'bg-blue-600 text-white shadow-md'
            : isBlackWhite
            ? 'text-gray-600 hover:text-gray-800'
            : 'text-gray-400 hover:text-gray-200'
        }`}
        title="Dark Mode"
      >
        <span className="flex items-center gap-1.5">
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
            />
          </svg>
          Dark
        </span>
      </button>
      <button
        onClick={() => setTheme('black-white')}
        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
          isBlackWhite
            ? 'bg-black text-white shadow-md'
            : isDark
            ? 'text-gray-400 hover:text-gray-200'
            : 'text-gray-600 hover:text-gray-800'
        }`}
        title="Black & White Theme"
      >
        <span className="flex items-center gap-1.5">
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
            />
          </svg>
          B&W
        </span>
      </button>
    </div>
  )
}

