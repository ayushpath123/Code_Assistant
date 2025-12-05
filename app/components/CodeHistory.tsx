'use client'

import { useState, useEffect } from 'react'
import { useTheme } from '../contexts/ThemeContext'

interface CodeHistoryProps {
  code: string
  onRestore: (code: string) => void
}

interface HistoryEntry {
  code: string
  timestamp: number
}

export default function CodeHistory({ code, onRestore }: CodeHistoryProps) {
  const { isDark, isBlackWhite } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const [history, setHistory] = useState<HistoryEntry[]>([])

  useEffect(() => {
    // Load history from localStorage
    try {
      const saved = localStorage.getItem('code-history')
      if (saved) {
        setHistory(JSON.parse(saved))
      }
    } catch (error) {
      console.error('Failed to load history:', error)
    }
  }, [])

  const saveToHistory = () => {
    if (!code.trim()) return

    const newEntry: HistoryEntry = {
      code,
      timestamp: Date.now(),
    }

    const updated = [newEntry, ...history].slice(0, 10) // Keep last 10
    setHistory(updated)
    localStorage.setItem('code-history', JSON.stringify(updated))
  }

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="relative">
      <button
        onClick={() => {
          saveToHistory()
          setIsOpen(!isOpen)
        }}
        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
          isDark
            ? 'bg-gray-700 hover:bg-gray-600 text-white'
            : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
        } ${isBlackWhite ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
        title="Code History"
      >
        <span className="flex items-center gap-1.5">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          History
        </span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div
            className={`absolute top-full right-0 mt-1 w-64 max-h-96 overflow-y-auto rounded-lg shadow-lg z-20 ${
              isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            } ${isBlackWhite ? 'bg-white border-gray-300' : ''}`}
          >
            <div className="p-2">
              {history.length === 0 ? (
                <div className={`text-center py-4 text-sm ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  No history yet
                </div>
              ) : (
                <div className="space-y-1">
                  {history.map((entry, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        onRestore(entry.code)
                        setIsOpen(false)
                      }}
                      className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                        isDark
                          ? 'hover:bg-gray-700 text-gray-200'
                          : 'hover:bg-gray-100 text-gray-800'
                      } ${isBlackWhite ? 'hover:bg-gray-100 text-black' : ''}`}
                    >
                      <div className="font-medium">Version {history.length - index}</div>
                      <div className={`text-xs mt-0.5 ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      } ${isBlackWhite ? 'text-gray-600' : ''}`}>
                        {formatTime(entry.timestamp)}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

