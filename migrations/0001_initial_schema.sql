-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT, -- In a real app, store hashed passwords
  name TEXT,
  grade INTEGER, -- 1, 2, 3
  role TEXT DEFAULT 'student', -- 'student', 'admin' (Inssa)
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Events table
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  start_date DATETIME NOT NULL,
  end_date DATETIME,
  type TEXT NOT NULL, -- 'common', 'grade', 'personal'
  target_grade INTEGER, -- 1, 2, 3 (relevant if type='grade')
  user_id INTEGER, -- relevant if type='personal' or creator of official event
  description TEXT,
  is_official BOOLEAN DEFAULT 0, -- 1 if created by Inssa/Admin
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_events_start_date ON events(start_date);
CREATE INDEX IF NOT EXISTS idx_events_user_id ON events(user_id);
CREATE INDEX IF NOT EXISTS idx_events_type ON events(type);
