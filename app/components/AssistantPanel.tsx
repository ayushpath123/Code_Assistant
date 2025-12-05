'use client'

import { useState, useRef, useEffect } from 'react'
import { AssistantMessage, Language } from '../types'
import { useTheme } from '../contexts/ThemeContext'
import MarkdownRenderer from './MarkdownRenderer'

export type AIModel = 'groq-llama-3.1-70b' | 'groq-llama-3.1-8b' | 'groq-llama-3-70b' | 'groq-llama-3-8b' | 'groq-mixtral' | 'gemini-pro'

interface AssistantPanelProps {
  language: Language
  code?: string
}

/**
 * AssistantPanel Component
 * 
 * AI Assistant chat interface for getting help with code.
 * 
 * Features:
 * - Chat-style message display
 * - User messages (right-aligned)
 * - Assistant messages (left-aligned)
 * - Scrollable message list
 * 
 * TODO: For production, integrate with a real AI model:
 * - Replace /api/assistant with actual AI API (OpenAI, Anthropic, etc.)
 * - Add streaming responses
 * - Add code context awareness
 * - Add message history persistence
 */
export default function AssistantPanel({ language, code }: AssistantPanelProps) {
  const { isDark, isBlackWhite } = useTheme()
  const [messages, setMessages] = useState<AssistantMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [selectedModel, setSelectedModel] = useState<AIModel>('groq-llama-3.1-70b')
  const [showModelSelector, setShowModelSelector] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const models: Array<{ id: AIModel; name: string; provider: string; description: string }> = [
    { id: 'groq-llama-3.1-70b', name: 'Llama 3.1 70B', provider: 'Groq', description: 'Most capable, best quality' },
    { id: 'groq-llama-3.1-8b', name: 'Llama 3.1 8B', provider: 'Groq', description: 'Fast and efficient' },
    { id: 'groq-llama-3-70b', name: 'Llama 3 70B', provider: 'Groq', description: 'Stable and reliable' },
    { id: 'groq-llama-3-8b', name: 'Llama 3 8B', provider: 'Groq', description: 'Fast inference' },
    { id: 'groq-mixtral', name: 'Mixtral 8x7B', provider: 'Groq', description: 'Alternative model' },
    { id: 'gemini-pro', name: 'Gemini Pro', provider: 'Google', description: 'Google AI model' },
  ]

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: AssistantMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    }

    // Optimistically add user message
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage.content,
          language,
          code,
          model: selectedModel,
        }),
      })

      const data = await response.json()

      const assistantMessage: AssistantMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, assistantMessage])
    } catch (error) {
      console.error('Error calling assistant:', error)
      const errorMessage: AssistantMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className={`flex flex-col h-full transition-colors ${
      isDark ? 'bg-gray-900 border border-gray-700' : 'bg-gray-50 border border-gray-200'
    } ${isBlackWhite ? 'bg-white border-gray-300' : ''}`}>
      {/* Header */}
      <div className={`px-4 py-3 border-b transition-colors ${
        isDark ? 'border-gray-700' : 'border-gray-200'
      } ${isBlackWhite ? 'border-gray-300' : ''}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-lg ${
              isDark ? 'bg-blue-600' : 'bg-blue-500'
            } ${isBlackWhite ? 'bg-black' : ''}`}>
              <svg
                className="w-4 h-4 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                />
              </svg>
            </div>
            <div>
              <h3 className={`text-lg font-semibold transition-colors ${
                isDark ? 'text-white' : 'text-gray-900'
              } ${isBlackWhite ? 'text-black' : ''}`}>
                AI Assistant
              </h3>
              <p className={`text-xs mt-0.5 transition-colors ${
                isDark ? 'text-gray-400' : 'text-gray-600'
              } ${isBlackWhite ? 'text-gray-700' : ''}`}>
                Get help with your code
              </p>
            </div>
          </div>
          <div className="relative">
            <button
              onClick={() => setShowModelSelector(!showModelSelector)}
              className={`px-2 py-1 text-xs rounded-md transition-colors ${
                isDark
                  ? 'bg-gray-700 hover:bg-gray-600 text-white'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
              } ${isBlackWhite ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
              title="Select AI Model"
            >
              <span className="flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                {models.find(m => m.id === selectedModel)?.name || 'Model'}
              </span>
            </button>
            {showModelSelector && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowModelSelector(false)}
                />
                <div
                  className={`absolute top-full right-0 mt-1 w-64 rounded-lg shadow-lg z-20 ${
                    isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
                  } ${isBlackWhite ? 'bg-white border-gray-300' : ''}`}
                >
                  <div className="p-2 space-y-1">
                    <div className={`px-2 py-1 text-xs font-semibold ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    } ${isBlackWhite ? 'text-gray-600' : ''}`}>
                      Select AI Model
                    </div>
                    {models.map((model) => (
                      <button
                        key={model.id}
                        onClick={() => {
                          setSelectedModel(model.id)
                          setShowModelSelector(false)
                        }}
                        className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                          selectedModel === model.id
                            ? isDark
                              ? 'bg-blue-600 text-white'
                              : 'bg-blue-500 text-white'
                            : isDark
                              ? 'hover:bg-gray-700 text-gray-200'
                              : 'hover:bg-gray-100 text-gray-800'
                        } ${isBlackWhite && selectedModel === model.id ? 'bg-black text-white' : ''} ${
                          isBlackWhite && selectedModel !== model.id ? 'hover:bg-gray-100 text-black' : ''
                        }`}
                      >
                        <div className="font-medium">{model.name}</div>
                        <div className={`text-xs mt-0.5 ${
                          selectedModel === model.id ? 'opacity-80' : isDark ? 'text-gray-400' : 'text-gray-500'
                        } ${isBlackWhite ? 'text-gray-600' : ''}`}>
                          {model.provider} • {model.description}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className={`flex-1 overflow-y-auto p-4 space-y-4 transition-colors ${
        isDark ? 'bg-gray-900' : 'bg-gray-50'
      } ${isBlackWhite ? 'bg-white' : ''}`}>
        {messages.length === 0 ? (
          <div className={`text-center text-sm mt-8 transition-colors ${
            isDark ? 'text-gray-500' : 'text-gray-400'
          } ${isBlackWhite ? 'text-gray-600' : ''}`}>
            <div className={`inline-block p-3 rounded-full mb-3 ${
              isDark ? 'bg-gray-800' : 'bg-gray-200'
            } ${isBlackWhite ? 'bg-gray-100' : ''}`}>
              <svg
                className={`w-8 h-8 ${isDark ? 'text-gray-400' : 'text-gray-500'} ${isBlackWhite ? 'text-gray-600' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                />
              </svg>
            </div>
            <p className="font-medium">Ask me anything!</p>
            <p className="mt-2 text-xs opacity-75">Try: "Why isn't my code working?" or just chat normally</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
            >
              <div
                className={`max-w-[85%] rounded-lg px-4 py-2.5 shadow-sm transition-colors ${
                  message.role === 'user'
                    ? isDark
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-500 text-white'
                    : isDark
                      ? 'bg-gray-800 text-gray-100'
                      : 'bg-white text-gray-900 border border-gray-200'
                } ${isBlackWhite && message.role === 'user' ? 'bg-black text-white' : ''} ${
                  isBlackWhite && message.role === 'assistant' ? 'bg-gray-100 text-black border border-gray-300' : ''
                }`}
              >
                {message.role === 'assistant' ? (
                  <MarkdownRenderer 
                    content={message.content} 
                    className="text-sm leading-relaxed"
                  />
                ) : (
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
                )}
                <p className={`text-xs mt-1.5 transition-colors ${
                  message.role === 'user' ? 'opacity-70' : isDark ? 'text-gray-400' : 'text-gray-500'
                } ${isBlackWhite ? 'text-gray-600' : ''}`}>
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="flex justify-start animate-in fade-in duration-300">
            <div className={`rounded-lg px-4 py-2.5 transition-colors ${
              isDark ? 'bg-gray-800' : 'bg-white border border-gray-200'
            } ${isBlackWhite ? 'bg-gray-100 border border-gray-300' : ''}`}>
              <div className={`flex items-center gap-2 transition-colors ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              } ${isBlackWhite ? 'text-gray-600' : ''}`}>
                <div className={`animate-spin rounded-full h-3 w-3 border-2 border-current border-t-transparent`}></div>
                <span className="text-sm">Thinking...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className={`border-t p-4 transition-colors ${
        isDark ? 'border-gray-700' : 'border-gray-200'
      } ${isBlackWhite ? 'border-gray-300' : ''}`}>
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about your code or just chat..."
            className={`flex-1 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-colors ${
              isDark
                ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500'
                : 'bg-white border border-gray-300 text-gray-900 placeholder-gray-400'
            } ${isBlackWhite ? 'bg-white border-gray-400 text-black placeholder-gray-500' : ''}`}
            rows={2}
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg ${
              isDark
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-blue-500 text-white hover:bg-blue-600'
            } ${isBlackWhite ? 'bg-black text-white hover:bg-gray-900' : ''}`}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

