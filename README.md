# Real-Time Chat Application

A real-time chat application built with Node.js, Express.js, and Socket.io.

## Features

✅ **Core Features:**
- Real-time messaging between multiple users
- User connection and disconnection handling
- Live user list showing online users
- Message timestamps
- Clean and responsive UI

✅ **Bonus Features:**
- Username system
- Typing indicators
- Modern chat design
- System notifications (user join/leave)

## Tech Stack

- **Backend:** Node.js, Express.js
- **Real-time Communication:** Socket.io
- **Frontend:** HTML5, CSS3, JavaScript

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd chat-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

4. Open your browser and navigate to:
```
http://localhost:3000
```

## Usage

1. Enter a username on the login screen
2. Click "Join Chat" to enter the chat room
3. Type messages and press Enter or click Send
4. See other users typing in real-time
5. View online users in the sidebar

## Testing

To test real-time functionality:
- Open multiple browser tabs/windows
- Use different usernames in each
- Send messages and observe real-time updates
- Test typing indicators
- Test user join/leave notifications

## Project Structure

```
chat-app/
├── server.js           # Express & Socket.io server
├── package.json        # Dependencies
├── public/
│   ├── index.html     # Main HTML file
│   ├── style.css      # Styling
│   └── app.js         # Client-side JavaScript
└── README.md          # Documentation
```

## Socket Events

**Client → Server:**
- `join` - User joins with username
- `send-message` - Send a chat message
- `typing` - User is typing
- `stop-typing` - User stopped typing

**Server → Client:**
- `receive-message` - Receive chat message
- `user-connected` - New user joined
- `user-disconnected` - User left
- `update-users` - Update online users list
- `user-typing` - Someone is typing
- `user-stop-typing` - Typing stopped

## Team Members

- [Member 1]
- [Member 2]
- [Member 3]

## License

ISC
