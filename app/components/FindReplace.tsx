'use client'

import { useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'

interface FindReplaceProps {
  onFind: (search: string, replace?: string) => void
  onClose: () => void
}

export default function FindReplace({ onFind, onClose }: FindReplaceProps) {
  const { isDark, isBlackWhite } = useTheme()
  const [search, setSearch] = useState('')
  const [replace, setReplace] = useState('')
  const [isReplaceMode, setIsReplaceMode] = useState(false)

  const handleFind = () => {
    if (search) {
      onFind(search, isReplaceMode ? replace : undefined)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleFind()
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  return (
    <div
      className={`p-3 rounded-lg border ${
        isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      } ${isBlackWhite ? 'bg-white border-gray-300' : ''}`}
    >
      <div className="flex items-center gap-2 mb-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Find..."
          className={`flex-1 px-2 py-1 text-sm rounded border ${
            isDark
              ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
              : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
          } ${isBlackWhite ? 'bg-white border-gray-400 text-black' : ''}`}
          autoFocus
        />
        <button
          onClick={() => setIsReplaceMode(!isReplaceMode)}
          className={`px-2 py-1 text-xs rounded ${
            isReplaceMode
              ? isDark
                ? 'bg-blue-600 text-white'
                : 'bg-blue-500 text-white'
              : isDark
                ? 'bg-gray-700 text-gray-300'
                : 'bg-gray-200 text-gray-700'
          }`}
        >
          Replace
        </button>
        <button
          onClick={onClose}
          className={`px-2 py-1 text-xs rounded ${
            isDark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          ✕
        </button>
      </div>
      {isReplaceMode && (
        <input
          type="text"
          value={replace}
          onChange={(e) => setReplace(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Replace with..."
          className={`w-full px-2 py-1 text-sm rounded border mb-2 ${
            isDark
              ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
              : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
          } ${isBlackWhite ? 'bg-white border-gray-400 text-black' : ''}`}
        />
      )}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>Ctrl+Enter to find, Esc to close</span>
        <button
          onClick={handleFind}
          className={`px-2 py-1 rounded ${
            isDark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Find
        </button>
      </div>
    </div>
  )
}

