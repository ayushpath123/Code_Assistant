'use client'

import { useState, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import { Language } from '../types'
import { useTheme } from '../contexts/ThemeContext'

// Dynamically import CodeMirror to avoid SSR issues
const CodeMirror = dynamic(
  () => import('@uiw/react-codemirror').then((mod) => mod.default),
  { ssr: false }
)

interface CodeEditorPanelProps {
  language: Language
  code: string
  onCodeChange: (code: string) => void
  fontSize?: number
  showMinimap?: boolean
  onJumpToLine?: (line: number) => void
  onCursorChange?: (line: number, column: number) => void
}

/**
 * CodeEditorPanel Component
 * 
 * CodeMirror editor integration for code editing.
 * Features:
 * - Line numbers
 * - Syntax highlighting
 * - Autocompletion
 * - Dark theme
 */
export default function CodeEditorPanel({
  language,
  code,
  onCodeChange,
  fontSize = 14,
  showMinimap = false,
  onJumpToLine,
  onCursorChange,
}: CodeEditorPanelProps) {
  const { isDark, isBlackWhite } = useTheme()
  const [extensions, setExtensions] = useState<any[]>([])
  const [theme, setTheme] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const autocompleteTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Load theme and language extensions on client side
  useEffect(() => {
    const loadEditor = async () => {
      try {
        setIsLoading(true)
        const [
          themeMod,
          cppMod,
          pythonMod,
          jsMod,
          autocompleteMod,
          viewMod,
        ] = await Promise.all([
          import('@codemirror/theme-one-dark'),
          import('@codemirror/lang-cpp'),
          import('@codemirror/lang-python'),
          import('@codemirror/lang-javascript'),
          import('@codemirror/autocomplete'),
          import('@codemirror/view'),
        ])
        
        setTheme(themeMod.oneDark)
        
        // Create AI-powered autocomplete
        const { autocompletion } = autocompleteMod
        const currentLanguage = language // Capture current language
        
        // Type definition for CompletionResult
        type CompletionResult = {
          from: number
          options: Array<{
            label: string
            type: string
            apply: string
            detail: string
            boost: number
          }>
        }
        
        // Create AI autocomplete source function
        const aiCompletionSource = async (context: any): Promise<CompletionResult | null> => {
          const { state, pos } = context
          const doc = state.doc
          
          // Get current line and column
          const line = doc.lineAt(pos)
          const lineNumber = line.number - 1
          const column = pos - line.from
          
          // Check if this is a manual trigger (Ctrl+Space) or automatic
          const isExplicit = context.explicit
          
          // For automatic triggers, only show after certain conditions
          if (!isExplicit) {
            // Only trigger after newline, space, or at end of line
            const currentChar = doc.sliceString(Math.max(0, pos - 1), pos)
            const lineText = line.text
            const isEndOfLine = column >= lineText.length - 1
            
            if (!isEndOfLine && currentChar !== '\n' && currentChar !== ' ') {
              return null
            }
          }
          
          // Debounce API calls (shorter delay for explicit triggers)
          return new Promise<CompletionResult | null>((resolve) => {
            if (autocompleteTimeoutRef.current) {
              clearTimeout(autocompleteTimeoutRef.current)
            }
            
            const delay = isExplicit ? 300 : 1000
            
            autocompleteTimeoutRef.current = setTimeout(async () => {
              try {
                console.log('🤖 Fetching AI autocomplete...', { lineNumber, column, language: currentLanguage, explicit: isExplicit })
                
                const response = await fetch('/api/autocomplete', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    code: doc.toString(),
                    language: currentLanguage,
                    cursorLine: lineNumber,
                    cursorColumn: column,
                  }),
                })
                
                if (!response.ok) {
                  // Try to get error details from response
                  let errorMessage = `Status: ${response.status}`
                  try {
                    const errorData = await response.json()
                    if (errorData.error || errorData.message) {
                      errorMessage += ` - ${errorData.error || errorData.message}`
                    }
                  } catch (e) {
                    // If response is not JSON, get text
                    try {
                      const errorText = await response.text()
                      if (errorText) {
                        errorMessage += ` - ${errorText.substring(0, 100)}`
                      }
                    } catch (textError) {
                      // Ignore text parsing errors
                    }
                  }
                  console.error('Autocomplete API error:', errorMessage)
                  resolve(null)
                  return
                }
                
                const data = await response.json()
                console.log('✅ Autocomplete response:', data)
                
                if (data.suggestions && data.suggestions.length > 0) {
                  // Return completions in CodeMirror format
                  const result = {
                    from: pos,
                    options: data.suggestions.map((sug: any, idx: number) => ({
                      label: sug.label || sug.insert?.substring(0, 60) || `Suggestion ${idx + 1}`,
                      type: 'text',
                      apply: sug.insert || sug.label,
                      detail: sug.detail || `AI ${currentLanguage.toUpperCase()} completion`,
                      boost: 10, // High priority for AI suggestions
                    })),
                  }
                  console.log('📝 Returning completions:', result)
                  resolve(result)
                } else {
                  console.log('⚠️ No suggestions returned')
                  resolve(null)
                }
              } catch (error) {
                console.error('❌ Autocomplete error:', error)
                resolve(null)
              }
            }, delay)
          })
        }
        
        const aiAutocomplete = autocompletion({
          override: [aiCompletionSource],
          activateOnTyping: true,
          maxRenderedOptions: 5,
          defaultKeymap: true,
          closeOnBlur: true,
        })
        
        // Set language extension based on current language
        let langExtension
        switch (language) {
          case 'c':
          case 'cpp':
            langExtension = cppMod.cpp()
            break
          case 'python':
            langExtension = pythonMod.python()
            break
          case 'javascript':
            langExtension = jsMod.javascript()
            break
          default:
            langExtension = jsMod.javascript()
        }
        
        // Combine language extension with AI autocomplete
        // Note: Full minimap support would require a dedicated CodeMirror extension
        // For now, we just enable it as a flag for future enhancement
        setExtensions([langExtension, aiAutocomplete])
      } catch (error) {
        console.error('Error loading editor:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadEditor()
    
    // Cleanup timeout on unmount
    return () => {
      if (autocompleteTimeoutRef.current) {
        clearTimeout(autocompleteTimeoutRef.current)
      }
    }
  }, [language, showMinimap])

  // Note: Jump to line functionality would require editor instance access
  // This is a placeholder for future enhancement

  if (isLoading || !theme || extensions.length === 0) {
    return (
      <div className={`flex items-center justify-center h-full rounded-lg border transition-colors ${
        isDark
          ? 'bg-gray-900 text-gray-400 border-gray-700'
          : 'bg-white text-gray-600 border-gray-300'
      } ${isBlackWhite ? 'bg-white text-gray-600 border-gray-300' : ''}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-current border-t-transparent mx-auto mb-2"></div>
          <p>Loading editor...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className={`flex-1 rounded-lg overflow-hidden relative transition-colors ${
        isDark
          ? 'border border-gray-700 bg-gray-900'
          : 'border border-gray-300 bg-white'
      } ${isBlackWhite ? 'border-gray-300 bg-white' : ''}`}>
        <CodeMirror
          value={code}
          theme={theme}
          extensions={extensions}
          onChange={(value) => onCodeChange(value)}
          onUpdate={onCursorChange ? (view) => {
            try {
              const pos = view.state.selection.main.head
              const line = view.state.doc.lineAt(pos)
              const column = pos - line.from
              onCursorChange(line.number, column)
            } catch (e) {
              // Ignore errors in cursor tracking
            }
          } : undefined}
          basicSetup={{
            lineNumbers: true,
            foldGutter: true,
            dropCursor: false,
            allowMultipleSelections: false,
            indentOnInput: true,
            bracketMatching: true,
            closeBrackets: true,
            autocompletion: true,
            highlightSelectionMatches: true,
            foldKeymap: true, // Enable code folding with keyboard shortcuts
          }}
          style={{ height: '100%', fontSize: `${fontSize}px` }}
        />
        <div className={`absolute top-2 right-2 text-xs px-2 py-1 rounded-md shadow-sm border transition-colors ${
          isDark
            ? 'text-gray-500 bg-gray-800 border-gray-700'
            : 'text-gray-600 bg-gray-100 border-gray-300'
        } ${isBlackWhite ? 'text-gray-600 bg-gray-100 border-gray-300' : ''}`}>
          <span className="flex items-center gap-1.5">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            AI Autocomplete: Ctrl+Space
          </span>
        </div>
      </div>
    </div>
  )
}
