'use client'

import { useState } from 'react'
import { Language } from '../types'
import { useTheme } from '../contexts/ThemeContext'

interface CodeQualityCheckerProps {
  language: Language
  code: string
}

interface QualityIssue {
  type: 'error' | 'warning' | 'info'
  message: string
  line?: number
}

export default function CodeQualityChecker({ language, code }: CodeQualityCheckerProps) {
  const { isDark, isBlackWhite } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const [issues, setIssues] = useState<QualityIssue[]>([])

  const checkCode = () => {
    const newIssues: QualityIssue[] = []
    const lines = code.split('\n')

    // Basic checks
    lines.forEach((line, index) => {
      const lineNum = index + 1
      const trimmed = line.trim()

      // Check for long lines
      if (line.length > 100) {
        newIssues.push({
          type: 'warning',
          message: `Line ${lineNum} is too long (${line.length} chars)`,
          line: lineNum,
        })
      }

      // Check for trailing whitespace
      if (line !== line.trimEnd() && trimmed) {
        newIssues.push({
          type: 'info',
          message: `Line ${lineNum} has trailing whitespace`,
          line: lineNum,
        })
      }

      // Language-specific checks
      if (language === 'python') {
        // Check for mixed tabs and spaces
        if (line.includes('\t') && line.includes(' ')) {
          newIssues.push({
            type: 'error',
            message: `Line ${lineNum} mixes tabs and spaces`,
            line: lineNum,
          })
        }

        // Check for missing docstrings in functions
        if (trimmed.startsWith('def ') && !lines[index + 1]?.trim().startsWith('"""')) {
          newIssues.push({
            type: 'info',
            message: `Function at line ${lineNum} might benefit from a docstring`,
            line: lineNum,
          })
        }
      }

      if (language === 'javascript') {
        // Check for == instead of ===
        if (trimmed.includes(' == ') && !trimmed.includes(' === ')) {
          newIssues.push({
            type: 'warning',
            message: `Line ${lineNum} uses == instead of ===`,
            line: lineNum,
          })
        }
      }
    })

    // Check for common issues
    if (code.includes('console.log') && language !== 'javascript') {
      newIssues.push({
        type: 'error',
        message: 'console.log found in non-JavaScript code',
      })
    }

    if (code.includes('print(') && language === 'javascript') {
      newIssues.push({
        type: 'error',
        message: 'print() found in JavaScript code (use console.log)',
      })
    }

    setIssues(newIssues)
    setIsOpen(true)
  }

  return (
    <div className="relative">
      <button
        onClick={checkCode}
        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors relative ${
          isDark
            ? 'bg-gray-700 hover:bg-gray-600 text-white'
            : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
        } ${isBlackWhite ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
        title="Check Code Quality"
      >
        <span className="flex items-center gap-1.5">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Quality
          {issues.length > 0 && (
            <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs ${
              issues.some(i => i.type === 'error')
                ? 'bg-red-500 text-white'
                : issues.some(i => i.type === 'warning')
                ? 'bg-yellow-500 text-white'
                : 'bg-blue-500 text-white'
            }`}>
              {issues.length}
            </span>
          )}
        </span>
      </button>

      {isOpen && issues.length > 0 && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div
            className={`absolute top-full right-0 mt-1 w-80 max-h-96 overflow-y-auto rounded-lg shadow-lg z-20 ${
              isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            } ${isBlackWhite ? 'bg-white border-gray-300' : ''}`}
          >
            <div className="p-3 border-b border-gray-700 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className={`text-sm font-semibold ${
                  isDark ? 'text-white' : 'text-gray-900'
                } ${isBlackWhite ? 'text-black' : ''}`}>
                  Code Quality Issues ({issues.length})
                </h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="p-2 space-y-1">
              {issues.map((issue, index) => (
                <div
                  key={index}
                  className={`p-2 rounded text-sm ${
                    issue.type === 'error'
                      ? 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200'
                      : issue.type === 'warning'
                      ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200'
                      : 'bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span>
                      {issue.type === 'error' ? '❌' : issue.type === 'warning' ? '⚠️' : 'ℹ️'}
                    </span>
                    <div>
                      <div>{issue.message}</div>
                      {issue.line && (
                        <div className="text-xs opacity-75 mt-0.5">Line {issue.line}</div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

