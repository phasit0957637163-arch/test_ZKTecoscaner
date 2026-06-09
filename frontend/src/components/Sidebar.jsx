import React from 'react';
import { LayoutDashboard, Users, Clock, CalendarOff, Settings, Fingerprint } from 'lucide-react';

function Sidebar({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'employees', label: 'Employees', icon: <Users size={20} /> },
    { id: 'attendance', label: 'Attendance', icon: <Clock size={20} /> },
    { id: 'leaves', label: 'Leave & Payroll', icon: <CalendarOff size={20} /> },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div style={{
          width: '36px', height: '36px', borderRadius: '10px',
          background: 'linear-gradient(135deg, var(--primary-color), #818CF8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold',
        }}>
          H
        </div>
        <h2>HR System</h2>
      </div>

      <nav className="nav-links">
        {navItems.map(item => (
          <div 
            key={item.id}
            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            {item.icon}
            {item.label}
          </div>
        ))}
      </nav>

      <div style={{ marginTop: 'auto', padding: '12px' }}>
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
          <div
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
            style={{
              background: activeTab === 'settings' ? '#EEF2FF' : 'transparent',
            }}
          >
            <Fingerprint size={20} />
            <span>ตั้งค่าเครื่องสแกน</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
