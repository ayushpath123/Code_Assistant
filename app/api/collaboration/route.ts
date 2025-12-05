import { NextRequest, NextResponse } from 'next/server'

/**
 * Collaboration API Route
 * 
 * This is a placeholder for collaboration functionality.
 * For full real-time collaboration, you'll need to set up a Socket.io server.
 * 
 * Options:
 * 1. Use a separate Node.js server with Socket.io
 * 2. Use a service like Pusher, Ably, or Firebase Realtime Database
 * 3. Use WebRTC for peer-to-peer collaboration
 * 
 * For development/testing, this endpoint provides basic room management.
 */

interface Room {
  id: string
  code: string
  language: string
  collaborators: string[]
  createdAt: number
}

// In-memory storage (use Redis or database in production)
const rooms = new Map<string, Room>()

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const roomId = searchParams.get('roomId')
  const action = searchParams.get('action')

  if (action === 'get-room' && roomId) {
    const room = rooms.get(roomId)
    if (room) {
      return NextResponse.json({
        success: true,
        room: {
          id: room.id,
          code: room.code,
          language: room.language,
          collaboratorCount: room.collaborators.length,
        },
      })
    }
    return NextResponse.json(
      { success: false, error: 'Room not found' },
      { status: 404 }
    )
  }

  return NextResponse.json({ success: false, error: 'Invalid request' }, { status: 400 })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, roomId, code, language, userId } = body

    if (action === 'create-room') {
      const newRoomId = roomId || `room-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      const room: Room = {
        id: newRoomId,
        code: code || '',
        language: language || 'python',
        collaborators: userId ? [userId] : [],
        createdAt: Date.now(),
      }
      rooms.set(newRoomId, room)

      // Clean up old rooms (older than 24 hours)
      const now = Date.now()
      for (const [id, r] of rooms.entries()) {
        if (now - r.createdAt > 24 * 60 * 60 * 1000) {
          rooms.delete(id)
        }
      }

      return NextResponse.json({
        success: true,
        roomId: newRoomId,
      })
    }

    if (action === 'update-code' && roomId) {
      const room = rooms.get(roomId)
      if (room) {
        room.code = code || room.code
        return NextResponse.json({ success: true })
      }
      return NextResponse.json(
        { success: false, error: 'Room not found' },
        { status: 404 }
      )
    }

    if (action === 'join-room' && roomId && userId) {
      const room = rooms.get(roomId)
      if (room) {
        if (!room.collaborators.includes(userId)) {
          room.collaborators.push(userId)
        }
        return NextResponse.json({
          success: true,
          code: room.code,
          language: room.language,
          collaboratorCount: room.collaborators.length,
        })
      }
      return NextResponse.json(
        { success: false, error: 'Room not found' },
        { status: 404 }
      )
    }

    if (action === 'leave-room' && roomId && userId) {
      const room = rooms.get(roomId)
      if (room) {
        room.collaborators = room.collaborators.filter(id => id !== userId)
        return NextResponse.json({ success: true })
      }
      return NextResponse.json(
        { success: false, error: 'Room not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Collaboration API error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

