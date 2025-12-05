'use client'

import { useState, useEffect } from 'react'
import { Language } from '../types'
import { useTheme } from '../contexts/ThemeContext'

interface CodeSnippetsProps {
  language: Language
  onInsert: (snippet: string) => void
}

const SNIPPETS: Record<Language, Array<{ name: string; code: string; description: string }>> = {
  python: [
    { name: 'For Loop', code: 'for i in range(n):\n    pass', description: 'Basic for loop' },
    { name: 'While Loop', code: 'while condition:\n    pass', description: 'Basic while loop' },
    { name: 'Function', code: 'def function_name():\n    """Docstring"""\n    pass', description: 'Function template' },
    { name: 'Class', code: 'class ClassName:\n    def __init__(self):\n        pass', description: 'Class template' },
    { name: 'If-Else', code: 'if condition:\n    pass\nelse:\n    pass', description: 'If-else statement' },
    { name: 'List Comprehension', code: '[x for x in range(n)]', description: 'List comprehension' },
  ],
  javascript: [
    { name: 'For Loop', code: 'for (let i = 0; i < n; i++) {\n    // code\n}', description: 'Basic for loop' },
    { name: 'For-Of Loop', code: 'for (const item of array) {\n    // code\n}', description: 'For-of loop' },
    { name: 'Function', code: 'function functionName() {\n    // code\n}', description: 'Function template' },
    { name: 'Arrow Function', code: 'const functionName = () => {\n    // code\n}', description: 'Arrow function' },
    { name: 'Class', code: 'class ClassName {\n    constructor() {\n        // code\n    }\n}', description: 'Class template' },
    { name: 'If-Else', code: 'if (condition) {\n    // code\n} else {\n    // code\n}', description: 'If-else statement' },
  ],
  c: [
    { name: 'For Loop', code: 'for (int i = 0; i < n; i++) {\n    // code\n}', description: 'Basic for loop' },
    { name: 'While Loop', code: 'while (condition) {\n    // code\n}', description: 'Basic while loop' },
    { name: 'Function', code: 'void functionName() {\n    // code\n}', description: 'Function template' },
    { name: 'If-Else', code: 'if (condition) {\n    // code\n} else {\n    // code\n}', description: 'If-else statement' },
    { name: 'Struct', code: 'struct StructName {\n    // members\n};', description: 'Struct template' },
  ],
  cpp: [
    { name: 'For Loop', code: 'for (int i = 0; i < n; i++) {\n    // code\n}', description: 'Basic for loop' },
    { name: 'While Loop', code: 'while (condition) {\n    // code\n}', description: 'Basic while loop' },
    { name: 'Function', code: 'void functionName() {\n    // code\n}', description: 'Function template' },
    { name: 'Class', code: 'class ClassName {\npublic:\n    ClassName() {}\n};', description: 'Class template' },
    { name: 'If-Else', code: 'if (condition) {\n    // code\n} else {\n    // code\n}', description: 'If-else statement' },
    { name: 'Vector', code: 'std::vector<int> vec;\nvec.push_back(1);', description: 'Vector usage' },
  ],
}

interface CustomSnippet {
  id: string
  name: string
  code: string
  description: string
  language: Language
}

