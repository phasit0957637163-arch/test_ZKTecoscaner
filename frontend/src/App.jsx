import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Employees from './components/Employees';
import Attendance from './components/Attendance';
import Leaves from './components/Leaves';
import Settings from './components/Settings';
import { Bell } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'employees': return <Employees />;
      case 'attendance': return <Attendance />;
      case 'leaves': return <Leaves />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Overview';
      case 'employees': return 'Employee Management';
      case 'attendance': return 'Attendance Records';
      case 'leaves': return 'Leave Management';
      case 'settings': return 'ZKTeco Scanner Settings';
      default: return 'Overview';
    }
  };

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="main-content">
        <header className="header">
          <h1 className="page-title">{getPageTitle()}</h1>
          <div className="user-profile">
            <Bell size={20} className="text-secondary" style={{cursor: 'pointer'}} />
            <div className="avatar">HR</div>
            <div>
              <div style={{fontWeight: 600, fontSize: '14px'}}>Admin User</div>
              <div style={{fontSize: '12px', color: 'var(--text-secondary)'}}>HR Manager</div>
            </div>
          </div>
        </header>

        <div className="content-area">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default App;
