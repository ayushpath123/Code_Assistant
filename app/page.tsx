'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import LanguageSelector from './components/LanguageSelector'
import CodeEditorPanel from './components/CodeEditorPanel'
import IOPanel from './components/IOPanel'
import AssistantPanel from './components/AssistantPanel'
import StatusBar from './components/StatusBar'
import ThemeSwitcher from './components/ThemeSwitcher'
import CodeFormatter from './components/CodeFormatter'
import CodeSnippets from './components/CodeSnippets'
import ExportShare from './components/ExportShare'
import CodeHistory from './components/CodeHistory'
import CodeQualityChecker from './components/CodeQualityChecker'
import FindReplace from './components/FindReplace'
import KeyboardShortcuts from './components/KeyboardShortcuts'
import FontSizeControl from './components/FontSizeControl'
import TestCaseRunner from './components/TestCaseRunner'
import CodeExplanation from './components/CodeExplanation'
import Bookmarks from './components/Bookmarks'
import CollaborationPanel from './components/CollaborationPanel'
import { useCollaboration } from './hooks/useCollaboration'
import { Language, LANGUAGE_TEMPLATES, ExecuteResponse } from './types'
import { useTheme } from './contexts/ThemeContext'
import { useAutoSave } from './hooks/useAutoSave'

/**
 * Main Page Component
 * 
 * Code Assistant Prototype - Main interface
 * 
 * Features:
 * - Language selection
 * - Code editor with CodeMirror
 * - Input/Output panels
 * - AI Assistant chat
 * - Code execution (Judge0)
 * 
 * Layout:
 * - Desktop: Two-column (editor left, assistant right)
 * - Mobile: Stacked vertically
 */