export default function CodeSnippets({ language, onInsert }: CodeSnippetsProps) {
  const { isDark, isBlackWhite } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [customSnippets, setCustomSnippets] = useState<CustomSnippet[]>([])
  const [newSnippetName, setNewSnippetName] = useState('')
  const [newSnippetCode, setNewSnippetCode] = useState('')
  const [newSnippetDesc, setNewSnippetDesc] = useState('')
  const defaultSnippets = SNIPPETS[language] || []
  
  // Load custom snippets from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('custom-snippets')
      if (saved) {
        setCustomSnippets(JSON.parse(saved))
      }
    } catch (error) {
      console.error('Failed to load custom snippets:', error)
    }
  }, [])

  // Filter custom snippets for current language
  const languageCustomSnippets = customSnippets.filter(s => s.language === language)
  const allSnippets = [...defaultSnippets, ...languageCustomSnippets.map(s => ({
    name: s.name,
    code: s.code,
    description: s.description,
  }))]

  const saveCustomSnippet = () => {
    if (!newSnippetName.trim() || !newSnippetCode.trim()) return

    const newSnippet: CustomSnippet = {
      id: Date.now().toString(),
      name: newSnippetName,
      code: newSnippetCode,
      description: newSnippetDesc,
      language,
    }

    const updated = [...customSnippets, newSnippet]
    setCustomSnippets(updated)
    localStorage.setItem('custom-snippets', JSON.stringify(updated))
    
    setNewSnippetName('')
    setNewSnippetCode('')
    setNewSnippetDesc('')
    setShowSaveDialog(false)
  }

  const deleteCustomSnippet = (id: string) => {
    const updated = customSnippets.filter(s => s.id !== id)
    setCustomSnippets(updated)
    localStorage.setItem('custom-snippets', JSON.stringify(updated))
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
        title="Code Snippets"
      >
        <span className="flex items-center gap-1.5">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Snippets
        </span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div
            className={`absolute top-full left-0 mt-1 w-80 max-h-96 overflow-y-auto rounded-lg shadow-lg z-20 ${
              isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            } ${isBlackWhite ? 'bg-white border-gray-300' : ''}`}
          >
            <div className="p-2">
              <div className="flex items-center justify-between mb-2 px-2">
                <h4 className={`text-xs font-semibold ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                } ${isBlackWhite ? 'text-gray-700' : ''}`}>
                  Code Snippets
                </h4>
                <button
                  onClick={() => setShowSaveDialog(true)}
                  className={`px-2 py-1 text-xs rounded transition-colors ${
                    isDark
                      ? 'bg-gray-700 hover:bg-gray-600 text-white'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                  } ${isBlackWhite ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
                >
                  + Save Current
                </button>
              </div>
              <div className="space-y-1">
                {allSnippets.map((snippet, index) => {
                  const isCustom = index >= defaultSnippets.length
                  const customSnippet = isCustom ? languageCustomSnippets[index - defaultSnippets.length] : null
                  return (
                    <div key={index} className="flex items-center group">
                      <button
                        onClick={() => {
                          onInsert(snippet.code)
                          setIsOpen(false)
                        }}
                        className={`flex-1 text-left px-3 py-2 rounded-md text-sm transition-colors ${
                          isDark
                            ? 'hover:bg-gray-700 text-gray-200'
                            : 'hover:bg-gray-100 text-gray-800'
                        } ${isBlackWhite ? 'hover:bg-gray-100 text-black' : ''}`}
                      >
                        <div className="font-medium">{snippet.name}</div>
                        <div className={`text-xs mt-0.5 ${
                          isDark ? 'text-gray-400' : 'text-gray-500'
                        } ${isBlackWhite ? 'text-gray-600' : ''}`}>
                          {snippet.description}
                        </div>
                      </button>
                      {isCustom && customSnippet && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteCustomSnippet(customSnippet.id)
                          }}
                          className={`opacity-0 group-hover:opacity-100 px-2 py-1 text-xs rounded transition-colors ${
                            isDark
                              ? 'hover:bg-gray-700 text-red-400'
                              : 'hover:bg-gray-100 text-red-600'
                          } ${isBlackWhite ? 'hover:bg-gray-100 text-red-600' : ''}`}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Save Snippet Dialog */}
      {showSaveDialog && (
        <>
          <div
            className="fixed inset-0 z-30 bg-black/50"
            onClick={() => setShowSaveDialog(false)}
          />
          <div
            className={`fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 rounded-lg shadow-xl z-40 ${
              isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            } ${isBlackWhite ? 'bg-white border-gray-300' : ''}`}
          >
            <div className="p-4 space-y-3">
              <h3 className={`text-lg font-semibold ${
                isDark ? 'text-white' : 'text-gray-900'
              } ${isBlackWhite ? 'text-black' : ''}`}>
                Save Code Snippet
              </h3>
              <input
                type="text"
                value={newSnippetName}
                onChange={(e) => setNewSnippetName(e.target.value)}
                placeholder="Snippet Name"
                className={`w-full px-3 py-2 rounded border transition-colors ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                } ${isBlackWhite ? 'bg-white border-gray-400 text-black' : ''}`}
              />
              <input
                type="text"
                value={newSnippetDesc}
                onChange={(e) => setNewSnippetDesc(e.target.value)}
                placeholder="Description (optional)"
                className={`w-full px-3 py-2 rounded border transition-colors ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                } ${isBlackWhite ? 'bg-white border-gray-400 text-black' : ''}`}
              />
              <textarea
                value={newSnippetCode}
                onChange={(e) => setNewSnippetCode(e.target.value)}
                placeholder="Paste your code snippet here..."
                rows={6}
                className={`w-full px-3 py-2 rounded border font-mono text-sm transition-colors ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                } ${isBlackWhite ? 'bg-white border-gray-400 text-black' : ''}`}
              />
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setShowSaveDialog(false)}
                  className={`px-4 py-2 rounded-md text-sm transition-colors ${
                    isDark
                      ? 'bg-gray-700 hover:bg-gray-600 text-white'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                  } ${isBlackWhite ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
                >
                  Cancel
                </button>
                <button
                  onClick={saveCustomSnippet}
                  disabled={!newSnippetName.trim() || !newSnippetCode.trim()}
                  className={`px-4 py-2 rounded-md text-sm transition-colors disabled:opacity-50 ${
                    isDark
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-blue-500 hover:bg-blue-600 text-white'
                  } ${isBlackWhite ? 'bg-black hover:bg-gray-900 text-white' : ''}`}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

