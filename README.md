# LiveChat — Real-Time Chat Application

A real-time chat application built with **Node.js**, **Express.js**, and **Socket.io**.

## Features

- ✅ Real-time messaging with Socket.io WebSockets
- ✅ Multiple chat rooms (General, Tech Talk, Random)
- ✅ Usernames with avatar initials
- ✅ Live typing indicators
- ✅ Online users panel
- ✅ Join / leave notifications with timestamps
- ✅ Room switching without page reload
- ✅ Message timestamps
- ✅ Clean, responsive dark UI

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Start the server
```bash
node server.js
```

Or with auto-reload during development:
```bash
npm run dev
```

### 3. Open the app
Visit [http://localhost:3000](http://localhost:3000) in your browser.

To test with **multiple users**, open the URL in multiple browser tabs or windows.

---

## Project Structure

```
chat-app/
├── server.js          # Express + Socket.io backend
├── public/
│   └── index.html     # Frontend (HTML + CSS + JS in one file)
├── package.json
└── README.md
```

## How It Works

### Backend (`server.js`)
- **Express** serves the static frontend
- **Socket.io** manages WebSocket connections
- In-memory maps track connected users and room membership

### Socket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `join` | client → server | User joins with a username and room |
| `joined` | server → client | Confirms join, sends room state |
| `send_message` | client → server | User sends a message |
| `new_message` | server → room | Broadcasts a message to a room |
| `user_joined` | server → room | Notifies room of new user |
| `user_left` | server → room | Notifies room of disconnect |
| `typing_start` | client → server | User started typing |
| `typing_stop` | client → server | User stopped typing |
| `user_typing` | server → room | Broadcasts typing status |
| `switch_room` | client → server | User changes room |
| `room_list` | server → all | Updated room member counts |

## Tech Stack

- **Node.js** — JavaScript runtime
- **Express.js** — HTTP server & static file serving
- **Socket.io** — Real-time bidirectional communication
- **HTML / CSS / Vanilla JS** — Frontend (no framework needed)
