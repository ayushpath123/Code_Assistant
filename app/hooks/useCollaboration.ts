'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'

interface CollaborationOptions {
  roomId?: string
  userId: string
  userName: string
  enabled?: boolean
  onCodeChange?: (code: string) => void
  onCollaboratorsChange?: (count: number) => void
}

export function useCollaboration({
  roomId,
  userId,
  userName,
  enabled = false,
  onCodeChange,
  onCollaboratorsChange,
}: CollaborationOptions) {
  const socketRef = useRef<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [collaboratorCount, setCollaboratorCount] = useState(0)
  const lastSentCodeRef = useRef<string>('')
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Send code changes to server
  const sendCodeChange = useCallback((code: string) => {
    if (!socketRef.current || !isConnected || !enabled) return
    
    // Debounce to avoid too many updates
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current)
    }

    debounceTimeoutRef.current = setTimeout(() => {
      if (code !== lastSentCodeRef.current && socketRef.current) {
        socketRef.current.emit('code-change', {
          roomId,
          userId,
          code,
        })
        lastSentCodeRef.current = code
      }
    }, 300) // 300ms debounce
  }, [roomId, userId, isConnected, enabled])

  // Send cursor position
  const sendCursorPosition = useCallback((line: number, column: number) => {
    if (!socketRef.current || !isConnected || !enabled) return
    
    socketRef.current.emit('cursor-update', {
      roomId,
      userId,
      cursor: { line, column },
    })
  }, [roomId, userId, isConnected, enabled])

  // Initialize socket connection
  useEffect(() => {
    if (!enabled || !roomId) {
      // Cleanup if disabled
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
        setIsConnected(false)
        setCollaboratorCount(0)
      }
      return
    }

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
        console.log('✅ Collaboration connected')
        setIsConnected(true)
        
        // Join room
        socket.emit('join-room', {
          roomId,
          userId,
          userName,
        })
      })

      socket.on('disconnect', () => {
        console.log('❌ Collaboration disconnected')
        setIsConnected(false)
        setCollaboratorCount(0)
      })

      socket.on('room-joined', (data: { collaboratorCount: number; code?: string }) => {
        setCollaboratorCount(data.collaboratorCount || 0)
        if (onCollaboratorsChange) {
          onCollaboratorsChange(data.collaboratorCount || 0)
        }
        
        // Sync initial code if provided
        if (data.code && onCodeChange && data.code !== lastSentCodeRef.current) {
          onCodeChange(data.code)
          lastSentCodeRef.current = data.code
        }
      })

      socket.on('user-joined', () => {
        setCollaboratorCount(prev => {
          const newCount = prev + 1
          if (onCollaboratorsChange) {
            onCollaboratorsChange(newCount)
          }
          return newCount
        })
      })

      socket.on('user-left', () => {
        setCollaboratorCount(prev => {
          const newCount = Math.max(0, prev - 1)
          if (onCollaboratorsChange) {
            onCollaboratorsChange(newCount)
          }
          return newCount
        })
      })

      socket.on('code-update', (data: { code: string; userId: string }) => {
        // Don't apply our own changes
        if (data.userId === userId) return
        
        if (onCodeChange && data.code !== lastSentCodeRef.current) {
          onCodeChange(data.code)
          lastSentCodeRef.current = data.code
        }
      })

      return () => {
        if (socketRef.current) {
          socketRef.current.emit('leave-room', { roomId, userId })
          socketRef.current.disconnect()
          socketRef.current = null
        }
        if (debounceTimeoutRef.current) {
          clearTimeout(debounceTimeoutRef.current)
        }
      }
    } catch (error) {
      console.error('Failed to initialize collaboration:', error)
      setIsConnected(false)
    }
  }, [enabled, roomId, userId, userName, onCodeChange, onCollaboratorsChange])

  return {
    isConnected,
    collaboratorCount,
    sendCodeChange,
    sendCursorPosition,
  }
}

