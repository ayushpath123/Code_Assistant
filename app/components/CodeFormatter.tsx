'use client'

import { Language } from '../types'

interface CodeFormatterProps {
  language: Language
  code: string
  onFormatted: (formattedCode: string) => void
}

/**
 * Code Formatter Component
 * Formats code based on language
 */
export function formatCode(language: Language, code: string): string {
  // Basic formatting for different languages
  switch (language) {
    case 'python':
      return formatPython(code)
    case 'javascript':
      return formatJavaScript(code)
    case 'c':
    case 'cpp':
      return formatCpp(code)
    default:
      return code
  }
}

function formatPython(code: string): string {
  let formatted = code
  // Remove extra blank lines (more than 2 consecutive)
  formatted = formatted.replace(/\n{3,}/g, '\n\n')
  // Ensure proper spacing around operators
  formatted = formatted.replace(/([=+\-*/%<>!])\s*([=+\-*/%<>!])/g, '$1 $2')
  formatted = formatted.replace(/([=+\-*/%<>!])\s*([^=+\-*/%<>!\s])/g, '$1 $2')
  formatted = formatted.replace(/([^=+\-*/%<>!\s])\s*([=+\-*/%<>!])/g, '$1 $2')
  // Ensure space after commas
  formatted = formatted.replace(/,([^\s])/g, ', $1')
  // Ensure space after colons in dict/list comprehensions
  formatted = formatted.replace(/:([^\s:])/g, ': $1')
  return formatted.trim() + '\n'
}

function formatJavaScript(code: string): string {
  let formatted = code
  // Remove extra blank lines
  formatted = formatted.replace(/\n{3,}/g, '\n\n')
  // Ensure proper spacing around operators
  formatted = formatted.replace(/([=+\-*/%<>!])\s*([=+\-*/%<>!])/g, '$1 $2')
  formatted = formatted.replace(/([=+\-*/%<>!])\s*([^=+\-*/%<>!\s])/g, '$1 $2')
  formatted = formatted.replace(/([^=+\-*/%<>!\s])\s*([=+\-*/%<>!])/g, '$1 $2')
  // Ensure space after commas
  formatted = formatted.replace(/,([^\s])/g, ', $1')
  // Ensure space after semicolons
  formatted = formatted.replace(/;([^\s;])/g, '; $1')
  return formatted.trim() + '\n'
}

function formatCpp(code: string): string {
  let formatted = code
  // Remove extra blank lines
  formatted = formatted.replace(/\n{3,}/g, '\n\n')
  // Ensure proper spacing around operators
  formatted = formatted.replace(/([=+\-*/%<>!])\s*([=+\-*/%<>!])/g, '$1 $2')
  formatted = formatted.replace(/([=+\-*/%<>!])\s*([^=+\-*/%<>!\s])/g, '$1 $2')
  formatted = formatted.replace(/([^=+\-*/%<>!\s])\s*([=+\-*/%<>!])/g, '$1 $2')
  // Ensure space after commas
  formatted = formatted.replace(/,([^\s])/g, ', $1')
  // Ensure space after semicolons
  formatted = formatted.replace(/;([^\s;])/g, '; $1')
  return formatted.trim() + '\n'
}

export default function CodeFormatter({ language, code, onFormatted }: CodeFormatterProps) {
  const handleFormat = () => {
    const formatted = formatCode(language, code)
    onFormatted(formatted)
  }

  return (
    <button
      onClick={handleFormat}
      className="px-3 py-1.5 text-xs font-medium rounded-md bg-gray-700 hover:bg-gray-600 text-white transition-colors"
      title="Format Code"
    >
      <span className="flex items-center gap-1.5">
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Format
      </span>
    </button>
  )
}

