const socket = io();

let username = '';
let typingTimer;

// DOM Elements
const loginScreen = document.getElementById('login-screen');
const chatScreen = document.getElementById('chat-screen');
const usernameInput = document.getElementById('username-input');
const joinBtn = document.getElementById('join-btn');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');
const messagesDiv = document.getElementById('messages');
const usersList = document.getElementById('users-list');
const currentUserSpan = document.getElementById('current-user');
const typingIndicator = document.getElementById('typing-indicator');

// Load chat history from localStorage
function loadChatHistory() {
  const history = localStorage.getItem('chatHistory');
  if (history) {
    const messages = JSON.parse(history);
    messages.forEach(msg => {
      if (msg.type === 'message') {
        displayMessage(msg.data);
      } else if (msg.type === 'system') {
        addSystemMessage(msg.text);
      }
    });
  }
}

// Save message to localStorage
function saveToHistory(type, data) {
  const history = JSON.parse(localStorage.getItem('chatHistory') || '[]');
  history.push({ type, data, timestamp: Date.now() });
  // Keep only last 100 messages
  if (history.length > 100) {
    history.shift();
  }
  localStorage.setItem('chatHistory', JSON.stringify(history));
}

// Clear chat history
function clearChatHistory() {
  localStorage.removeItem('chatHistory');
  messagesDiv.innerHTML = '';
}

// Join chat
joinBtn.addEventListener('click', joinChat);
usernameInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') joinChat();
});

function joinChat() {
  username = usernameInput.value.trim();
  if (username) {
    socket.emit('join', username);
    loginScreen.classList.add('hidden');
    chatScreen.classList.remove('hidden');
    currentUserSpan.textContent = username;
    loadChatHistory();
    messageInput.focus();
  }
}

// Send message
sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') sendMessage();
});

function sendMessage() {
  const message = messageInput.value.trim();
  if (message) {
    socket.emit('send-message', { message });
    messageInput.value = '';
    socket.emit('stop-typing');
  }
}

// Typing indicator
messageInput.addEventListener('input', () => {
  socket.emit('typing');
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => {
    socket.emit('stop-typing');
  }, 1000);
});

// Display message function
function displayMessage(data) {
  const messageDiv = document.createElement('div');
  messageDiv.className = data.username === username ? 'message own' : 'message other';
  messageDiv.innerHTML = `
    <div class="message-header">
      <strong>${data.username}</strong>
      <span>${data.timestamp}</span>
    </div>
    <div class="message-text">${data.message}</div>
  `;
  messagesDiv.appendChild(messageDiv);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// Socket event listeners
socket.on('receive-message', (data) => {
  displayMessage(data);
  saveToHistory('message', data);
});

socket.on('user-connected', (user) => {
  const text = `${user} joined the chat`;
  addSystemMessage(text);
  saveToHistory('system', text);
});

socket.on('user-disconnected', (user) => {
  const text = `${user} left the chat`;
  addSystemMessage(text);
  saveToHistory('system', text);
});

socket.on('update-users', (users) => {
  usersList.innerHTML = '';
  users.forEach(user => {
    const li = document.createElement('li');
    li.textContent = user;
    usersList.appendChild(li);
  });
});

socket.on('user-typing', (user) => {
  typingIndicator.textContent = `${user} is typing...`;
  typingIndicator.classList.remove('hidden');
});

socket.on('user-stop-typing', () => {
  typingIndicator.classList.add('hidden');
});

function addSystemMessage(text) {
  const messageDiv = document.createElement('div');
  messageDiv.className = 'system-message';
  messageDiv.textContent = text;
  messagesDiv.appendChild(messageDiv);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// Add clear history button functionality (optional)
window.clearHistory = clearChatHistory;
