'use client'

import { useState } from 'react'
import { Language } from '../types'
import { useTheme } from '../contexts/ThemeContext'

interface ExportShareProps {
  language: Language
  code: string
}

const LANGUAGE_EXTENSIONS: Record<Language, string> = {
  python: 'py',
  javascript: 'js',
  c: 'c',
  cpp: 'cpp',
}

export default function ExportShare({ language, code }: ExportShareProps) {
  const { isDark, isBlackWhite } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleExport = () => {
    const extension = LANGUAGE_EXTENSIONS[language]
    const blob = new Blob([code], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `code.${extension}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    setIsOpen(false)
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    setIsOpen(false)
  }

  const handleShare = () => {
    const encoded = encodeURIComponent(code)
    const url = `${window.location.origin}${window.location.pathname}?code=${encoded}&lang=${language}`
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    setIsOpen(false)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
          isDark
            ? 'bg-gray-700 hover:bg-gray-600 text-white'
            : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
        } ${isBlackWhite ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
        title="Export/Share"
      >
        <span className="flex items-center gap-1.5">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
          Export
        </span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div
            className={`absolute top-full right-0 mt-1 w-48 rounded-lg shadow-lg z-20 ${
              isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            } ${isBlackWhite ? 'bg-white border-gray-300' : ''}`}
          >
            <div className="p-2 space-y-1">
              <button
                onClick={handleExport}
                className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                  isDark
                    ? 'hover:bg-gray-700 text-gray-200'
                    : 'hover:bg-gray-100 text-gray-800'
                } ${isBlackWhite ? 'hover:bg-gray-100 text-black' : ''}`}
              >
                📥 Download File
              </button>
              <button
                onClick={handleCopy}
                className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                  isDark
                    ? 'hover:bg-gray-700 text-gray-200'
                    : 'hover:bg-gray-100 text-gray-800'
                } ${isBlackWhite ? 'hover:bg-gray-100 text-black' : ''}`}
              >
                {copied ? '✓ Copied!' : '📋 Copy Code'}
              </button>
              <button
                onClick={handleShare}
                className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                  isDark
                    ? 'hover:bg-gray-700 text-gray-200'
                    : 'hover:bg-gray-100 text-gray-800'
                } ${isBlackWhite ? 'hover:bg-gray-100 text-black' : ''}`}
              >
                🔗 Share URL
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

