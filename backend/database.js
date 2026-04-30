const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

// Allow cloud deployments to point SQLite at a persistent volume
const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, 'criminal_detector.db');
const db = new sqlite3.Database(DB_PATH);

const initDatabase = () => {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS criminals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        age INTEGER,
        crime_type TEXT NOT NULL,
        location TEXT NOT NULL,
        status TEXT NOT NULL,
        photo_url TEXT,
        submitted_by TEXT DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Migration: add submitted_by to existing databases that pre-date this column
    db.run(`ALTER TABLE criminals ADD COLUMN submitted_by TEXT DEFAULT NULL`, () => {});

    const adminEmail = 'admin@criminaldetector.com';
    const adminPassword = 'Admin@123';

    db.get('SELECT * FROM users WHERE email = ?', [adminEmail], (err, row) => {
      if (!row) {
        const hashedPassword = bcrypt.hashSync(adminPassword, 10);
        db.run(
          'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
          [adminEmail, hashedPassword, 'admin'],
          (err) => {
            if (!err) {
              console.log('\n╔══════════════════════════════════════════╗');
              console.log('║         DEFAULT ADMIN CREDENTIALS         ║');
              console.log('╠══════════════════════════════════════════╣');
              console.log(`║  Email    : ${adminEmail}  ║`);
              console.log(`║  Password : ${adminPassword}                       ║`);
              console.log('╚══════════════════════════════════════════╝\n');
            }
          }
        );
      }
    });

    const uploadsDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir);
    }
  });
};

module.exports = { db, initDatabase };
