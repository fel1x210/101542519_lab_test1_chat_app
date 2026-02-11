const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
const path = require('path');

const User = require('./models/User');
const GroupMessage = require('./models/GroupMessage');
const PrivateMessage = require('./models/PrivateMessage');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'view')));

// MongoDB Connection
const MONGO_URI = 'mongodb+srv://luunguyenminhtriet021025_db_user:felixdamagic021025!@labtest01.ahdirt9.mongodb.net/chatapp?appName=Labtest01';

mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => console.error('❌ MongoDB connection error:', err));

// Signup
app.post('/api/signup', async (req, res) => {
    try {
        const { username, firstname, lastname, password } = req.body;

        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(400).json({ error: 'Username already exists' });
        }

        const user = new User({ username, firstname, lastname, password });
        await user.save();
        res.status(201).json({ message: 'User created successfully', username: user.username });
    } catch (err) {
        console.error('Signup error:', err);
        if (err.name === 'ValidationError') {
            const messages = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ error: messages.join(', ') });
        }
        if (err.code === 11000) {
            return res.status(400).json({ error: 'Username already exists' });
        }
        res.status(500).json({ error: 'Server error: ' + err.message });
    }
});

// Login
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        res.json({
            message: 'Login successful',
            username: user.username,
            firstname: user.firstname,
            lastname: user.lastname
        });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Serve pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'view', 'login.html'));
});

app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'view', 'signup.html'));
});

app.get('/chat', (req, res) => {
    res.sendFile(path.join(__dirname, 'view', 'chat.html'));
});


// Track online users: { socketId: { username, room } }
const onlineUsers = {};

io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.id}`);

    // Join Room
    socket.on('joinRoom', async ({ username, room }) => {
        socket.join(room);
        onlineUsers[socket.id] = { username, room };

        // Send previous messages for this room
        try {
            const messages = await GroupMessage.find({ room }).sort({ _id: 1 }).limit(100);
            socket.emit('roomHistory', messages);
        } catch (err) {
            console.error('Error fetching room history:', err);
        }

        // Notify room
        socket.to(room).emit('message', {
            from_user: 'System',
            message: `${username} has joined the room`,
            date_sent: new Date().toLocaleString()
        });

        // Send updated user list for the room
        const usersInRoom = Object.values(onlineUsers).filter(u => u.room === room).map(u => u.username);
        io.to(room).emit('roomUsers', usersInRoom);
    });

    // Leave Room
    socket.on('leaveRoom', () => {
        const user = onlineUsers[socket.id];
        if (user) {
            socket.leave(user.room);
            socket.to(user.room).emit('message', {
                from_user: 'System',
                message: `${user.username} has left the room`,
                date_sent: new Date().toLocaleString()
            });

            const room = user.room;
            delete onlineUsers[socket.id];

            // Send updated user list
            const usersInRoom = Object.values(onlineUsers).filter(u => u.room === room).map(u => u.username);
            io.to(room).emit('roomUsers', usersInRoom);
        }
    });

    // Group Message
    socket.on('chatMessage', async ({ from_user, room, message }) => {
        try {
            const msg = new GroupMessage({ from_user, room, message });
            await msg.save();

            io.to(room).emit('message', {
                from_user: msg.from_user,
                message: msg.message,
                date_sent: msg.date_sent
            });
        } catch (err) {
            console.error('Error saving group message:', err);
        }
    });

    // Private Message
    socket.on('privateMessage', async ({ from_user, to_user, message }) => {
        try {
            const msg = new PrivateMessage({ from_user, to_user, message });
            await msg.save();

            // Find the recipient's socket
            const recipientSocketId = Object.keys(onlineUsers).find(
                id => onlineUsers[id].username === to_user
            );

            const msgData = {
                from_user: msg.from_user,
                to_user: msg.to_user,
                message: msg.message,
                date_sent: msg.date_sent
            };

            // Send to recipient
            if (recipientSocketId) {
                io.to(recipientSocketId).emit('privateMessage', msgData);
            }
            // Send back to sender
            socket.emit('privateMessage', msgData);
        } catch (err) {
            console.error('Error saving private message:', err);
        }
    });

    // Typing indicator
    socket.on('typing', ({ username, room }) => {
        socket.to(room).emit('typing', { username });
    });

    socket.on('stopTyping', ({ room }) => {
        socket.to(room).emit('stopTyping');
    });

    // Disconnect
    socket.on('disconnect', () => {
        const user = onlineUsers[socket.id];
        if (user) {
            socket.to(user.room).emit('message', {
                from_user: 'System',
                message: `${user.username} has disconnected`,
                date_sent: new Date().toLocaleString()
            });

            const room = user.room;
            delete onlineUsers[socket.id];

            const usersInRoom = Object.values(onlineUsers).filter(u => u.room === room).map(u => u.username);
            io.to(room).emit('roomUsers', usersInRoom);
        }
        console.log(`❌ User disconnected: ${socket.id}`);
    });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
