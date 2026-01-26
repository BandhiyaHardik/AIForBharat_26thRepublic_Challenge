import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';

const app = express();
const PORT = process.env.PORT || 4000;

const dataDir = path.resolve('server/data');
const uploadsDir = path.join(dataDir, 'uploads');
const profilePath = path.join(dataDir, 'profile.json');
const usersPath = path.join(dataDir, 'users.json');
const sessionsPath = path.join(dataDir, 'sessions.json');

fs.mkdirSync(uploadsDir, { recursive: true });

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (_, __, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname) || '.png';
    const safeName = file.originalname
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 40);
    cb(null, `${safeName || 'profile-photo'}-${timestamp}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

const readJson = (filePath, fallback) => {
  try {
    if (!fs.existsSync(filePath)) {
      return fallback;
    }
    const content = fs.readFileSync(filePath, 'utf8');
    return content ? JSON.parse(content) : fallback;
  } catch (error) {
    console.error(`Failed to read ${filePath}:`, error);
    return fallback;
  }
};

const writeJson = (filePath, data) => {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error(`Failed to write ${filePath}:`, error);
  }
};

const safeUser = (user) => {
  if (!user) {
    return null;
  }
  const { passwordHash, ...rest } = user;
  return rest;
};

const createSession = (userId) => {
  const sessions = readJson(sessionsPath, []);
  const session = {
    token: crypto.randomUUID(),
    userId,
    createdAt: new Date().toISOString()
  };
  sessions.push(session);
  writeJson(sessionsPath, sessions.slice(-50));
  return session;
};

const findUserByEmail = (email) => {
  const users = readJson(usersPath, []);
  const index = users.findIndex((user) => user.email === email);
  return { users, index };
};

const ensureProfile = () => {
  const fallback = {
    name: 'Mahendra Patel',
    initials: 'MP',
    location: 'Sanand, Ahmedabad · Gujarat',
    tags: ['Premium cotton partner', 'Viksit Bharat cohort', 'MSP aware farmer'],
    revenue: 820000,
    rating: 4.7,
    aiReliability: 92,
    contact: [
      'Mobile: +91 98765 43210',
      'WhatsApp: Same as mobile',
      'Preferred language: Gujarati, Hindi',
      'Email: mahendra.patel@mandi-mitra.in'
    ],
    operations: [
      'Fleet: 1 owned mini-truck, 2 partner vehicles',
      'Cold storage tie-up: Yes (Satyam Warehousing)',
      'Digital payments: Enabled (UPI & ONDC)',
      'Insurance: Crop and transit coverage active'
    ],
    insights: [
      'Cotton grade A yields 12% above district average this season',
      'AI suggests selling in Kalupur for best profit 4 out of last 6 trips',
      'Evening slots at Naroda performed best in festive quarter'
    ],
    goals: [
      'Expand to premium turmeric trade by July',
      'Adopt IoT moisture sensors across 4 acres',
      'Enroll in MSP awareness workshop (March 2026)'
    ],
    photoUrl: null,
    updatedAt: new Date().toISOString()
  };

  const current = readJson(profilePath, null);
  if (!current) {
    writeJson(profilePath, fallback);
    return fallback;
  }
  return current;
};

app.get('/api/profile', (_, res) => {
  const profile = ensureProfile();
  res.json(profile);
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/api/profile', (req, res) => {
  const existing = ensureProfile();
  const payload = req.body ?? {};

  const updated = {
    ...existing,
    ...payload,
    tags: Array.isArray(payload.tags) ? payload.tags : existing.tags,
    contact: Array.isArray(payload.contact) ? payload.contact : existing.contact,
    operations: Array.isArray(payload.operations) ? payload.operations : existing.operations,
    insights: Array.isArray(payload.insights) ? payload.insights : existing.insights,
    goals: Array.isArray(payload.goals) ? payload.goals : existing.goals,
    updatedAt: new Date().toISOString()
  };

  writeJson(profilePath, updated);
  res.json({ success: true, profile: updated });
});

app.post('/api/profile/photo', upload.single('photo'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Photo file is required' });
  }

  const profile = ensureProfile();
  const relativePath = `/uploads/${req.file.filename}`;
  const updated = {
    ...profile,
    photoUrl: relativePath,
    updatedAt: new Date().toISOString()
  };

  writeJson(profilePath, updated);
  res.json({ success: true, profile: updated });
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, message: 'Photo exceeds 5MB limit' });
    }
    return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
  }

  console.error('Unexpected server error:', err);
  return res.status(500).json({ success: false, message: 'Internal server error' });
});

app.post('/api/auth/signup', (req, res) => {
  const { email, password, name } = req.body ?? {};
  if (!email || !password || !name) {
    return res.status(400).json({ success: false, message: 'Name, email and password are required' });
  }

  const { users, index } = findUserByEmail(email);
  if (index !== -1 && users[index].provider === 'local') {
    return res.status(409).json({ success: false, message: 'Account already exists. Please sign in.' });
  }

  const now = new Date().toISOString();
  const user = {
    id: crypto.randomUUID(),
    email,
    name,
    provider: 'local',
    passwordHash: bcrypt.hashSync(password, 10),
    createdAt: now,
    lastLogin: now
  };

  if (index === -1) {
    users.push(user);
  } else {
    users[index] = user;
  }

  writeJson(usersPath, users);
  const session = createSession(user.id);
  res.json({ success: true, user: safeUser(user), token: session.token });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const { users, index } = findUserByEmail(email);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Account not found. Please sign up.' });
  }

  const user = users[index];
  if (user.provider && user.provider !== 'local') {
    return res.status(400).json({ success: false, message: `Use ${user.provider} login for this account.` });
  }

  if (!user.passwordHash) {
    user.passwordHash = bcrypt.hashSync(password, 10);
  } else if (!bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  user.provider = 'local';
  user.lastLogin = new Date().toISOString();
  users[index] = user;
  writeJson(usersPath, users);

  const session = createSession(user.id);
  res.json({ success: true, user: safeUser(user), token: session.token });
});

app.post('/api/auth/oauth', (req, res) => {
  const { provider, email, name } = req.body ?? {};
  if (!provider || !email) {
    return res.status(400).json({ success: false, message: 'Provider and email are required' });
  }

  const { users, index } = findUserByEmail(email);
  const now = new Date().toISOString();

  let user;
  if (index === -1) {
    user = {
      id: crypto.randomUUID(),
      email,
      name: name || email.split('@')[0],
      provider,
      createdAt: now,
      lastLogin: now
    };
    users.push(user);
  } else {
    user = users[index];
    user.provider = provider;
    user.name = name || user.name;
    user.lastLogin = now;
    users[index] = user;
  }

  writeJson(usersPath, users);
  const session = createSession(user.id);
  res.json({ success: true, user: safeUser(user), token: session.token });
});

app.get('/api/auth/session', (_req, res) => {
  const sessions = readJson(sessionsPath, []);
  if (!sessions.length) {
    return res.json({ authenticated: false });
  }

  const latest = sessions[sessions.length - 1];
  const users = readJson(usersPath, []);
  const user = users.find((item) => item.id === latest.userId);

  if (!user) {
    return res.json({ authenticated: false });
  }

  res.json({ authenticated: true, user: safeUser(user), token: latest.token });
});

app.listen(PORT, () => {
  console.log(`Mandi-Mitra API server listening on http://localhost:${PORT}`);
});
