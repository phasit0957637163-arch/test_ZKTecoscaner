const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'hr_system.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    initDb();
  }
});

function initDb() {
  db.serialize(() => {
    // Employees Table
    db.run(`CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      emp_id TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      department TEXT,
      position TEXT,
      base_salary REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Attendance Table
    db.run(`CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      emp_id TEXT NOT NULL,
      scan_time DATETIME NOT NULL,
      scan_type TEXT, -- 'in' or 'out'
      FOREIGN KEY (emp_id) REFERENCES employees(emp_id)
    )`);

    // Leaves Table
    db.run(`CREATE TABLE IF NOT EXISTS leaves (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      emp_id TEXT NOT NULL,
      leave_type TEXT NOT NULL,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
      reason TEXT,
      FOREIGN KEY (emp_id) REFERENCES employees(emp_id)
    )`);

    console.log('Database tables initialized.');
  });
}

module.exports = db;
