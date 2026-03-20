const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const groupRoutes = require('./routes/groupRoutes');
const roastRoutes = require('./routes/roastRoutes');
const { globalLimiter } = require('./middleware/rateLimiter');

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:5173', 
  credentials: true 
}));
app.use(cookieParser());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Security: Apply global rate limiting to all requests
app.use('/api', globalLimiter);

// Routes
app.use('/api/auth', authRoutes); // authLimiter is applied inside authRoutes or here
app.use('/api/groups', groupRoutes);
app.use('/api/roasts', roastRoutes);

origin: ['http://localhost:5173', 'https://accounts.google.com']

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Secure Node Brain running on port ${PORT}`));