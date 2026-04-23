require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const mongoose = require('mongoose');

// ─── App Setup ───────────────────────────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:3001'] }));
app.use(express.json());

// ─── MongoDB Connection ───────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('MONGO_URI is not set in your .env file. Please add it and restart.');
  process.exit(1);
}

mongoose
  .connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB Atlas'))
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

// ─── Mongoose Schemas & Models ────────────────────────────────────────────────

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
});

const warUpdateSchema = new mongoose.Schema({
  id: { type: String, default: () => crypto.randomUUID() },
  message: { type: String, required: true },
  author: { type: String, required: true },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const WarUpdate = mongoose.model('WarUpdate', warUpdateSchema, 'war_updates');

// ─── Session Store (in-memory, same as before) ───────────────────────────────
const sessions = new Map();

function createSession(user) {
  const token = crypto.randomUUID();
  sessions.set(token, { email: user.email, role: user.role });
  return token;
}

// ─── Auth Middleware ──────────────────────────────────────────────────────────
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';

  if (token && sessions.has(token)) {
    req.user = sessions.get(token);
    req.token = token;
    return next();
  }

  if (authHeader.startsWith('Basic ')) {
    try {
      const base64Credentials = authHeader.slice(6).trim();
      const decoded = Buffer.from(base64Credentials, 'base64').toString('utf-8');
      const separatorIndex = decoded.indexOf(':');

      if (separatorIndex > -1) {
        const email = decoded.slice(0, separatorIndex).trim().toLowerCase();
        const password = decoded.slice(separatorIndex + 1);

        return User.findOne({ email, password })
          .then((matchedUser) => {
            if (matchedUser) {
              req.user = { email: matchedUser.email, role: matchedUser.role };
              return next();
            }
            return res.status(401).json({ error: 'Unauthorized' });
          })
          .catch(() => res.status(401).json({ error: 'Unauthorized' }));
      }
    } catch (error) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  }

  return res.status(401).json({ error: 'Unauthorized' });
}

// ─── Routes ───────────────────────────────────────────────────────────────────

// Health check
app.get('/api/health', (_req, res) => {
  const dbState = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.json({ ok: true, db: dbState });
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    const matchedUser = await User.findOne({ email, password });

    if (!matchedUser) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = createSession(matchedUser);
    return res.json({
      token,
      user: { email: matchedUser.email, role: matchedUser.role },
    });
  } catch (err) {
    console.error('Login error:', err.message);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

// Signup
app.post('/api/auth/signup', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const alreadyExists = await User.findOne({ email });
    if (alreadyExists) {
      return res.status(409).json({ error: 'This email already exists. Please sign in.' });
    }

    await User.create({ email, password, role: 'user' });
    return res.status(201).json({ message: 'Account created. You can sign in now.' });
  } catch (err) {
    console.error('Signup error:', err.message);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

// Get war updates (newest first)
app.get('/api/war-updates', async (_req, res) => {
  try {
    const updates = await WarUpdate.find({}).sort({ createdAt: -1 }).lean();
    const sanitized = updates.map((item) => ({
      id: item.id,
      message: item.message,
      author: item.author,
    }));
    return res.json({ updates: sanitized });
  } catch (err) {
    console.error('Fetch war-updates error:', err.message);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

// Post a new war update (admin only)
app.post('/api/war-updates', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can post war updates.' });
    }

    const message = String(req.body?.message || '').trim();
    if (!message) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const update = await WarUpdate.create({
      id: crypto.randomUUID(),
      message,
      author: req.user.email,
    });

    return res.status(201).json({
      update: {
        id: update.id,
        message: update.message,
        author: update.author,
      },
    });
  } catch (err) {
    console.error('Post war-update error:', err.message);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀  War update API running on http://localhost:${PORT}`);
});
