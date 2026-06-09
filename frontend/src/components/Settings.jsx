import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw, CheckCircle, XCircle, Loader2, Server, Settings as SettingsIcon } from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

function Settings() {
  const [config, setConfig] = useState({ ip: '', port: 4370, timeout: 5000, inport: 5200 });
  const [status, setStatus] = useState({ connected: false, lastSync: null, syncing: false, error: null, totalSynced: 0 });
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [syncResult, setSyncResult] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchConfig();
    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const fetchConfig = async () => {
    try {
      const res = await fetch(`${API_BASE}/zkteco/config`);
      const json = await res.json();
      setConfig(json.data);
    } catch (err) {
      console.error('Failed to fetch config:', err);
    }
  };

  const fetchStatus = async () => {
    try {
      const res = await fetch(`${API_BASE}/zkteco/status`);
      const json = await res.json();
      setStatus(json.data);
    } catch (err) {
      console.error('Failed to fetch status:', err);
    }
  };

  const handleSaveConfig = async () => {
    setSaving(true);
    setTestResult(null);
    setSyncResult(null);
    try {
      const res = await fetch(`${API_BASE}/zkteco/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const json = await res.json();
      setConfig(json.data);
      setToast({ type: 'success', message: 'บันทึกการตั้งค่าสำเร็จ!' });
    } catch (err) {
      setToast({ type: 'error', message: 'ไม่สามารถบันทึกการตั้งค่าได้' });
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch(`${API_BASE}/zkteco/test`, { method: 'POST' });
      const json = await res.json();
      setTestResult(json);
      fetchStatus();
      setToast({
        type: json.success ? 'success' : 'error',
        message: json.success ? 'เชื่อมต่อเครื่องสแกนสำเร็จ!' : `เชื่อมต่อไม่สำเร็จ: ${json.message}`,
      });
    } catch (err) {
      setTestResult({ success: false, message: 'Network error: ไม่สามารถเชื่อมต่อ Backend ได้' });
      setToast({ type: 'error', message: 'ไม่สามารถเชื่อมต่อ Backend Server ได้' });
    } finally {
      setTesting(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const res = await fetch(`${API_BASE}/zkteco/sync`, { method: 'POST' });
      const json = await res.json();
      setSyncResult(json);
      fetchStatus();
      setToast({
        type: json.success ? 'success' : 'error',
        message: json.success ? `ซิงค์ข้อมูลสำเร็จ! เพิ่ม ${json.data?.newRecords || 0} รายการ` : `ซิงค์ไม่สำเร็จ: ${json.message}`,
      });
    } catch (err) {
      setSyncResult({ success: false, message: 'Network error' });
      setToast({ type: 'error', message: 'ไม่สามารถเชื่อมต่อ Backend Server ได้' });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="fade-in">
      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed', top: '24px', right: '24px', zIndex: 1000,
          padding: '16px 24px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px',
          color: 'white', fontWeight: 500, fontSize: '14px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
          animation: 'slideIn 0.3s ease-out',
          background: toast.type === 'success'
            ? 'linear-gradient(135deg, #10B981, #059669)'
            : 'linear-gradient(135deg, #EF4444, #DC2626)',
        }}>
          {toast.type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
          {toast.message}
        </div>
      )}

      {/* Connection Status Banner */}
      <div style={{
        padding: '20px 24px', borderRadius: '16px', marginBottom: '24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: status.connected
          ? 'linear-gradient(135deg, #D1FAE5, #A7F3D0)'
          : 'linear-gradient(135deg, #FEE2E2, #FECACA)',
        border: `1px solid ${status.connected ? '#6EE7B7' : '#FCA5A5'}`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '48px', height: '48px', borderRadius: '12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: status.connected ? '#10B981' : '#EF4444', color: 'white',
          }}>
            {status.connected ? <Wifi size={24} /> : <WifiOff size={24} />}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '16px', color: status.connected ? '#065F46' : '#991B1B' }}>
              {status.connected ? '🟢 เชื่อมต่อเครื่องสแกนนิ้วแล้ว' : '🔴 ยังไม่ได้เชื่อมต่อเครื่องสแกนนิ้ว'}
            </div>
            <div style={{ fontSize: '13px', color: status.connected ? '#047857' : '#B91C1C', marginTop: '4px' }}>
              {status.lastSync
                ? `ซิงค์ล่าสุด: ${new Date(status.lastSync).toLocaleString('th-TH')} | รวมซิงค์แล้ว ${status.totalSynced} รายการ`
                : 'ยังไม่เคยซิงค์ข้อมูล — กรุณาตั้งค่า IP ของเครื่องสแกนด้านล่าง'}
            </div>
          </div>
        </div>
        {status.connected && (
          <button
            className="btn"
            onClick={handleSync}
            disabled={syncing}
            style={{
              background: 'white', color: '#065F46', fontWeight: 600, padding: '10px 20px',
              display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #6EE7B7',
            }}
          >
            {syncing ? <Loader2 size={16} className="spin" /> : <RefreshCw size={16} />}
            {syncing ? 'กำลังซิงค์...' : 'ซิงค์ข้อมูลเลย'}
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Configuration Card */}
        <div className="table-container" style={{ padding: '0' }}>
          <div style={{
            padding: '20px 24px', borderBottom: '1px solid var(--border-color)',
            display: 'flex', alignItems: 'center', gap: '12px',
          }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '10px',
              background: 'linear-gradient(135deg, #4F46E5, #818CF8)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', color: 'white',
            }}>
              <SettingsIcon size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700 }}>ตั้งค่าเครื่องสแกนนิ้ว ZKTeco</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>กรอก IP Address ของเครื่องที่ต่ออยู่ในเครือข่าย LAN</p>
            </div>
          </div>

          <div style={{ padding: '24px' }}>
            <div className="form-group">
              <label>IP Address ของเครื่องสแกน *</label>
              <input
                type="text"
                placeholder="เช่น 192.168.1.201"
                value={config.ip}
                onChange={e => setConfig({ ...config, ip: e.target.value })}
              />
              <small style={{ color: 'var(--text-secondary)', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                ดู IP Address ได้จากเมนูบนเครื่อง ZKTeco: Menu → Comm. → Ethernet
              </small>
            </div>

            <div className="form-group">
              <label>Port (ค่าเริ่มต้น: 4370)</label>
              <input
                type="number"
                value={config.port}
                onChange={e => setConfig({ ...config, port: parseInt(e.target.value) || 4370 })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>Timeout (ms)</label>
                <input
                  type="number"
                  value={config.timeout}
                  onChange={e => setConfig({ ...config, timeout: parseInt(e.target.value) || 5000 })}
                />
              </div>
              <div className="form-group">
                <label>In Port</label>
                <input
                  type="number"
                  value={config.inport}
                  onChange={e => setConfig({ ...config, inport: parseInt(e.target.value) || 5200 })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <button
                className="btn btn-primary"
                onClick={handleSaveConfig}
                disabled={saving}
                style={{ flex: 1, padding: '12px', fontWeight: 600, fontSize: '14px' }}
              >
                {saving ? 'กำลังบันทึก...' : '💾 บันทึกการตั้งค่า'}
              </button>

              <button
                className="btn"
                onClick={handleTestConnection}
                disabled={testing || !config.ip}
                style={{
                  flex: 1, padding: '12px', fontWeight: 600, fontSize: '14px',
                  backgroundColor: '#EEF2FF', color: 'var(--primary-color)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                }}
              >
                {testing ? <Loader2 size={16} className="spin" /> : <Wifi size={16} />}
                {testing ? 'กำลังทดสอบ...' : '🔌 ทดสอบเชื่อมต่อ'}
              </button>
            </div>
          </div>
        </div>

        {/* Status & Results Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Device Info Card */}
          <div className="table-container" style={{ padding: '0' }}>
            <div style={{
              padding: '20px 24px', borderBottom: '1px solid var(--border-color)',
              display: 'flex', alignItems: 'center', gap: '12px',
            }}>
              <div style={{
                width: '36px', height: '36px', borderRadius: '10px',
                background: 'linear-gradient(135deg, #059669, #34D399)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', color: 'white',
              }}>
                <Server size={18} />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 700 }}>ข้อมูลเครื่องสแกน</h3>
            </div>

            <div style={{ padding: '24px' }}>
              {status.deviceInfo ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <InfoRow label="IP Address" value={status.deviceInfo.ip} />
                  <InfoRow label="Port" value={status.deviceInfo.port} />
                  <InfoRow label="Firmware" value={typeof status.deviceInfo.firmware === 'object' ? JSON.stringify(status.deviceInfo.firmware) : status.deviceInfo.firmware} />
                  <InfoRow label="Serial Number" value={typeof status.deviceInfo.serialNumber === 'object' ? JSON.stringify(status.deviceInfo.serialNumber) : status.deviceInfo.serialNumber} />
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-secondary)' }}>
                  <WifiOff size={40} style={{ marginBottom: '12px', opacity: 0.3 }} />
                  <p>ยังไม่มีข้อมูลเครื่อง</p>
                  <p style={{ fontSize: '13px', marginTop: '4px' }}>กรุณาทดสอบการเชื่อมต่อก่อน</p>
                </div>
              )}
            </div>
          </div>

          {/* Test Result */}
          {testResult && (
            <div className="table-container" style={{
              padding: '20px 24px',
              borderLeft: `4px solid ${testResult.success ? '#10B981' : '#EF4444'}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                {testResult.success ? <CheckCircle size={20} color="#10B981" /> : <XCircle size={20} color="#EF4444" />}
                <strong style={{ color: testResult.success ? '#065F46' : '#991B1B' }}>
                  {testResult.success ? 'ทดสอบเชื่อมต่อสำเร็จ!' : 'ทดสอบเชื่อมต่อไม่สำเร็จ'}
                </strong>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{testResult.message}</p>
            </div>
          )}

          {/* Sync Result */}
          {syncResult && (
            <div className="table-container" style={{
              padding: '20px 24px',
              borderLeft: `4px solid ${syncResult.success ? '#10B981' : '#EF4444'}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                {syncResult.success ? <CheckCircle size={20} color="#10B981" /> : <XCircle size={20} color="#EF4444" />}
                <strong style={{ color: syncResult.success ? '#065F46' : '#991B1B' }}>
                  {syncResult.success ? 'ซิงค์ข้อมูลสำเร็จ!' : 'ซิงค์ไม่สำเร็จ'}
                </strong>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px' }}>{syncResult.message}</p>
              {syncResult.data && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <StatBox label="บนเครื่อง" value={syncResult.data.totalOnDevice} />
                  <StatBox label="เพิ่มใหม่" value={syncResult.data.newRecords} color="#10B981" />
                  <StatBox label="ซ้ำ (ข้าม)" value={syncResult.data.skippedRecords} />
                  <StatBox label="Users บนเครื่อง" value={syncResult.data.usersOnDevice} />
                </div>
              )}
            </div>
          )}

          {/* Quick Guide */}
          <div className="table-container" style={{ padding: '20px 24px', background: '#FFFBEB', border: '1px solid #FDE68A' }}>
            <h4 style={{ fontWeight: 700, marginBottom: '12px', color: '#92400E' }}>📖 วิธีหา IP ของเครื่อง ZKTeco</h4>
            <ol style={{ paddingLeft: '20px', color: '#78350F', fontSize: '13px', lineHeight: '2' }}>
              <li>กดปุ่ม <strong>Menu</strong> บนเครื่อง ZKTeco</li>
              <li>ไปที่ <strong>Comm.</strong> → <strong>Ethernet</strong></li>
              <li>จะเห็น <strong>IP Address</strong> เช่น 192.168.1.201</li>
              <li>นำ IP มากรอกในช่องด้านบน แล้วกด <strong>ทดสอบเชื่อมต่อ</strong></li>
              <li>เมื่อเชื่อมต่อสำเร็จ กด <strong>ซิงค์ข้อมูลเลย</strong> เพื่อดึงข้อมูลการสแกนเข้าระบบ</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
      <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{label}</span>
      <span style={{ fontWeight: 600, fontSize: '14px', fontFamily: 'monospace' }}>{value || '—'}</span>
    </div>
  );
}

function StatBox({ label, value, color }) {
  return (
    <div style={{
      padding: '12px', borderRadius: '8px', background: '#F9FAFB', textAlign: 'center',
    }}>
      <div style={{ fontSize: '20px', fontWeight: 700, color: color || 'var(--text-primary)' }}>{value}</div>
      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{label}</div>
    </div>
  );
}

export default Settings;
