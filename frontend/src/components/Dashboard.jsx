import React, { useState, useEffect } from 'react';
import { Users, UserCheck, Clock, AlertTriangle, RefreshCw, Wifi, WifiOff } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000); // Refresh every 15s
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, attendanceRes] = await Promise.all([
        fetch(`${API_BASE}/dashboard/stats`),
        fetch(`${API_BASE}/attendance`),
      ]);
      const statsJson = await statsRes.json();
      const attendanceJson = await attendanceRes.json();
      setStats(statsJson.data);
      setAttendance((attendanceJson.data || []).slice(0, 10));
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: 'Total Employees', value: stats?.totalEmployees || 0, icon: <Users size={24} />, color: 'var(--primary-color)' },
    { title: 'Present Today', value: stats?.presentToday || 0, icon: <UserCheck size={24} />, color: 'var(--success)' },
    { title: 'Late Arrivals', value: stats?.lateToday || 0, icon: <Clock size={24} />, color: 'var(--warning)' },
    { title: 'On Leave', value: stats?.onLeave || 0, icon: <AlertTriangle size={24} />, color: 'var(--danger)' },
  ];

  const formatTime = (timestamp) => {
    if (!timestamp) return '—';
    return new Date(timestamp).toLocaleString('th-TH', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' });
  };

  return (
    <div className="fade-in">
      {/* ZKTeco Status Mini Banner */}
      {stats?.zktecoStatus && (
        <div style={{
          padding: '12px 16px', borderRadius: '10px', marginBottom: '20px',
          display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px',
          background: stats.zktecoStatus.connected ? '#ECFDF5' : '#FEF2F2',
          color: stats.zktecoStatus.connected ? '#047857' : '#B91C1C',
          border: `1px solid ${stats.zktecoStatus.connected ? '#A7F3D0' : '#FECACA'}`,
        }}>
          {stats.zktecoStatus.connected ? <Wifi size={16} /> : <WifiOff size={16} />}
          <span style={{ fontWeight: 600 }}>
            ZKTeco: {stats.zktecoStatus.connected ? 'เชื่อมต่อแล้ว' : 'ยังไม่ได้เชื่อมต่อ'}
          </span>
          {stats.zktecoStatus.lastSync && (
            <span style={{ opacity: 0.7 }}>
              | ซิงค์ล่าสุด: {new Date(stats.zktecoStatus.lastSync).toLocaleString('th-TH')}
            </span>
          )}
        </div>
      )}

      {/* Stat Cards */}
      <div className="dashboard-grid">
        {statCards.map((stat, idx) => (
          <div className="stat-card" key={idx}>
            <div className="stat-icon" style={{ backgroundColor: stat.color }}>
              {stat.icon}
            </div>
            <div className="stat-info">
              <h3>{stat.title}</h3>
              <p>{loading ? '—' : stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity Table */}
      <div className="table-container">
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 600 }}>Recent Activity</h3>
          <button className="btn" onClick={fetchData} style={{ backgroundColor: '#EEF2FF', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Employee ID</th>
              <th>Type</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="4" style={{textAlign: 'center', padding: '32px', color: 'var(--text-secondary)'}}>Loading...</td></tr>
            ) : attendance.length === 0 ? (
              <tr><td colSpan="4" style={{textAlign: 'center', padding: '32px', color: 'var(--text-secondary)'}}>ยังไม่มีข้อมูล — กรุณาซิงค์ข้อมูลจากเครื่องสแกนนิ้วก่อน</td></tr>
            ) : (
              attendance.map((record, idx) => (
                <tr key={idx}>
                  <td style={{fontWeight: 500}}>{record.name || record.emp_id}</td>
                  <td><span className="badge badge-primary">{record.emp_id}</span></td>
                  <td>
                    <span className={`badge ${record.scan_type === 'in' ? 'badge-success' : 'badge-warning'}`}>
                      {record.scan_type === 'in' ? 'Clock In' : 'Clock Out'}
                    </span>
                  </td>
                  <td>{formatTime(record.scan_time)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;
