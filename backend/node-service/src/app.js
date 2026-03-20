const express      = require('express');
const cors         = require('cors');
const cookieParser = require('cookie-parser');
const passport     = require('passport');
require('dotenv').config();

require('./controllers/googleAuthController'); // registers Google strategy

const authRoutes  = require('./routes/authRoutes');
const groupRoutes = require('./routes/groupRoutes');
const roastRoutes = require('./routes/roastRoutes');
const diagnostics = require('./routes/diagnosticsRoute');
const { globalLimiter } = require('./middleware/rateLimiter');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());
app.use('/uploads', express.static('uploads'));
app.use('/api', globalLimiter);

app.use('/api/auth',        authRoutes);
app.use('/api/groups',      groupRoutes);
app.use('/api/roasts',      roastRoutes);
app.use('/api/diagnostics', diagnostics); // remove in production

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ message: 'Something went wrong.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀  RoastMoi backend running on port ${PORT}`));