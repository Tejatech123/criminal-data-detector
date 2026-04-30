const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { initDatabase } = require('./database');

const app = express();
const PORT = process.env.PORT || 5001;
const IS_PROD = process.env.NODE_ENV === 'production';

// In dev: allow CRA dev server. In prod: same origin, no CORS needed.
if (!IS_PROD) {
  app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded photos — path is configurable for cloud persistent volumes
const uploadsDir = process.env.UPLOADS_DIR || path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

initDatabase();

app.use('/api/auth', require('./routes/auth'));
app.use('/api/criminals', require('./routes/criminals'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Criminal Data Detector API is running' });
});

// In production: serve the compiled React app for every non-API route
if (IS_PROD) {
  const buildPath = path.join(__dirname, '../frontend/build');
  app.use(express.static(buildPath));
  app.get('*', (req, res) => res.sendFile(path.join(buildPath, 'index.html')));
}

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Criminal Data Detector running on http://localhost:${PORT}`);
});
