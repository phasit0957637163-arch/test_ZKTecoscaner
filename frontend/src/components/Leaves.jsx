import React, { useState, useEffect } from 'react';
import { Plus, X } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

function Leaves() {
  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ emp_id: '', leave_type: 'Sick Leave', start_date: '', end_date: '', reason: '' });

  useEffect(() => {
    fetchLeaves();
    fetchEmployees();
  }, []);

  const fetchLeaves = async () => {
    try {
      const res = await fetch(`${API_BASE}/leaves`);
      const json = await res.json();
      setLeaves(json.data || []);
    } catch (err) {
      console.error('Failed to fetch leaves:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await fetch(`${API_BASE}/employees`);
      const json = await res.json();
      setEmployees(json.data || []);
    } catch (err) {
      console.error('Failed to fetch employees:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${API_BASE}/leaves`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      fetchLeaves();
      setShowModal(false);
      setForm({ emp_id: '', leave_type: 'Sick Leave', start_date: '', end_date: '', reason: '' });
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await fetch(`${API_BASE}/leaves/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      fetchLeaves();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const getBadgeClass = (status) => {
    switch (status) {
      case 'approved': return 'badge-success';
      case 'rejected': return 'badge-danger';
      default: return 'badge-warning';
    }
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px', alignItems: 'center' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Leave Requests</h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Plus size={16} /> Request Leave
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Leave Type</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" style={{textAlign: 'center', padding: '24px'}}>Loading...</td></tr>
            ) : leaves.length === 0 ? (
              <tr><td colSpan="7" style={{textAlign: 'center', padding: '32px', color: 'var(--text-secondary)'}}>
                ยังไม่มีรายการลา
              </td></tr>
            ) : (
              leaves.map(leave => (
                <tr key={leave.id}>
                  <td style={{fontWeight: 500}}>{leave.name || leave.emp_id}</td>
                  <td>{leave.leave_type}</td>
                  <td>{leave.start_date}</td>
                  <td>{leave.end_date}</td>
                  <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {leave.reason || '—'}
                  </td>
                  <td>
                    <span className={`badge ${getBadgeClass(leave.status)}`}>
                      {leave.status === 'approved' ? 'อนุมัติ' : leave.status === 'rejected' ? 'ไม่อนุมัติ' : 'รอพิจารณา'}
                    </span>
                  </td>
                  <td>
                    {leave.status === 'pending' && (
                      <div style={{display: 'flex', gap: '6px'}}>
                        <button className="btn" onClick={() => handleStatusUpdate(leave.id, 'approved')}
                          style={{backgroundColor: '#10B981', color: 'white', padding: '4px 10px', fontSize: '12px', fontWeight: 600}}>
                          อนุมัติ
                        </button>
                        <button className="btn" onClick={() => handleStatusUpdate(leave.id, 'rejected')}
                          style={{backgroundColor: '#EF4444', color: 'white', padding: '4px 10px', fontSize: '12px', fontWeight: 600}}>
                          ปฏิเสธ
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Request Leave Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)',
        }} onClick={() => setShowModal(false)}>
          <div style={{
            background: 'white', borderRadius: '16px', padding: '32px', width: '480px',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>ขอลางาน</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>พนักงาน *</label>
                <select required value={form.emp_id} onChange={e => setForm({...form, emp_id: e.target.value})}>
                  <option value="">เลือกพนักงาน</option>
                  {employees.map(emp => (
                    <option key={emp.emp_id} value={emp.emp_id}>{emp.name} ({emp.emp_id})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>ประเภทการลา</label>
                <select value={form.leave_type} onChange={e => setForm({...form, leave_type: e.target.value})}>
                  <option value="Sick Leave">ลาป่วย</option>
                  <option value="Annual Leave">ลาพักร้อน</option>
                  <option value="Personal Leave">ลากิจ</option>
                  <option value="Maternity Leave">ลาคลอด</option>
                  <option value="Other">อื่นๆ</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label>วันที่เริ่ม *</label>
                  <input type="date" required value={form.start_date} onChange={e => setForm({...form, start_date: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>วันที่สิ้นสุด *</label>
                  <input type="date" required value={form.end_date} onChange={e => setForm({...form, end_date: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label>เหตุผล</label>
                <input type="text" value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} placeholder="ระบุเหตุผล" />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '12px', fontWeight: 600 }}>ส่งคำขอ</button>
                <button type="button" className="btn" onClick={() => setShowModal(false)} style={{ padding: '12px 24px', backgroundColor: '#F3F4F6' }}>ยกเลิก</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Leaves;
