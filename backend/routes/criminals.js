const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { db } = require('../database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const uploadsDir = process.env.UPLOADS_DIR || path.join(__dirname, '../uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'criminal-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) cb(null, true);
    else cb(new Error('Only image files are allowed (jpg, png, gif, webp).'));
  },
});

router.get('/', authenticateToken, (req, res) => {
  const { name, crime_type, status } = req.query;
  let query = 'SELECT * FROM criminals WHERE 1=1';
  const params = [];

  if (name && name.trim()) {
    query += ' AND name LIKE ?';
    params.push(`%${name.trim()}%`);
  }
  if (crime_type && crime_type !== 'All') {
    query += ' AND crime_type = ?';
    params.push(crime_type);
  }
  if (status && status !== 'All') {
    query += ' AND status = ?';
    params.push(status);
  }

  query += ' ORDER BY created_at DESC';

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error.' });
    res.json(rows);
  });
});

router.get('/:id', authenticateToken, (req, res) => {
  db.get('SELECT * FROM criminals WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: 'Database error.' });
    if (!row) return res.status(404).json({ error: 'Record not found.' });
    res.json(row);
  });
});

// Any authenticated user can submit a record; submitted_by is stamped from their JWT
router.post('/', authenticateToken, upload.single('photo'), (req, res) => {
  const { name, age, crime_type, location, status } = req.body;
  const photo_url = req.file ? `/uploads/${req.file.filename}` : null;
  const submitted_by = req.user.email;

  if (!name || !crime_type || !location || !status) {
    return res.status(400).json({ error: 'Name, crime type, location, and status are required.' });
  }

  const validCrimeTypes = ['Theft', 'Fraud', 'Assault', 'Cybercrime', 'Other'];
  const validStatuses = ['Wanted', 'Arrested', 'Under Investigation'];

  if (!validCrimeTypes.includes(crime_type)) {
    return res.status(400).json({ error: 'Invalid crime type.' });
  }
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  db.run(
    'INSERT INTO criminals (name, age, crime_type, location, status, photo_url, submitted_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [name.trim(), age ? parseInt(age) : null, crime_type, location.trim(), status, photo_url, submitted_by],
    function (err) {
      if (err) return res.status(500).json({ error: 'Database error.' });

      db.get('SELECT * FROM criminals WHERE id = ?', [this.lastID], (err, row) => {
        if (err) return res.status(500).json({ error: 'Database error.' });
        res.status(201).json(row);
      });
    }
  );
});

router.put('/:id', authenticateToken, requireAdmin, upload.single('photo'), (req, res) => {
  const { name, age, crime_type, location, status } = req.body;

  db.get('SELECT * FROM criminals WHERE id = ?', [req.params.id], (err, existing) => {
    if (err) return res.status(500).json({ error: 'Database error.' });
    if (!existing) return res.status(404).json({ error: 'Record not found.' });

    let photo_url = existing.photo_url;
    if (req.file) {
      photo_url = `/uploads/${req.file.filename}`;
      if (existing.photo_url) {
        const oldPath = path.join(__dirname, '..', existing.photo_url);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
    }

    db.run(
      'UPDATE criminals SET name=?, age=?, crime_type=?, location=?, status=?, photo_url=? WHERE id=?',
      [
        name ? name.trim() : existing.name,
        age ? parseInt(age) : existing.age,
        crime_type || existing.crime_type,
        location ? location.trim() : existing.location,
        status || existing.status,
        photo_url,
        req.params.id,
      ],
      function (err) {
        if (err) return res.status(500).json({ error: 'Database error.' });

        db.get('SELECT * FROM criminals WHERE id = ?', [req.params.id], (err, row) => {
          if (err) return res.status(500).json({ error: 'Database error.' });
          res.json(row);
        });
      }
    );
  });
});

router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  db.get('SELECT * FROM criminals WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: 'Database error.' });
    if (!row) return res.status(404).json({ error: 'Record not found.' });

    if (row.photo_url) {
      const photoPath = path.join(__dirname, '..', row.photo_url);
      if (fs.existsSync(photoPath)) fs.unlinkSync(photoPath);
    }

    db.run('DELETE FROM criminals WHERE id = ?', [req.params.id], function (err) {
      if (err) return res.status(500).json({ error: 'Database error.' });
      res.json({ message: 'Criminal record deleted successfully.' });
    });
  });
});

module.exports = router;
