const express  = require('express');
const cors     = require('cors');
const path     = require('path');
require('dotenv').config();

const studentRoutes = require('./routes/students');
const resultRoutes  = require('./routes/results');
const subjectRoutes = require('./routes/subjects');

const app  = express();
const PORT = process.env.PORT || 5001;

// ─── Middleware ────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// ─── API Routes ───────────────────────────────────────────────────────────
app.use('/api/students', studentRoutes);
app.use('/api/results',  resultRoutes);
app.use('/api/subjects', subjectRoutes);

// ─── Health check ─────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success  : true,
    message  : 'Student Result Management API is running.',
    timestamp: new Date(),
  });
});

// ─── Frontend fallback ────────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ─── Global error handler ─────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[Unhandled Error]', err);
  res.status(500).json({ success: false, message: 'An unexpected error occurred.' });
});

app.listen(PORT, () => {
  console.log(`\n🎓  Student Result Management API running on http://localhost:${PORT}`);
  console.log(`📋  API Health: http://localhost:${PORT}/api/health\n`);
});
