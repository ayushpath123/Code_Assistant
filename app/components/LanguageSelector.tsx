'use client'

import { Language } from '../types'
import { useTheme } from '../contexts/ThemeContext'

interface LanguageSelectorProps {
  selectedLanguage: Language
  onLanguageChange: (language: Language) => void
}

const languageIcons: Record<Language, string> = {
  c: 'C',
  cpp: 'C++',
  python: '🐍',
  javascript: 'JS',
}

/**
 * LanguageSelector Component
 * 
 * Provides a dropdown to select the programming language.
 * Updates the editor language mode when changed.
 */
export default function LanguageSelector({
  selectedLanguage,
  onLanguageChange,
}: LanguageSelectorProps) {
  const { isDark, isBlackWhite } = useTheme()
  
  const languages: { value: Language; label: string }[] = [
    { value: 'c', label: 'C' },
    { value: 'cpp', label: 'C++' },
    { value: 'python', label: 'Python' },
    { value: 'javascript', label: 'JavaScript' },
  ]

  return (
    <div className="flex items-center gap-3">
      <label
        htmlFor="language-select"
        className={`text-sm font-semibold transition-colors ${
          isDark ? 'text-gray-300' : 'text-gray-700'
        } ${isBlackWhite ? 'text-black' : ''}`}
      >
        Language:
      </label>
      <div className="relative">
        <select
          id="language-select"
          value={selectedLanguage}
          onChange={(e) => onLanguageChange(e.target.value as Language)}
          className={`px-4 py-2.5 pr-8 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer ${
            isDark
              ? 'bg-gray-800 border border-gray-700 text-white hover:bg-gray-750'
              : 'bg-white border border-gray-300 text-gray-900 hover:bg-gray-50'
          } ${isBlackWhite ? 'bg-white border-gray-400 text-black hover:bg-gray-100' : ''}`}
        >
          {languages.map((lang) => (
            <option key={lang.value} value={lang.value}>
              {languageIcons[lang.value]} {lang.label}
            </option>
          ))}
        </select>
        <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
          <svg
            className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-600'} ${isBlackWhite ? 'text-black' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}

