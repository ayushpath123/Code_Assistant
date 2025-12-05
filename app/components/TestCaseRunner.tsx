'use client'

import { useState } from 'react'
import { Language } from '../types'
import { useTheme } from '../contexts/ThemeContext'

interface TestCase {
  id: string
  name: string
  input: string
  expectedOutput: string
  actualOutput?: string
  status?: 'pending' | 'running' | 'passed' | 'failed'
}

interface TestCaseRunnerProps {
  language: Language
  code: string
}

export default function TestCaseRunner({ language, code }: TestCaseRunnerProps) {
  const { isDark, isBlackWhite } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const [testCases, setTestCases] = useState<TestCase[]>([
    { id: '1', name: 'Test Case 1', input: '', expectedOutput: '', status: 'pending' },
  ])
  const [isRunning, setIsRunning] = useState(false)

  const addTestCase = () => {
    const newTestCase: TestCase = {
      id: Date.now().toString(),
      name: `Test Case ${testCases.length + 1}`,
      input: '',
      expectedOutput: '',
      status: 'pending',
    }
    setTestCases([...testCases, newTestCase])
  }

  const removeTestCase = (id: string) => {
    setTestCases(testCases.filter(tc => tc.id !== id))
  }

  const updateTestCase = (id: string, field: keyof TestCase, value: string) => {
    setTestCases(testCases.map(tc =>
      tc.id === id ? { ...tc, [field]: value } : tc
    ))
  }

  const runAllTests = async () => {
    setIsRunning(true)
    const testsToRun = testCases.filter(tc => tc.input !== '' || tc.expectedOutput !== '')
    
    for (const testCase of testsToRun) {
      // Update status to running
      setTestCases(prev => prev.map(tc =>
        tc.id === testCase.id ? { ...tc, status: 'running' } : tc
      ))

      try {
        const response = await fetch('/api/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language,
            code,
            stdin: testCase.input,
          }),
        })

        const data = await response.json()
        const actualOutput = data.success ? (data.output || '').trim() : (data.error || '').trim()
        const expectedOutput = testCase.expectedOutput.trim()
        const passed = actualOutput === expectedOutput

        setTestCases(prev => prev.map(tc =>
          tc.id === testCase.id
            ? {
                ...tc,
                actualOutput,
                status: passed ? 'passed' : 'failed',
              }
            : tc
        ))
      } catch (error) {
        setTestCases(prev => prev.map(tc =>
          tc.id === testCase.id
            ? { ...tc, actualOutput: 'Error running test', status: 'failed' }
            : tc
        ))
      }
    }

    setIsRunning(false)
  }

  const passedCount = testCases.filter(tc => tc.status === 'passed').length
  const failedCount = testCases.filter(tc => tc.status === 'failed').length
  const totalTests = testCases.filter(tc => tc.input !== '' || tc.expectedOutput !== '').length

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors relative ${
          isDark
            ? 'bg-gray-700 hover:bg-gray-600 text-white'
            : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
        } ${isBlackWhite ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
        title="Test Case Runner"
      >
        <span className="flex items-center gap-1.5">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Tests
          {totalTests > 0 && (
            <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs ${
              failedCount > 0
                ? 'bg-red-500 text-white'
                : passedCount > 0
                ? 'bg-green-500 text-white'
                : 'bg-gray-500 text-white'
            }`}>
              {passedCount}/{totalTests}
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
            className={`absolute top-full right-0 mt-1 w-[600px] max-h-[600px] overflow-y-auto rounded-lg shadow-lg z-20 ${
              isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            } ${isBlackWhite ? 'bg-white border-gray-300' : ''}`}
          >
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className={`text-lg font-semibold ${
                  isDark ? 'text-white' : 'text-gray-900'
                } ${isBlackWhite ? 'text-black' : ''}`}>
                  Test Cases
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={addTestCase}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      isDark
                        ? 'bg-gray-700 hover:bg-gray-600 text-white'
                        : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                    } ${isBlackWhite ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
                  >
                    + Add Test
                  </button>
                  <button
                    onClick={runAllTests}
                    disabled={isRunning || totalTests === 0}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors disabled:opacity-50 ${
                      isDark
                        ? 'bg-green-600 hover:bg-green-700 text-white'
                        : 'bg-green-500 hover:bg-green-600 text-white'
                    } ${isBlackWhite ? 'bg-black hover:bg-gray-900 text-white' : ''}`}
                  >
                    {isRunning ? 'Running...' : '▶ Run All'}
                  </button>
                </div>
              </div>

              {testCases.length === 0 ? (
                <div className={`text-center py-8 text-sm ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  No test cases. Click "Add Test" to create one.
                </div>
              ) : (
                <div className="space-y-3">
                  {testCases.map((testCase) => (
                    <div
                      key={testCase.id}
                      className={`p-3 rounded-lg border transition-colors ${
                        testCase.status === 'passed'
                          ? isDark ? 'bg-green-900/20 border-green-700' : 'bg-green-50 border-green-200'
                          : testCase.status === 'failed'
                          ? isDark ? 'bg-red-900/20 border-red-700' : 'bg-red-50 border-red-200'
                          : testCase.status === 'running'
                          ? isDark ? 'bg-blue-900/20 border-blue-700' : 'bg-blue-50 border-blue-200'
                          : isDark ? 'bg-gray-700/50 border-gray-600' : 'bg-gray-50 border-gray-200'
                      } ${isBlackWhite ? 'bg-white border-gray-300' : ''}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <input
                          type="text"
                          value={testCase.name}
                          onChange={(e) => updateTestCase(testCase.id, 'name', e.target.value)}
                          className={`flex-1 px-2 py-1 text-sm font-medium rounded border transition-colors ${
                            isDark
                              ? 'bg-gray-800 border-gray-600 text-white'
                              : 'bg-white border-gray-300 text-gray-900'
                          } ${isBlackWhite ? 'bg-white border-gray-400 text-black' : ''}`}
                          placeholder="Test Case Name"
                        />
                        <div className="flex items-center gap-2 ml-2">
                          {testCase.status === 'passed' && (
                            <span className="text-green-500 text-sm">✓ Passed</span>
                          )}
                          {testCase.status === 'failed' && (
                            <span className="text-red-500 text-sm">✗ Failed</span>
                          )}
                          {testCase.status === 'running' && (
                            <span className="text-blue-500 text-sm">
                              <div className="animate-spin rounded-full h-3 w-3 border-2 border-blue-500 border-t-transparent inline-block"></div>
                            </span>
                          )}
                          <button
                            onClick={() => removeTestCase(testCase.id)}
                            className={`text-xs px-2 py-1 rounded transition-colors ${
                              isDark
                                ? 'hover:bg-gray-600 text-gray-400'
                                : 'hover:bg-gray-200 text-gray-600'
                            } ${isBlackWhite ? 'hover:bg-gray-200 text-gray-600' : ''}`}
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className={`block text-xs font-medium mb-1 ${
                            isDark ? 'text-gray-300' : 'text-gray-700'
                          } ${isBlackWhite ? 'text-gray-700' : ''}`}>
                            Input
                          </label>
                          <textarea
                            value={testCase.input}
                            onChange={(e) => updateTestCase(testCase.id, 'input', e.target.value)}
                            className={`w-full px-2 py-1 text-xs rounded border font-mono transition-colors ${
                              isDark
                                ? 'bg-gray-800 border-gray-600 text-white'
                                : 'bg-white border-gray-300 text-gray-900'
                            } ${isBlackWhite ? 'bg-white border-gray-400 text-black' : ''}`}
                            rows={3}
                            placeholder="stdin..."
                          />
                        </div>
                        <div>
                          <label className={`block text-xs font-medium mb-1 ${
                            isDark ? 'text-gray-300' : 'text-gray-700'
                          } ${isBlackWhite ? 'text-gray-700' : ''}`}>
                            Expected Output
                          </label>
                          <textarea
                            value={testCase.expectedOutput}
                            onChange={(e) => updateTestCase(testCase.id, 'expectedOutput', e.target.value)}
                            className={`w-full px-2 py-1 text-xs rounded border font-mono transition-colors ${
                              isDark
                                ? 'bg-gray-800 border-gray-600 text-white'
                                : 'bg-white border-gray-300 text-gray-900'
                            } ${isBlackWhite ? 'bg-white border-gray-400 text-black' : ''}`}
                            rows={3}
                            placeholder="expected output..."
                          />
                        </div>
                      </div>

                      {testCase.actualOutput !== undefined && (
                        <div className="mt-2">
                          <label className={`block text-xs font-medium mb-1 ${
                            isDark ? 'text-gray-300' : 'text-gray-700'
                          } ${isBlackWhite ? 'text-gray-700' : ''}`}>
                            Actual Output
                          </label>
                          <div className={`px-2 py-1 text-xs rounded border font-mono whitespace-pre-wrap ${
                            testCase.status === 'passed'
                              ? isDark ? 'bg-green-900/30 border-green-700 text-green-200' : 'bg-green-100 border-green-300 text-green-800'
                              : isDark ? 'bg-red-900/30 border-red-700 text-red-200' : 'bg-red-100 border-red-300 text-red-800'
                          }`}>
                            {testCase.actualOutput || '(empty)'}
                          </div>
                        </div>
                      )}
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

