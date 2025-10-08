import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, 'boamp.db');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
    initializeDatabase();
  }
});

// Initialize database schema
function initializeDatabase() {
  // Create ao_tracking table
  db.run(`
    CREATE TABLE IF NOT EXISTS ao_tracking (
      idweb TEXT PRIMARY KEY,
      tag TEXT CHECK(tag IN ('new', 'in_progress', 'negative_analysis', 'analyzing', 'won', 'lost')),
      discarded INTEGER DEFAULT 0 CHECK(discarded IN (0, 1)),
      record_data TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error creating ao_tracking table:', err.message);
    } else {
      console.log('ao_tracking table initialized');
    }
  });

  // Create ao_blacklist table
  db.run(`
    CREATE TABLE IF NOT EXISTS ao_blacklist (
      idweb TEXT PRIMARY KEY,
      record_data TEXT NOT NULL,
      deleted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      reason TEXT CHECK(reason IN ('expired', 'manual'))
    )
  `, (err) => {
    if (err) {
      console.error('Error creating ao_blacklist table:', err.message);
    } else {
      console.log('ao_blacklist table initialized');
      createIndexes();
    }
  });
}

// Create indexes for better performance
function createIndexes() {
  db.run('CREATE INDEX IF NOT EXISTS idx_tag ON ao_tracking(tag)');
  db.run('CREATE INDEX IF NOT EXISTS idx_discarded ON ao_tracking(discarded)');
  db.run('CREATE INDEX IF NOT EXISTS idx_blacklist_reason ON ao_blacklist(reason)');
  console.log('Database indexes created');
}

export default db;
