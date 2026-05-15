const express = require('express');
const cors = require('cors');
const db = require('./db');
const zktecoService = require('./zkteco-service');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// --- Employees API ---
app.get('/api/employees', (req, res) => {
  db.all("SELECT * FROM employees ORDER BY created_at DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ data: rows });
  });
});

app.post('/api/employees', (req, res) => {
  const { emp_id, name, department, position, base_salary } = req.body;
  db.run(
    `INSERT INTO employees (emp_id, name, department, position, base_salary) VALUES (?, ?, ?, ?, ?)`,
    [emp_id, name, department, position, base_salary],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, message: 'Employee added successfully' });
    }
  );
});

app.put('/api/employees/:emp_id', (req, res) => {
  const { name, department, position, base_salary } = req.body;
  db.run(
    `UPDATE employees SET name = ?, department = ?, position = ?, base_salary = ? WHERE emp_id = ?`,
    [name, department, position, base_salary, req.params.emp_id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Employee updated successfully', changes: this.changes });
    }
  );
});

app.delete('/api/employees/:emp_id', (req, res) => {
  db.run(`DELETE FROM employees WHERE emp_id = ?`, [req.params.emp_id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Employee deleted successfully', changes: this.changes });
  });
});

// --- Attendance API ---
app.get('/api/attendance', (req, res) => {
  const query = `
    SELECT a.id, a.emp_id, e.name, a.scan_time, a.scan_type
    FROM attendance a
    LEFT JOIN employees e ON a.emp_id = e.emp_id
    ORDER BY a.scan_time DESC
    LIMIT 500
  `;
  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ data: rows });
  });
});

app.post('/api/attendance/scan', (req, res) => {
  const { emp_id, scan_time, scan_type } = req.body;
  db.run(
    `INSERT INTO attendance (emp_id, scan_time, scan_type) VALUES (?, ?, ?)`,
    [emp_id, scan_time, scan_type || 'in'],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, message: 'Scan logged successfully' });
    }
  );
});

// --- Leaves API ---
app.get('/api/leaves', (req, res) => {
  const query = `
    SELECT l.id, l.emp_id, e.name, l.leave_type, l.start_date, l.end_date, l.status, l.reason
    FROM leaves l
    LEFT JOIN employees e ON l.emp_id = e.emp_id
    ORDER BY l.start_date DESC
  `;
  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ data: rows });
  });
});

app.post('/api/leaves', (req, res) => {
  const { emp_id, leave_type, start_date, end_date, reason } = req.body;
  db.run(
    `INSERT INTO leaves (emp_id, leave_type, start_date, end_date, reason) VALUES (?, ?, ?, ?, ?)`,
    [emp_id, leave_type, start_date, end_date, reason],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, message: 'Leave requested successfully' });
    }
  );
});

app.put('/api/leaves/:id/status', (req, res) => {
  const { status } = req.body;
  db.run(`UPDATE leaves SET status = ? WHERE id = ?`, [status, req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Leave status updated', changes: this.changes });
  });
});

// ======================================
// --- ZKTeco Scanner API ---
// ======================================

// Get current ZKTeco config
app.get('/api/zkteco/config', (req, res) => {
  res.json({ data: zktecoService.getConfig() });
});

// Update ZKTeco config
app.put('/api/zkteco/config', (req, res) => {
  const { ip, port, timeout, inport } = req.body;
  const updated = zktecoService.updateConfig({
    ip: ip || undefined,
    port: port ? parseInt(port) : undefined,
    timeout: timeout ? parseInt(timeout) : undefined,
    inport: inport ? parseInt(inport) : undefined,
  });
  res.json({ data: updated, message: 'Configuration updated' });
});

// Get connection status
app.get('/api/zkteco/status', (req, res) => {
  res.json({ data: zktecoService.getStatus() });
});

// Test connection to device
app.post('/api/zkteco/test', async (req, res) => {
  try {
    const result = await zktecoService.testConnection();
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Sync attendance from device
app.post('/api/zkteco/sync', async (req, res) => {
  try {
    const result = await zktecoService.syncAttendance();
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- Dashboard Stats API ---
app.get('/api/dashboard/stats', (req, res) => {
  const today = new Date().toISOString().split('T')[0];

  const queries = {
    totalEmployees: `SELECT COUNT(*) as count FROM employees`,
    presentToday: `SELECT COUNT(DISTINCT emp_id) as count FROM attendance WHERE date(scan_time) = date('now')`,
    lateToday: `SELECT COUNT(DISTINCT emp_id) as count FROM attendance WHERE date(scan_time) = date('now') AND time(scan_time) > '09:00:00' AND scan_type = 'in'`,
    onLeave: `SELECT COUNT(*) as count FROM leaves WHERE status = 'approved' AND date('now') BETWEEN start_date AND end_date`,
    pendingLeaves: `SELECT COUNT(*) as count FROM leaves WHERE status = 'pending'`,
  };

  const stats = {};
  let completed = 0;
  const totalQueries = Object.keys(queries).length;

  Object.entries(queries).forEach(([key, query]) => {
    db.get(query, [], (err, row) => {
      stats[key] = err ? 0 : row.count;
      completed++;
      if (completed === totalQueries) {
        // Also get ZKTeco status
        stats.zktecoStatus = zktecoService.getStatus();
        res.json({ data: stats });
      }
    });
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
