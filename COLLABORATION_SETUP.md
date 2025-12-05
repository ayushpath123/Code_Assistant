# Collaboration Feature Setup

## Overview

The collaboration feature allows multiple users to edit code together in real-time. This implementation uses Socket.io for WebSocket communication.

## Current Implementation

The collaboration system is **client-ready** but requires a **Socket.io server** to function fully. The current setup includes:

1. **Client-side components** (`CollaborationPanel.tsx`)
2. **Collaboration hook** (`useCollaboration.ts`)
3. **API routes** for room management (`/api/collaboration`)
4. **Integration** with the main editor

## Setup Options

### Option 1: Separate Socket.io Server (Recommended for Production)

Create a separate Node.js server with Socket.io:

```javascript
// server.js
const { Server } = require('socket.io');
const http = require('http');

const server = http.createServer();
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

const rooms = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-room', ({ roomId, userId, userName }) => {
    socket.join(roomId);
    
    if (!rooms.has(roomId)) {
      rooms.set(roomId, { code: '', collaborators: new Set() });
    }
    
    const room = rooms.get(roomId);
    room.collaborators.add(userId);
    
    socket.to(roomId).emit('user-joined', { user: { id: userId, name: userName } });
    io.to(roomId).emit('room-joined', {
      collaborators: Array.from(room.collaborators).map(id => ({
        id,
        name: userName, // In real app, store user names
      })),
      code: room.code,
    });
  });

  socket.on('code-change', ({ roomId, userId, code }) => {
    const room = rooms.get(roomId);
    if (room) {
      room.code = code;
      socket.to(roomId).emit('code-update', { code, userId });
    }
  });

  socket.on('cursor-update', ({ roomId, userId, cursor }) => {
    socket.to(roomId).emit('cursor-update', { userId, cursor });
  });

  socket.on('leave-room', ({ roomId, userId }) => {
    const room = rooms.get(roomId);
    if (room) {
      room.collaborators.delete(userId);
      socket.to(roomId).emit('user-left', { userId });
    }
    socket.leave(roomId);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

server.listen(3001, () => {
  console.log('Socket.io server running on port 3001');
});
```

Then set the environment variable:
```bash
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

### Option 2: Use a Service (Easiest)

Use a service like:
- **Pusher** (https://pusher.com)
- **Ably** (https://ably.com)
- **Firebase Realtime Database**
- **Supabase Realtime**

### Option 3: Development Mode (Current)

For development/testing, the system will:
- Show the collaboration UI
- Attempt to connect (will show as disconnected without server)
- Use the API route for basic room management

## Features

✅ **Room Management**
- Create/join rooms
- Share room URLs
- User presence indicators

✅ **Real-time Code Sync**
- Code changes sync automatically
- Debounced updates (300ms)

✅ **User Presence**
- See who's in the room
- Cursor position tracking (ready for implementation)

## Usage

1. Click the **"Collaborate"** button in the toolbar
2. Enter your name (or use the generated one)
3. Create a new room or join an existing one
4. Share the room URL with others
5. Start coding together!

## Environment Variables

Add to `.env.local`:
```bash
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

## Future Enhancements

- [ ] Visual cursor indicators in editor
- [ ] User selection highlighting
- [ ] Chat within collaboration panel
- [ ] Permission management (read-only, edit)
- [ ] Version history
- [ ] Conflict resolution improvements

