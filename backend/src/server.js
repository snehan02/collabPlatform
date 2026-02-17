require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const WebSocket = require('ws');

const authRoutes = require('./routes/auth');
const boardRoutes = require('./routes/boards');
const taskRoutes = require('./routes/tasks');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Middleware
app.use(cors());
app.use(express.json());

// WebSocket Setup
const clients = new Map(); // boardId -> Set of ws clients

wss.on('connection', (ws) => {
    console.log('New WebSocket connection');

    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            if (data.type === 'JOIN_BOARD') {
                const { boardId } = data;
                if (!clients.has(boardId)) {
                    clients.set(boardId, new Set());
                }
                clients.get(boardId).add(ws);
                ws.boardId = boardId; // Store boardId on ws object
                console.log(`Client joined board: ${boardId}`);
            }
        } catch (e) {
            console.error('WS Error:', e);
        }
    });

    ws.on('close', () => {
        if (ws.boardId && clients.has(ws.boardId)) {
            clients.get(ws.boardId).delete(ws);
            if (clients.get(ws.boardId).size === 0) {
                clients.delete(ws.boardId);
            }
        }
        console.log('Client disconnected');
    });
});

// Broadcast function to be used in controllers
const broadcast = (boardId, type, payload) => {
    if (clients.has(boardId)) {
        const message = JSON.stringify({ type, payload });
        clients.get(boardId).forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        });
    }
    // Also broadcast to the boardId room if using something like socket.io, 
    // but here we manually manage the sets.
};

// Make broadcast available in request
app.use((req, res, next) => {
    req.broadcast = broadcast;
    next();
});

// Database Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/collaboration-platform')
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/boards', boardRoutes);
app.use('/api/lists', require('./routes/lists')); // New List Routes
app.use('/api/tasks', taskRoutes);
app.use('/api/activity', require('./routes/activity')); // New Activity Routes

app.get('/', (req, res) => {
    res.send('Collaboration Platform API Running');
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