export default function Home() {
  const { isDark, isBlackWhite } = useTheme()
  const [language, setLanguage] = useState<Language>('python')
  const [code, setCode] = useState<string>(LANGUAGE_TEMPLATES.python)
  const [stdin, setStdin] = useState<string>('')
  const [output, setOutput] = useState<string>('')
  const [error, setError] = useState<string | undefined>(undefined)
  const [isRunning, setIsRunning] = useState(false)
  const [executionTime, setExecutionTime] = useState<number | null>(null)
  const [showFindReplace, setShowFindReplace] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [fontSize, setFontSize] = useState(14)
  const [showMinimap, setShowMinimap] = useState(false)
  const [selectedCode, setSelectedCode] = useState<string>('')
  const [collaborationRoomId, setCollaborationRoomId] = useState<string>('')
  const [collaborationEnabled, setCollaborationEnabled] = useState(false)
  const [userId, setUserId] = useState<string>('')
  const [userName, setUserName] = useState<string>('')
  const editorRef = useRef<any>(null)

  // Initialize user ID
  useEffect(() => {
    let id = localStorage.getItem('collab-user-id')
    if (!id) {
      id = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      localStorage.setItem('collab-user-id', id)
    }
    setUserId(id)

    const name = localStorage.getItem('collab-user-name') || `User ${id.slice(-4)}`
    setUserName(name)
  }, [])

  // Initialize collaboration from URL
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const urlRoomId = params.get('room')
      if (urlRoomId) {
        setCollaborationRoomId(urlRoomId)
        setCollaborationEnabled(true)
      }
    }
  }, [])

  // Use collaboration hook
  const { isConnected, collaboratorCount, sendCodeChange } = useCollaboration({
    roomId: collaborationRoomId,
    userId,
    userName,
    enabled: collaborationEnabled && !!collaborationRoomId,
    onCodeChange: (newCode) => {
      // Only update if code is different to avoid loops
      if (newCode !== code) {
        setCode(newCode)
      }
    },
  })

  // Send code changes to collaboration server
  useEffect(() => {
    if (collaborationEnabled && isConnected && code) {
      sendCodeChange(code)
    }
  }, [code, collaborationEnabled, isConnected, sendCodeChange])
  
  // Auto-save
  const { loadSaved } = useAutoSave({ code, language, enabled: true })
  
  // Load saved code or URL parameters on mount
  useEffect(() => {
    // Check for URL parameters first (for sharing)
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const sharedCode = params.get('code')
      const sharedLang = params.get('lang') as Language | null
      
      if (sharedCode) {
        const decoded = decodeURIComponent(sharedCode)
        setCode(decoded)
        if (sharedLang && ['python', 'javascript', 'c', 'cpp'].includes(sharedLang)) {
          setLanguage(sharedLang)
        }
      } else {
        // Load auto-saved code if no URL params
        const saved = loadSaved()
        if (saved) {
          setCode(saved.code)
          setLanguage(saved.language)
        }
      }
    }
  }, [])
  
  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+S - Save (auto-save is already enabled)
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault()
        // Auto-save is handled by hook
      }
      // Ctrl+F - Find
      if (e.ctrlKey && e.key === 'f') {
        e.preventDefault()
        setShowFindReplace(true)
      }
      // Ctrl+K - Format
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault()
        handleFormat()
      }
      // Ctrl+Enter - Run
      if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault()
        handleRunCode()
      }
      // Ctrl+? - Shortcuts
      if (e.ctrlKey && e.key === '/') {
        e.preventDefault()
        setShowShortcuts(true)
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [code, language])

  // Calculate code statistics
  const codeStats = useMemo(() => {
    const lines = code.split('\n')
    return {
      lineCount: lines.length,
      characterCount: code.length,
    }
  }, [code])

  // Handle language change - update editor and load template
  const handleLanguageChange = (newLanguage: Language) => {
    setLanguage(newLanguage)
    setCode(LANGUAGE_TEMPLATES[newLanguage])
    setOutput('')
    setError(undefined)
  }

  // Handle code execution with timing
  const handleRunCode = async () => {
    setIsRunning(true)
    setOutput('')
    setError(undefined)
    setExecutionTime(null)
    const startTime = performance.now()

    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          language,
          code,
          stdin,
        }),
      })

      const data: ExecuteResponse = await response.json()
      const endTime = performance.now()
      setExecutionTime(Math.round(endTime - startTime))

      if (data.success) {
        setOutput(data.output)
        setError(undefined)
      } else {
        setError(data.error || 'Execution failed')
        setOutput('')
      }
    } catch (err) {
      setError('Failed to execute code. Please try again.')
      setOutput('')
      console.error('Execution error:', err)
    } finally {
      setIsRunning(false)
    }
  }
  
  // Handle code formatting
  const handleFormat = () => {
    const { formatCode } = require('./components/CodeFormatter')
    const formatted = formatCode(language, code)
    setCode(formatted)
  }
  
  // Handle snippet insertion
  const handleInsertSnippet = (snippet: string) => {
    setCode(code + '\n' + snippet)
  }
  
  // Handle find and replace
  const handleFind = (search: string, replace?: string) => {
    if (replace) {
      setCode(code.replace(new RegExp(search, 'g'), replace))
    } else {
      // Just highlight/find - would need editor integration
      console.log('Find:', search)
    }
  }

  // Handle jump to line (for bookmarks)
  const handleJumpToLine = (line: number) => {
    // Scroll to line - this would need editor integration
    // For now, we'll just log it
    console.log('Jump to line:', line)
    // In a real implementation, you'd use the editor's scrollToLine method
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDark ? 'bg-gray-950' : 'bg-white'
    } ${isBlackWhite ? 'bg-white' : ''}`}>
      {/* Header */}
      <header className={`border-b transition-colors duration-300 ${
        isDark ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-gray-50'
      } ${isBlackWhite ? 'border-gray-300 bg-white' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${
                  isDark ? 'bg-blue-600' : 'bg-blue-500'
                } ${isBlackWhite ? 'bg-black' : ''}`}>
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                    />
                  </svg>
                </div>
                <div>
                  <h1 className={`text-2xl font-bold transition-colors ${
                    isDark ? 'text-white' : 'text-gray-900'
                  } ${isBlackWhite ? 'text-black' : ''}`}>
                    Code Assistant
                  </h1>
                  <p className={`text-sm mt-0.5 transition-colors ${
                    isDark ? 'text-gray-400' : 'text-gray-600'
                  } ${isBlackWhite ? 'text-gray-700' : ''}`}>
                    Practice C, C++, Python, and JavaScript with AI assistance
                  </p>
                </div>
              </div>
            </div>
            <ThemeSwitcher />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:h-[calc(100vh-200px)]">
          {/* Left Column: Editor and I/O */}
          <div className="lg:col-span-2 flex flex-col gap-4 min-h-0">
            {/* Toolbar */}
            <div className={`flex flex-col gap-3 p-4 rounded-lg transition-colors ${
              isDark ? 'bg-gray-900 border border-gray-800' : 'bg-gray-50 border border-gray-200'
            } ${isBlackWhite ? 'bg-white border-gray-300' : ''}`}>
              {/* First Row: Language and Main Actions */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <LanguageSelector
                  selectedLanguage={language}
                  onLanguageChange={handleLanguageChange}
                />
                <div className="flex items-center gap-2 flex-wrap">
                  <CodeFormatter language={language} code={code} onFormatted={setCode} />
                  <CodeSnippets language={language} onInsert={handleInsertSnippet} />
                  <CodeHistory code={code} onRestore={setCode} />
                  <CodeQualityChecker language={language} code={code} />
                  <TestCaseRunner language={language} code={code} />
                  <CodeExplanation language={language} code={code} selectedCode={selectedCode} />
                  <Bookmarks code={code} onJumpToLine={handleJumpToLine} />
                  <CollaborationPanel
                    roomId={collaborationRoomId}
                    userName={userName}
                    onRoomChange={(roomId) => {
                      setCollaborationRoomId(roomId)
                      setCollaborationEnabled(!!roomId)
                    }}
                  />
                  <ExportShare language={language} code={code} />
                  <FontSizeControl onFontSizeChange={setFontSize} />
                  <button
                    onClick={() => setShowMinimap(!showMinimap)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      showMinimap
                        ? isDark
                          ? 'bg-blue-600 text-white'
                          : 'bg-blue-500 text-white'
                        : isDark
                          ? 'bg-gray-700 hover:bg-gray-600 text-white'
                          : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                    } ${isBlackWhite && !showMinimap ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
                    title="Toggle Minimap"
                  >
                    <span className="flex items-center gap-1.5">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                      </svg>
                      Minimap
                    </span>
                  </button>
                  <button
                    onClick={() => setShowFindReplace(true)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      isDark
                        ? 'bg-gray-700 hover:bg-gray-600 text-white'
                        : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                    } ${isBlackWhite ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
                    title="Find & Replace (Ctrl+F)"
                  >
                    <span className="flex items-center gap-1.5">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      Find
                    </span>
                  </button>
                  <button
                    onClick={() => setShowShortcuts(true)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      isDark
                        ? 'bg-gray-700 hover:bg-gray-600 text-white'
                        : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                    } ${isBlackWhite ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
                    title="Keyboard Shortcuts (Ctrl+/)"
                  >
                    ⌨️
                  </button>
                  <button
                    onClick={handleRunCode}
                    disabled={isRunning}
                    className={`px-6 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
                      isDark ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-green-500 hover:bg-green-600 text-white'
                    } ${isBlackWhite ? 'bg-black hover:bg-gray-900 text-white' : ''}`}
                  >
                    {isRunning ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        <span>Running...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                        </svg>
                        <span>Run Code</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
              
              {/* Find & Replace Panel */}
              {showFindReplace && (
                <FindReplace
                  onFind={handleFind}
                  onClose={() => setShowFindReplace(false)}
                />
              )}
              
              {/* Execution Time */}
              {executionTime !== null && !isRunning && (
                <div className={`text-xs ${
                  isDark ? 'text-gray-400' : 'text-gray-600'
                } ${isBlackWhite ? 'text-gray-700' : ''}`}>
                  ⏱️ Execution time: {executionTime}ms
                </div>
              )}
            </div>

            {/* Code Editor */}
            <div className="flex-1 min-h-[300px] lg:min-h-0 rounded-lg overflow-hidden shadow-lg">
              <CodeEditorPanel
                language={language}
                code={code}
                onCodeChange={setCode}
                fontSize={fontSize}
                showMinimap={showMinimap}
                onJumpToLine={handleJumpToLine}
                onCursorChange={(line, column) => {
                  // Send cursor position for collaboration
                  if (collaborationEnabled && isConnected) {
                    // This will be handled by the collaboration hook
                  }
                }}
              />
              <StatusBar
                language={language}
                isRunning={isRunning}
                hasError={!!error}
                lineCount={codeStats.lineCount}
                characterCount={codeStats.characterCount}
                executionTime={executionTime}
              />
            </div>

            {/* Input/Output Panel */}
            <div className="h-80 lg:h-80 rounded-lg overflow-hidden shadow-lg">
              <IOPanel
                stdin={stdin}
                onStdinChange={setStdin}
                output={output}
                error={error}
                isRunning={isRunning}
              />
            </div>
          </div>

          {/* Right Column: AI Assistant */}
          <div className="lg:col-span-1 h-[500px] lg:h-full rounded-lg overflow-hidden shadow-lg">
            <AssistantPanel language={language} code={code} />
          </div>
        </div>
      </main>
      
      {/* Keyboard Shortcuts Modal */}
      {showShortcuts && (
        <KeyboardShortcuts onClose={() => setShowShortcuts(false)} />
      )}
    </div>
  )
}
