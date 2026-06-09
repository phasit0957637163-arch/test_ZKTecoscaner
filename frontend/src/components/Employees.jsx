import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Search } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [form, setForm] = useState({ emp_id: '', name: '', department: '', position: '', base_salary: '' });

  useEffect(() => { fetchEmployees(); }, []);

  const fetchEmployees = async () => {
    try {
      const res = await fetch(`${API_BASE}/employees`);
      const json = await res.json();
      setEmployees(json.data || []);
    } catch (err) {
      console.error('Failed to fetch employees:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEmployee) {
        await fetch(`${API_BASE}/employees/${editingEmployee.emp_id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
      } else {
        await fetch(`${API_BASE}/employees`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
      }
      fetchEmployees();
      closeModal();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleDelete = async (empId) => {
    if (!window.confirm('ต้องการลบพนักงานนี้หรือไม่?')) return;
    try {
      await fetch(`${API_BASE}/employees/${empId}`, { method: 'DELETE' });
      fetchEmployees();
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const openEditModal = (emp) => {
    setEditingEmployee(emp);
    setForm({ emp_id: emp.emp_id, name: emp.name, department: emp.department || '', position: emp.position || '', base_salary: emp.base_salary || '' });
    setShowModal(true);
  };

  const openAddModal = () => {
    setEditingEmployee(null);
    setForm({ emp_id: '', name: '', department: '', position: '', base_salary: '' });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingEmployee(null);
    setForm({ emp_id: '', name: '', department: '', position: '', base_salary: '' });
  };

  const filtered = employees.filter(emp =>
    emp.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.emp_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: '350px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input
            type="text"
            placeholder="ค้นหาชื่อ, รหัส, แผนก..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{
              width: '100%', padding: '10px 12px 10px 36px', border: '1px solid var(--border-color)',
              borderRadius: '8px', outline: 'none', fontFamily: 'inherit', fontSize: '14px',
            }}
          />
        </div>
        <button className="btn btn-primary" onClick={openAddModal} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Plus size={16} /> Add Employee
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Department</th>
              <th>Position</th>
              <th>Salary</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" style={{textAlign: 'center', padding: '24px'}}>Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan="6" style={{textAlign: 'center', padding: '24px', color: 'var(--text-secondary)'}}>
                {searchTerm ? 'ไม่พบผลลัพธ์' : 'ยังไม่มีพนักงาน — กดปุ่ม "Add Employee" หรือซิงค์จากเครื่องสแกน'}
              </td></tr>
            ) : (
              filtered.map(emp => (
                <tr key={emp.id || emp.emp_id}>
                  <td><code style={{ background: '#F3F4F6', padding: '2px 8px', borderRadius: '4px' }}>{emp.emp_id}</code></td>
                  <td style={{fontWeight: 500}}>{emp.name}</td>
                  <td><span className="badge badge-primary">{emp.department || '—'}</span></td>
                  <td>{emp.position || '—'}</td>
                  <td>{emp.base_salary ? `฿${Number(emp.base_salary).toLocaleString()}` : '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button className="btn" onClick={() => openEditModal(emp)} style={{backgroundColor: '#EEF2FF', color: 'var(--primary-color)', padding: '6px 10px'}}>
                        <Edit2 size={14} />
                      </button>
                      <button className="btn" onClick={() => handleDelete(emp.emp_id)} style={{backgroundColor: '#FEE2E2', color: '#EF4444', padding: '6px 10px'}}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)',
        }} onClick={closeModal}>
          <div style={{
            background: 'white', borderRadius: '16px', padding: '32px', width: '480px',
            maxHeight: '90vh', overflow: 'auto', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{editingEmployee ? 'Edit Employee' : 'Add New Employee'}</h3>
              <button onClick={closeModal} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Employee ID *</label>
                <input type="text" required value={form.emp_id} onChange={e => setForm({...form, emp_id: e.target.value})} disabled={!!editingEmployee} placeholder="e.g. EMP001 or 1" />
              </div>
              <div className="form-group">
                <label>Full Name *</label>
                <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="ชื่อ-นามสกุล" />
              </div>
              <div className="form-group">
                <label>Department</label>
                <input type="text" value={form.department} onChange={e => setForm({...form, department: e.target.value})} placeholder="แผนก" />
              </div>
              <div className="form-group">
                <label>Position</label>
                <input type="text" value={form.position} onChange={e => setForm({...form, position: e.target.value})} placeholder="ตำแหน่ง" />
              </div>
              <div className="form-group">
                <label>Base Salary (฿)</label>
                <input type="number" value={form.base_salary} onChange={e => setForm({...form, base_salary: e.target.value})} placeholder="เงินเดือน" />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '12px', fontWeight: 600 }}>
                  {editingEmployee ? 'Save Changes' : 'Add Employee'}
                </button>
                <button type="button" className="btn" onClick={closeModal} style={{ padding: '12px 24px', backgroundColor: '#F3F4F6' }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Employees;
