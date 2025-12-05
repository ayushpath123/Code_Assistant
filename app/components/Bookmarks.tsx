'use client'

import { useState, useEffect } from 'react'
import { useTheme } from '../contexts/ThemeContext'

interface Bookmark {
  id: string
  line: number
  description: string
  timestamp: number
}

interface BookmarksProps {
  code: string
  onJumpToLine: (line: number) => void
}

export default function Bookmarks({ code, onJumpToLine }: BookmarksProps) {
  const { isDark, isBlackWhite } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [newBookmarkLine, setNewBookmarkLine] = useState('')
  const [newBookmarkDesc, setNewBookmarkDesc] = useState('')

  // Load bookmarks from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('code-bookmarks')
      if (saved) {
        setBookmarks(JSON.parse(saved))
      }
    } catch (error) {
      console.error('Failed to load bookmarks:', error)
    }
  }, [])

  // Save bookmarks to localStorage
  useEffect(() => {
    if (bookmarks.length > 0) {
      localStorage.setItem('code-bookmarks', JSON.stringify(bookmarks))
    }
  }, [bookmarks])

  const addBookmark = () => {
    const lineNum = parseInt(newBookmarkLine)
    if (isNaN(lineNum) || lineNum < 1) return

    const lines = code.split('\n')
    if (lineNum > lines.length) return

    // Check if bookmark already exists for this line
    if (bookmarks.some(b => b.line === lineNum)) {
      alert('Bookmark already exists for this line')
      return
    }

    const newBookmark: Bookmark = {
      id: Date.now().toString(),
      line: lineNum,
      description: newBookmarkDesc || `Line ${lineNum}`,
      timestamp: Date.now(),
    }

    const updated = [...bookmarks, newBookmark].sort((a, b) => a.line - b.line)
    setBookmarks(updated)
    setNewBookmarkLine('')
    setNewBookmarkDesc('')
  }

  const removeBookmark = (id: string) => {
    const updated = bookmarks.filter(b => b.id !== id)
    setBookmarks(updated)
    if (updated.length === 0) {
      localStorage.removeItem('code-bookmarks')
    }
  }

  const getLinePreview = (line: number) => {
    const lines = code.split('\n')
    const lineText = lines[line - 1] || ''
    return lineText.trim().substring(0, 50) + (lineText.length > 50 ? '...' : '')
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors relative ${
          isDark
            ? 'bg-gray-700 hover:bg-gray-600 text-white'
            : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
        } ${isBlackWhite ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
        title="Bookmarks"
      >
        <span className="flex items-center gap-1.5">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
          Bookmarks
          {bookmarks.length > 0 && (
            <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs ${
              isDark ? 'bg-blue-500 text-white' : 'bg-blue-500 text-white'
            }`}>
              {bookmarks.length}
            </span>
          )}
        </span>
      </button>

      {isOpen && (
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
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className={`text-lg font-semibold ${
                  isDark ? 'text-white' : 'text-gray-900'
                } ${isBlackWhite ? 'text-black' : ''}`}>
                  Bookmarks
                </h3>
              </div>

              {/* Add Bookmark Form */}
              <div className={`p-3 rounded-lg border ${
                isDark ? 'bg-gray-700/50 border-gray-600' : 'bg-gray-50 border-gray-200'
              } ${isBlackWhite ? 'bg-gray-50 border-gray-300' : ''}`}>
                <div className="space-y-2">
                  <input
                    type="number"
                    value={newBookmarkLine}
                    onChange={(e) => setNewBookmarkLine(e.target.value)}
                    placeholder="Line number"
                    min="1"
                    className={`w-full px-2 py-1.5 text-sm rounded border transition-colors ${
                      isDark
                        ? 'bg-gray-800 border-gray-600 text-white'
                        : 'bg-white border-gray-300 text-gray-900'
                    } ${isBlackWhite ? 'bg-white border-gray-400 text-black' : ''}`}
                  />
                  <input
                    type="text"
                    value={newBookmarkDesc}
                    onChange={(e) => setNewBookmarkDesc(e.target.value)}
                    placeholder="Description (optional)"
                    className={`w-full px-2 py-1.5 text-sm rounded border transition-colors ${
                      isDark
                        ? 'bg-gray-800 border-gray-600 text-white'
                        : 'bg-white border-gray-300 text-gray-900'
                    } ${isBlackWhite ? 'bg-white border-gray-400 text-black' : ''}`}
                  />
                  <button
                    onClick={addBookmark}
                    disabled={!newBookmarkLine}
                    className={`w-full px-3 py-1.5 text-sm rounded-md transition-colors disabled:opacity-50 ${
                      isDark
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-blue-500 hover:bg-blue-600 text-white'
                    } ${isBlackWhite ? 'bg-black hover:bg-gray-900 text-white' : ''}`}
                  >
                    Add Bookmark
                  </button>
                </div>
              </div>

              {/* Bookmarks List */}
              {bookmarks.length === 0 ? (
                <div className={`text-center py-4 text-sm ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                } ${isBlackWhite ? 'text-gray-600' : ''}`}>
                  No bookmarks yet. Add one above.
                </div>
              ) : (
                <div className="space-y-2">
                  {bookmarks.map((bookmark) => (
                    <div
                      key={bookmark.id}
                      className={`p-2 rounded-lg border transition-colors ${
                        isDark ? 'bg-gray-700/50 border-gray-600' : 'bg-gray-50 border-gray-200'
                      } ${isBlackWhite ? 'bg-gray-50 border-gray-300' : ''}`}
                    >
                      <div className="flex items-start justify-between">
                        <button
                          onClick={() => {
                            onJumpToLine(bookmark.line)
                            setIsOpen(false)
                          }}
                          className="flex-1 text-left"
                        >
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-mono font-semibold ${
                              isDark ? 'text-blue-400' : 'text-blue-600'
                            } ${isBlackWhite ? 'text-black' : ''}`}>
                              L{bookmark.line}
                            </span>
                            <span className={`text-sm font-medium ${
                              isDark ? 'text-white' : 'text-gray-900'
                            } ${isBlackWhite ? 'text-black' : ''}`}>
                              {bookmark.description}
                            </span>
                          </div>
                          <div className={`text-xs mt-1 font-mono ${
                            isDark ? 'text-gray-400' : 'text-gray-500'
                          } ${isBlackWhite ? 'text-gray-600' : ''}`}>
                            {getLinePreview(bookmark.line)}
                          </div>
                        </button>
                        <button
                          onClick={() => removeBookmark(bookmark.id)}
                          className={`ml-2 px-2 py-1 text-xs rounded transition-colors ${
                            isDark
                              ? 'hover:bg-gray-600 text-gray-400'
                              : 'hover:bg-gray-200 text-gray-600'
                          } ${isBlackWhite ? 'hover:bg-gray-200 text-gray-600' : ''}`}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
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

