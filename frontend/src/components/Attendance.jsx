import React, { useState, useEffect } from 'react';
import { RefreshCw, Download } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

function Attendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  useEffect(() => { fetchAttendance(); }, []);

  const fetchAttendance = async () => {
    try {
      const res = await fetch(`${API_BASE}/attendance`);
      const json = await res.json();
      setRecords(json.data || []);
    } catch (err) {
      console.error('Failed to fetch attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    setSyncMessage('');
    try {
      const res = await fetch(`${API_BASE}/zkteco/sync`, { method: 'POST' });
      const json = await res.json();
      setSyncMessage(json.success
        ? `✅ ซิงค์สำเร็จ! เพิ่ม ${json.data?.newRecords || 0} รายการ`
        : `❌ ${json.message}`
      );
      if (json.success) fetchAttendance();
    } catch (err) {
      setSyncMessage('❌ ไม่สามารถเชื่อมต่อ Backend ได้');
    } finally {
      setSyncing(false);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '—';
    return new Date(timestamp).toLocaleString('th-TH', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  const getTimeStatus = (scanTime, scanType) => {
    if (scanType !== 'in') return { label: 'ออกงาน', badge: 'badge-warning' };
    const hour = new Date(scanTime).getHours();
    const minute = new Date(scanTime).getMinutes();
    if (hour < 9 || (hour === 9 && minute === 0)) return { label: 'ตรงเวลา', badge: 'badge-success' };
    return { label: 'มาสาย', badge: 'badge-danger' };
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            แสดงข้อมูลการลงเวลาจากเครื่อง ZKTeco ({records.length} รายการ)
          </p>
          {syncMessage && (
            <p style={{ fontSize: '13px', marginTop: '6px', fontWeight: 500 }}>{syncMessage}</p>
          )}
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn" onClick={fetchAttendance} style={{ backgroundColor: '#F3F4F6', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSync}
            disabled={syncing}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Download size={14} /> {syncing ? 'กำลังซิงค์...' : 'ซิงค์จากเครื่องสแกน'}
          </button>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Employee ID</th>
              <th>Scan Time</th>
              <th>Type</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" style={{textAlign: 'center', padding: '32px'}}>Loading...</td></tr>
            ) : records.length === 0 ? (
              <tr><td colSpan="5" style={{textAlign: 'center', padding: '32px', color: 'var(--text-secondary)'}}>
                ยังไม่มีข้อมูลการลงเวลา — กรุณาซิงค์จากเครื่องสแกนนิ้ว หรือตั้งค่าเครื่องสแกนที่หน้า Settings
              </td></tr>
            ) : (
              records.map((record, idx) => {
                const status = getTimeStatus(record.scan_time, record.scan_type);
                return (
                  <tr key={record.id || idx}>
                    <td style={{fontWeight: 500}}>{record.name || `User ${record.emp_id}`}</td>
                    <td><code style={{ background: '#F3F4F6', padding: '2px 8px', borderRadius: '4px' }}>{record.emp_id}</code></td>
                    <td>{formatTime(record.scan_time)}</td>
                    <td>
                      <span className={`badge ${record.scan_type === 'in' ? 'badge-primary' : 'badge-warning'}`}>
                        {record.scan_type === 'in' ? 'เข้างาน' : 'ออกงาน'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${status.badge}`}>
                        {status.label}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Attendance;
