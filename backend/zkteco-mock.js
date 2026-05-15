const ZKLib = require('zklib'); // Using zklib to connect to ZKTeco
const axios = require('axios'); // To send data to our Express API

const ZK_IP = '192.168.1.201'; // Replace with actual ZKTeco IP
const API_URL = 'http://localhost:5000/api/attendance/scan';

async function connectAndSync() {
  const zkInstance = new ZKLib({
    ip: ZK_IP,
    port: 4370,
    timeout: 10000,
    inport: 5200
  });

  try {
    // Attempt connection
    console.log(`Connecting to ZKTeco at ${ZK_IP}...`);
    await zkInstance.createSocket();
    
    // Get attendances
    const attendances = await zkInstance.getAttendances();
    console.log(`Found ${attendances.data.length} attendance records.`);

    // Send to our backend (Sync logic would normally check for last sync time)
    for (const record of attendances.data) {
      await axios.post(API_URL, {
        emp_id: record.deviceUserId,
        scan_time: record.recordTime,
        scan_type: 'in' // Simplified logic
      });
    }
    
    // Disconnect
    await zkInstance.disconnect();
    console.log('Sync complete.');

  } catch (error) {
    console.error('Failed to connect to ZKTeco (Real device not found). Using mock data simulation instead...');
    simulateMockData();
  }
}

function simulateMockData() {
  const mockEmpId = 'EMP001';
  const now = new Date().toISOString();
  
  console.log(`Simulating scan for ${mockEmpId} at ${now}`);
  
  // Need to use http module or fetch since axios might not be installed in basic setup
  const http = require('http');
  const data = JSON.stringify({
    emp_id: mockEmpId,
    scan_time: now,
    scan_type: 'in'
  });

  const req = http.request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/attendance/scan',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    }
  }, (res) => {
    let responseData = '';
    res.on('data', chunk => responseData += chunk);
    res.on('end', () => console.log('Mock sync success:', responseData));
  });

  req.on('error', error => console.error('Mock sync failed:', error));
  req.write(data);
  req.end();
}

// Run the sync
connectAndSync();
