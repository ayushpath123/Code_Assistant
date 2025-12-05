'use client'

import { useState, useEffect, useRef } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import { io, Socket } from 'socket.io-client'

interface Collaborator {
  id: string
  name: string
  color: string
  cursor?: { line: number; column: number }
}

interface CollaborationPanelProps {
  roomId?: string
  userName?: string
  onRoomChange?: (roomId: string) => void
  onCollaboratorsChange?: (collaborators: Collaborator[]) => void
}

// Generate a random color for user
const generateUserColor = (id: string): string => {
  const colors = [
    '#3B82F6', // blue
    '#10B981', // green
    '#F59E0B', // amber
    '#EF4444', // red
    '#8B5CF6', // purple
    '#EC4899', // pink
    '#06B6D4', // cyan
    '#84CC16', // lime
  ]
  const index = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length
  return colors[index]
}

export default function CollaborationPanel({
  roomId: roomIdProp,
  userName: userNameProp,
  onRoomChange,
  onCollaboratorsChange,
}: CollaborationPanelProps) {
  const { isDark, isBlackWhite } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const [isConnected, setIsConnected] = useState(false)
  const [roomId, setRoomId] = useState(roomIdProp || '')
  const [userName, setUserName] = useState(userNameProp || '')
  const [collaborators, setCollaborators] = useState<Collaborator[]>([])
  const [shareUrl, setShareUrl] = useState('')
  const socketRef = useRef<Socket | null>(null)
  const userIdRef = useRef<string>('')

  // Generate or load user ID
  useEffect(() => {
    let userId = localStorage.getItem('collab-user-id')
    if (!userId) {
      userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      localStorage.setItem('collab-user-id', userId)
    }
    userIdRef.current = userId

    // Load or generate user name
    const savedName = localStorage.getItem('collab-user-name')
    if (savedName) {
      setUserName(savedName)
    } else {
      const defaultName = `User ${userId.slice(-4)}`
      setUserName(defaultName)
      localStorage.setItem('collab-user-name', defaultName)
    }
  }, [])

  // Initialize socket connection
  useEffect(() => {
    if (!isOpen || !roomId) return

    // For development, use a mock WebSocket or polling
    // In production, you'd connect to a real Socket.io server
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001'
    
    try {
      const socket = io(socketUrl, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      })

      socketRef.current = socket

      socket.on('connect', () => {
        console.log('✅ Connected to collaboration server')
        setIsConnected(true)
        
        // Join room
        socket.emit('join-room', {
          roomId,
          userId: userIdRef.current,
          userName: userName || `User ${userIdRef.current.slice(-4)}`,
        })
      })

      socket.on('disconnect', () => {
        console.log('❌ Disconnected from collaboration server')
        setIsConnected(false)
      })

      socket.on('room-joined', (data: { collaborators: Collaborator[] }) => {
        setCollaborators(data.collaborators || [])
        if (onCollaboratorsChange) {
          onCollaboratorsChange(data.collaborators || [])
        }
      })

      socket.on('user-joined', (data: { user: Collaborator }) => {
        setCollaborators(prev => {
          const updated = [...prev, data.user]
          if (onCollaboratorsChange) {
            onCollaboratorsChange(updated)
          }
          return updated
        })
      })

      socket.on('user-left', (data: { userId: string }) => {
        setCollaborators(prev => {
          const updated = prev.filter(c => c.id !== data.userId)
          if (onCollaboratorsChange) {
            onCollaboratorsChange(updated)
          }
          return updated
        })
      })

      socket.on('cursor-update', (data: { userId: string; cursor: { line: number; column: number } }) => {
        setCollaborators(prev =>
          prev.map(c =>
            c.id === data.userId ? { ...c, cursor: data.cursor } : c
          )
        )
      })

      return () => {
        if (socketRef.current) {
          socketRef.current.emit('leave-room', { roomId, userId: userIdRef.current })
          socketRef.current.disconnect()
          socketRef.current = null
        }
      }
    } catch (error) {
      console.error('Failed to connect to collaboration server:', error)
      // Fallback: Use mock connection for development
      setIsConnected(true)
      setCollaborators([{
        id: userIdRef.current,
        name: userName || `User ${userIdRef.current.slice(-4)}`,
        color: generateUserColor(userIdRef.current),
      }])
    }
  }, [isOpen, roomId, userName, onCollaboratorsChange])

  // Generate room ID if not provided
  const generateRoomId = () => {
    const newRoomId = `room-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    setRoomId(newRoomId)
    if (onRoomChange) {
      onRoomChange(newRoomId)
    }
    updateShareUrl(newRoomId)
  }

  // Join existing room
  const joinRoom = (id: string) => {
    if (!id.trim()) return
    setRoomId(id.trim())
    if (onRoomChange) {
      onRoomChange(id.trim())
    }
    updateShareUrl(id.trim())
  }

  // Update share URL
  const updateShareUrl = (id: string) => {
    if (typeof window !== 'undefined') {
      const url = `${window.location.origin}${window.location.pathname}?room=${id}`
      setShareUrl(url)
    }
  }

  // Copy share URL
  const copyShareUrl = async () => {
    if (shareUrl) {
      await navigator.clipboard.writeText(shareUrl)
      alert('Room URL copied to clipboard!')
    }
  }

  // Update user name
  const updateUserName = (name: string) => {
    setUserName(name)
    localStorage.setItem('collab-user-name', name)
    if (socketRef.current && isConnected) {
      socketRef.current.emit('update-user', {
        userId: userIdRef.current,
        userName: name,
      })
    }
  }

  // Load room from URL
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const urlRoomId = params.get('room')
      if (urlRoomId && !roomId) {
        setRoomId(urlRoomId)
        if (onRoomChange) {
          onRoomChange(urlRoomId)
        }
        updateShareUrl(urlRoomId)
      }
    }
  }, [])

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors relative ${
          isConnected
            ? isDark
              ? 'bg-green-600 hover:bg-green-700 text-white'
              : 'bg-green-500 hover:bg-green-600 text-white'
            : isDark
              ? 'bg-gray-700 hover:bg-gray-600 text-white'
              : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
        } ${isBlackWhite && !isConnected ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
        title="Collaboration"
      >
        <span className="flex items-center gap-1.5">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-3-3H5a3 3 0 00-3 3v2h5m6 0v-2a1 1 0 011-1h2a1 1 0 011 1v2m-6 0h6" />
          </svg>
          {isConnected ? (
            <>
              <span className="w-2 h-2 bg-green-300 rounded-full animate-pulse"></span>
              {collaborators.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-white/20 text-xs">
                  {collaborators.length}
                </span>
              )}
            </>
          ) : (
            'Collaborate'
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
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className={`text-lg font-semibold ${
                  isDark ? 'text-white' : 'text-gray-900'
                } ${isBlackWhite ? 'text-black' : ''}`}>
                  Collaboration
                </h3>
                <div className={`flex items-center gap-2 ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${
                    isConnected ? 'bg-green-500' : 'bg-gray-400'
                  }`}></span>
                  <span className="text-xs">
                    {isConnected ? 'Connected' : 'Disconnected'}
                  </span>
                </div>
              </div>

              {/* User Name */}
              <div>
                <label className={`block text-xs font-medium mb-1 ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                } ${isBlackWhite ? 'text-gray-700' : ''}`}>
                  Your Name
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => updateUserName(e.target.value)}
                  className={`w-full px-3 py-2 rounded border text-sm transition-colors ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  } ${isBlackWhite ? 'bg-white border-gray-400 text-black' : ''}`}
                  placeholder="Enter your name"
                />
              </div>

              {/* Room Management */}
              <div className="space-y-2">
                <label className={`block text-xs font-medium ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                } ${isBlackWhite ? 'text-gray-700' : ''}`}>
                  Room ID
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value)}
                    placeholder="Enter or generate room ID"
                    className={`flex-1 px-3 py-2 rounded border text-sm font-mono transition-colors ${
                      isDark
                        ? 'bg-gray-700 border-gray-600 text-white'
                        : 'bg-white border-gray-300 text-gray-900'
                    } ${isBlackWhite ? 'bg-white border-gray-400 text-black' : ''}`}
                  />
                  <button
                    onClick={generateRoomId}
                    className={`px-3 py-2 rounded text-sm transition-colors ${
                      isDark
                        ? 'bg-gray-700 hover:bg-gray-600 text-white'
                        : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                    } ${isBlackWhite ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
                  >
                    New
                  </button>
                </div>
                {roomId && (
                  <button
                    onClick={() => joinRoom(roomId)}
                    disabled={isConnected}
                    className={`w-full px-3 py-2 rounded text-sm transition-colors disabled:opacity-50 ${
                      isDark
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-blue-500 hover:bg-blue-600 text-white'
                    } ${isBlackWhite ? 'bg-black hover:bg-gray-900 text-white' : ''}`}
                  >
                    {isConnected ? 'Connected' : 'Join Room'}
                  </button>
                )}
              </div>

              {/* Share URL */}
              {shareUrl && (
                <div>
                  <label className={`block text-xs font-medium mb-1 ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  } ${isBlackWhite ? 'text-gray-700' : ''}`}>
                    Share Room
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={shareUrl}
                      readOnly
                      className={`flex-1 px-3 py-2 rounded border text-xs font-mono transition-colors ${
                        isDark
                          ? 'bg-gray-700 border-gray-600 text-white'
                          : 'bg-gray-50 border-gray-300 text-gray-900'
                      } ${isBlackWhite ? 'bg-gray-50 border-gray-400 text-black' : ''}`}
                    />
                    <button
                      onClick={copyShareUrl}
                      className={`px-3 py-2 rounded text-sm transition-colors ${
                        isDark
                          ? 'bg-gray-700 hover:bg-gray-600 text-white'
                          : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                      } ${isBlackWhite ? 'bg-gray-200 hover:bg-gray-300 text-black' : ''}`}
                    >
                      Copy
                    </button>
                  </div>
                </div>
              )}

              {/* Collaborators List */}
              {collaborators.length > 0 && (
                <div>
                  <label className={`block text-xs font-medium mb-2 ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  } ${isBlackWhite ? 'text-gray-700' : ''}`}>
                    Collaborators ({collaborators.length})
                  </label>
                  <div className="space-y-2">
                    {collaborators.map((collab) => (
                      <div
                        key={collab.id}
                        className={`flex items-center gap-2 px-2 py-1.5 rounded ${
                          isDark ? 'bg-gray-700/50' : 'bg-gray-50'
                        } ${isBlackWhite ? 'bg-gray-50' : ''}`}
                      >
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: collab.color }}
                        ></div>
                        <span className={`text-sm flex-1 ${
                          isDark ? 'text-gray-200' : 'text-gray-800'
                        } ${isBlackWhite ? 'text-black' : ''}`}>
                          {collab.name}
                        </span>
                        {collab.cursor && (
                          <span className={`text-xs font-mono ${
                            isDark ? 'text-gray-400' : 'text-gray-500'
                          } ${isBlackWhite ? 'text-gray-600' : ''}`}>
                            L{collab.cursor.line}:{collab.cursor.column}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Info */}
              <div className={`text-xs p-2 rounded ${
                isDark ? 'bg-blue-900/20 text-blue-300' : 'bg-blue-50 text-blue-700'
              } ${isBlackWhite ? 'bg-gray-100 text-gray-700' : ''}`}>
                💡 Share the room URL with others to collaborate in real-time. All changes sync automatically.
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

