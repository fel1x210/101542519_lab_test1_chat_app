# COMP 3133 Lab Test 1 - Real-Time Chat Application

**Student ID: 101542519**
**Name:** Nguyen Minh Triet Luu
**Course:** COMP 3133 - Web Development

## 📸 Application Screenshots

### 1. Signup Page
![Signup Page](Screenshots/signup.png)
**Description:** The user registration page where new users can create an account. Features include:
- Username, first name, last name, and password fields
- Password confirmation validation
- Bootstrap-styled responsive form
- Real-time error messages for validation failures

### 2. Login Page
![Login Page](Screenshots/login.png)
**Description:** The authentication page for existing users. Includes:
- Username and password input fields
- Session management using localStorage
- Automatic redirect to chat after successful login
- Error handling for invalid credentials

### 3. Chat Interface - Room Selection
![Chat Interface](Screenshots/chat-interface.png)
**Description:** The main chat application interface showing room selection. Features:
- Sidebar with predefined chat rooms (DevOps, Cloud Computing, COVID-19, Sports, NodeJS)
- Online users list for the current room
- User profile information in the header
- Room join/leave functionality
- Logout option

### 4. Active Room Chat
![Room Chat](Screenshots/room-chat.png)
**Description:** An active chat room showing real-time messaging. Demonstrates:
- Message history loaded from MongoDB
- Real-time message delivery using Socket.io
- Typing indicators ("User is typing...")
- Message timestamps
- User identification for each message

### 5. Private Messaging
![Private Message](Screenshots/private-message.png)
**Description:** Private messaging interface between two users. Shows:
- Private message indicator (🔒 Private)
- Direct messaging between specific users
- Messages stored separately in MongoDB
- Visual distinction from group messages

## 🚀 Quick Start

1. **Install dependencies:** `npm install`
2. **Start server:** `npm start`
3. **Open browser:** Navigate to `http://localhost:3000`
4. **Sign up:** Create a new account at `/signup.html`
5. **Login:** Access the chat at `/login.html`
6. **Join a room:** Click any room button to start chatting

## 📋 Features Implemented

✅ User authentication (signup/login)  
✅ Room-based messaging (5 predefined rooms)  
✅ Real-time chat with Socket.io  
✅ Private messaging between users  
✅ Message persistence in MongoDB  
✅ Typing indicators  
✅ Online users list  
✅ Session management  
✅ Responsive design  

---


