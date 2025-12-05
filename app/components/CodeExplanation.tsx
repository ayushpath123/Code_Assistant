'use client'

import { useState } from 'react'
import { Language } from '../types'
import { useTheme } from '../contexts/ThemeContext'
import MarkdownRenderer from './MarkdownRenderer'

interface CodeExplanationProps {
  language: Language
  code: string
  selectedCode?: string
}

export default function CodeExplanation({ language, code, selectedCode }: CodeExplanationProps) {
  const { isDark, isBlackWhite } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const [explanation, setExplanation] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)

  const explainCode = async () => {
    setIsLoading(true)
    setExplanation('')
    setIsOpen(true)

    const codeToExplain = selectedCode || code

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Please explain this ${language.toUpperCase()} code in detail. Break down what each part does, explain the logic, and provide insights about best practices.`,
          language,
          code: codeToExplain,
        }),
      })

      const data = await response.json()
      setExplanation(data.message || 'Failed to generate explanation.')
    } catch (error) {
      setExplanation('Error generating explanation. Please try again.')
      console.error('Explanation error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="relative">
      <button
        onClick={explainCode}
        disabled={isLoading}
        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors disabled:opacity-50 ${
          isDark
            ? 'bg-gray-700 hover:bg-gray-600 text-white'
            : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
        } ${isBlackWhite ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
        title="Explain Code (AI)"
      >
        <span className="flex items-center gap-1.5">
          {isLoading ? (
            <div className="animate-spin rounded-full h-3 w-3 border-2 border-current border-t-transparent"></div>
          ) : (
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
          Explain
        </span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div
            className={`absolute top-full right-0 mt-1 w-[500px] max-h-[600px] overflow-y-auto rounded-lg shadow-lg z-20 ${
              isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            } ${isBlackWhite ? 'bg-white border-gray-300' : ''}`}
          >
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-lg font-semibold ${
                  isDark ? 'text-white' : 'text-gray-900'
                } ${isBlackWhite ? 'text-black' : ''}`}>
                  Code Explanation
                </h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className={`text-sm transition-colors ${
                    isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
                  } ${isBlackWhite ? 'text-gray-600 hover:text-gray-800' : ''}`}
                >
                  ✕
                </button>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className={`flex items-center gap-2 ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  } ${isBlackWhite ? 'text-gray-600' : ''}`}>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-current border-t-transparent"></div>
                    <span>Generating explanation...</span>
                  </div>
                </div>
              ) : explanation ? (
                <div className={`prose prose-sm max-w-none ${
                  isDark ? 'prose-invert' : ''
                }`}>
                  <MarkdownRenderer
                    content={explanation}
                    className={`text-sm leading-relaxed ${
                      isDark ? 'text-gray-200' : 'text-gray-800'
                    } ${isBlackWhite ? 'text-black' : ''}`}
                  />
                </div>
              ) : (
                <div className={`text-center py-8 text-sm ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                } ${isBlackWhite ? 'text-gray-600' : ''}`}>
                  Click "Explain" to generate an explanation
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

