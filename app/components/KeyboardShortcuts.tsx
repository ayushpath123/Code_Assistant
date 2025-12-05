'use client'

import { useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'

interface KeyboardShortcutsProps {
  onClose: () => void
}

const SHORTCUTS = [
  { key: 'Ctrl+Space', description: 'Trigger AI autocomplete' },
  { key: 'Ctrl+S', description: 'Save code (auto-save)' },
  { key: 'Ctrl+F', description: 'Find in code' },
  { key: 'Ctrl+/', description: 'Toggle comment' },
  { key: 'Ctrl+Enter', description: 'Run code' },
  { key: 'Ctrl+K', description: 'Format code' },
  { key: 'Ctrl+Shift+P', description: 'Command palette' },
  { key: 'Tab', description: 'Indent line' },
  { key: 'Shift+Tab', description: 'Unindent line' },
  { key: 'Ctrl+D', description: 'Select next occurrence' },
]

export default function KeyboardShortcuts({ onClose }: KeyboardShortcutsProps) {
  const { isDark, isBlackWhite } = useTheme()

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50`}
      onClick={onClose}
    >
      <div
        className={`w-full max-w-md rounded-lg shadow-xl ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        } ${isBlackWhite ? 'bg-white border-gray-300' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`p-4 border-b ${
          isDark ? 'border-gray-700' : 'border-gray-200'
        } ${isBlackWhite ? 'border-gray-300' : ''}`}>
          <div className="flex items-center justify-between">
            <h2 className={`text-lg font-semibold ${
              isDark ? 'text-white' : 'text-gray-900'
            } ${isBlackWhite ? 'text-black' : ''}`}>
              Keyboard Shortcuts
            </h2>
            <button
              onClick={onClose}
              className={`text-gray-500 hover:text-gray-700 ${
                isDark ? 'hover:text-gray-300' : ''
              }`}
            >
              ✕
            </button>
          </div>
        </div>
        <div className="p-4 max-h-96 overflow-y-auto">
          <div className="space-y-2">
            {SHORTCUTS.map((shortcut, index) => (
              <div
                key={index}
                className={`flex items-center justify-between p-2 rounded ${
                  isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                } ${isBlackWhite ? 'hover:bg-gray-100' : ''}`}
              >
                <span className={`text-sm ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                } ${isBlackWhite ? 'text-gray-800' : ''}`}>
                  {shortcut.description}
                </span>
                <kbd className={`px-2 py-1 text-xs font-mono rounded ${
                  isDark ? 'bg-gray-700 text-gray-200' : 'bg-gray-100 text-gray-800'
                } ${isBlackWhite ? 'bg-gray-200 text-black' : ''}`}>
                  {shortcut.key}
                </kbd>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

