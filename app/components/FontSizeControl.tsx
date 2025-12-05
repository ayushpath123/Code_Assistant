'use client'

import { useState, useEffect } from 'react'
import { useTheme } from '../contexts/ThemeContext'

interface FontSizeControlProps {
  onFontSizeChange: (size: number) => void
}

export default function FontSizeControl({ onFontSizeChange }: FontSizeControlProps) {
  const { isDark, isBlackWhite } = useTheme()
  const [fontSize, setFontSize] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('editor-font-size')
      return saved ? parseInt(saved) : 14
    }
    return 14
  })

  useEffect(() => {
    localStorage.setItem('editor-font-size', fontSize.toString())
    onFontSizeChange(fontSize)
  }, [fontSize, onFontSizeChange])

  const decrease = () => {
    if (fontSize > 10) {
      setFontSize(fontSize - 1)
    }
  }

  const increase = () => {
    if (fontSize < 24) {
      setFontSize(fontSize + 1)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={decrease}
        className={`px-2 py-1 text-xs rounded ${
          isDark ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
        } ${isBlackWhite ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
        title="Decrease font size"
      >
        A−
      </button>
      <span className={`text-xs w-8 text-center ${
        isDark ? 'text-gray-300' : 'text-gray-700'
      } ${isBlackWhite ? 'text-gray-800' : ''}`}>
        {fontSize}px
      </span>
      <button
        onClick={increase}
        className={`px-2 py-1 text-xs rounded ${
          isDark ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
        } ${isBlackWhite ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
        title="Increase font size"
      >
        A+
      </button>
    </div>
  )
}

