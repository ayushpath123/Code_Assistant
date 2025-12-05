'use client'

import { Language } from '../types'
import { useTheme } from '../contexts/ThemeContext'

interface StatusBarProps {
  language: Language
  isRunning: boolean
  hasError: boolean
  lineCount: number
  characterCount: number
  executionTime?: number | null
}

export default function StatusBar({
  language,
  isRunning,
  hasError,
  lineCount,
  characterCount,
  executionTime,
}: StatusBarProps) {
  const { isDark, isBlackWhite } = useTheme()
  
  const languageLabels: Record<Language, string> = {
    c: 'C',
    cpp: 'C++',
    python: 'Python',
    javascript: 'JavaScript',
  }

  return (
    <div className={`flex items-center justify-between px-4 py-2 text-xs border-t transition-colors ${
      isDark
        ? 'bg-gray-900 border-gray-800 text-gray-400'
        : 'bg-gray-50 border-gray-200 text-gray-600'
    } ${isBlackWhite ? 'bg-white border-gray-300 text-gray-600' : ''}`}>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="font-medium">Language:</span>
          <span className={`font-semibold transition-colors ${
            isDark ? 'text-blue-400' : 'text-blue-600'
          } ${isBlackWhite ? 'text-blue-700' : ''}`}>
            {languageLabels[language]}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-medium">Lines:</span>
          <span className={`transition-colors ${
            isDark ? 'text-gray-300' : 'text-gray-700'
          } ${isBlackWhite ? 'text-gray-800' : ''}`}>
            {lineCount}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-medium">Chars:</span>
          <span className={`transition-colors ${
            isDark ? 'text-gray-300' : 'text-gray-700'
          } ${isBlackWhite ? 'text-gray-800' : ''}`}>
            {characterCount}
          </span>
        </div>
        {executionTime !== null && executionTime !== undefined && (
          <div className="flex items-center gap-2">
            <span className="font-medium">Time:</span>
            <span className={`transition-colors ${
              isDark ? 'text-gray-300' : 'text-gray-700'
            } ${isBlackWhite ? 'text-gray-800' : ''}`}>
              {executionTime}ms
            </span>
          </div>
        )}
      </div>
      <div className="flex items-center gap-4">
        {isRunning && (
          <div className={`flex items-center gap-2 transition-colors ${
            isDark ? 'text-yellow-400' : 'text-yellow-600'
          } ${isBlackWhite ? 'text-yellow-700' : ''}`}>
            <div className="animate-spin rounded-full h-3 w-3 border-2 border-current border-t-transparent"></div>
            <span>Running...</span>
          </div>
        )}
        {hasError && !isRunning && (
          <div className={`flex items-center gap-2 transition-colors ${
            isDark ? 'text-red-400' : 'text-red-600'
          } ${isBlackWhite ? 'text-red-700' : ''}`}>
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            <span>Error</span>
          </div>
        )}
        {!isRunning && !hasError && (
          <div className={`flex items-center gap-2 transition-colors ${
            isDark ? 'text-green-400' : 'text-green-600'
          } ${isBlackWhite ? 'text-green-700' : ''}`}>
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <span>Ready</span>
          </div>
        )}
      </div>
    </div>
  )
}

