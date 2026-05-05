const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

// ─── App Setup ────────────────────────────────────────────────────────────────
const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Serve static frontend files from /public
app.use(express.static(__dirname));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

// ─── In-Memory State ──────────────────────────────────────────────────────────
// Map of socket.id → { username, room }
const users = new Map();

// Map of roomName → Set of usernames
const rooms = new Map();
rooms.set("General", new Set());
rooms.set("Tech Talk", new Set());
rooms.set("Random", new Set());

// ─── Helper Functions ─────────────────────────────────────────────────────────
function getRoomList() {
  return Array.from(rooms.entries()).map(([name, members]) => ({
    name,
    count: members.size,
  }));
}

function getUsersInRoom(room) {
  return Array.from(rooms.get(room) || []);
}

function timestamp() {
  return new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ─── Socket.io Events ─────────────────────────────────────────────────────────
io.on("connection", (socket) => {
  console.log(`🔌 Socket connected: ${socket.id}`);

  // ── Join with username ──────────────────────────────────────────────────────
  socket.on("join", ({ username, room }) => {
    // Validate inputs
    if (!username || !username.trim()) return;
    if (!rooms.has(room)) return;

    username = username.trim().substring(0, 20);

    // Store user info
    users.set(socket.id, { username, room });

    // Add to room
    socket.join(room);
    rooms.get(room).add(username);

    console.log(`👤 ${username} joined room: ${room}`);

    // Confirm join to the user
    socket.emit("joined", {
      username,
      room,
      users: getUsersInRoom(room),
      timestamp: timestamp(),
    });

    // Notify everyone in the room
    socket.to(room).emit("user_joined", {
      username,
      users: getUsersInRoom(room),
      timestamp: timestamp(),
    });

    // Update room list for all clients
    io.emit("room_list", getRoomList());
  });

  // ── Send Message ────────────────────────────────────────────────────────────
  socket.on("send_message", ({ text }) => {
    const user = users.get(socket.id);
    if (!user) return;
    if (!text || !text.trim()) return;

    const message = {
      id: Date.now(),
      username: user.username,
      text: text.trim().substring(0, 500),
      room: user.room,
      timestamp: timestamp(),
    };

    // Broadcast to everyone in the room (including sender)
    io.to(user.room).emit("new_message", message);
    console.log(`💬 [${user.room}] ${user.username}: ${message.text}`);
  });

  // ── Typing Indicator ────────────────────────────────────────────────────────
  socket.on("typing_start", () => {
    const user = users.get(socket.id);
    if (!user) return;
    socket.to(user.room).emit("user_typing", { username: user.username });
  });

  socket.on("typing_stop", () => {
    const user = users.get(socket.id);
    if (!user) return;
    socket.to(user.room).emit("user_stop_typing", { username: user.username });
  });

  // ── Switch Room ─────────────────────────────────────────────────────────────
  socket.on("switch_room", ({ room }) => {
    const user = users.get(socket.id);
    if (!user || !rooms.has(room)) return;

    const oldRoom = user.room;

    // Leave old room
    socket.leave(oldRoom);
    rooms.get(oldRoom).delete(user.username);
    socket.to(oldRoom).emit("user_left", {
      username: user.username,
      users: getUsersInRoom(oldRoom),
      timestamp: timestamp(),
    });

    // Join new room
    user.room = room;
    users.set(socket.id, user);
    socket.join(room);
    rooms.get(room).add(user.username);

    socket.emit("joined", {
      username: user.username,
      room,
      users: getUsersInRoom(room),
      timestamp: timestamp(),
    });

    socket.to(room).emit("user_joined", {
      username: user.username,
      users: getUsersInRoom(room),
      timestamp: timestamp(),
    });

    io.emit("room_list", getRoomList());
    console.log(`🔄 ${user.username} switched from ${oldRoom} → ${room}`);
  });

  // ── Disconnect ──────────────────────────────────────────────────────────────
  socket.on("disconnect", () => {
    const user = users.get(socket.id);
    if (!user) return;

    const { username, room } = user;
    rooms.get(room)?.delete(username);
    users.delete(socket.id);

    socket.to(room).emit("user_left", {
      username,
      users: getUsersInRoom(room),
      timestamp: timestamp(),
    });

    io.emit("room_list", getRoomList());
    console.log(`❌ ${username} disconnected`);
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
server.listen(PORT, () => {
  console.log(`\n🚀 Chat server running at http://localhost:${PORT}\n`);
});
