/**
 * ZKTeco Service - Real connection to ZKTeco fingerprint scanner
 * Supports ZKTeco devices via TCP/IP (LAN connection)
 */
const ZKLib = require('node-zklib');
const db = require('./db');

let zkConfig = {
  ip: '192.168.1.201',
  port: 4370,
  timeout: 5000,
  inport: 5200,
};

let connectionStatus = {
  connected: false,
  lastSync: null,
  deviceInfo: null,
  error: null,
  syncing: false,
  totalSynced: 0,
};

/**
 * Update ZKTeco device configuration
 */
function updateConfig(newConfig) {
  zkConfig = { ...zkConfig, ...newConfig };
  // Reset connection status when config changes
  connectionStatus.connected = false;
  connectionStatus.deviceInfo = null;
  connectionStatus.error = null;
  return zkConfig;
}

/**
 * Get current configuration
 */
function getConfig() {
  return { ...zkConfig };
}

/**
 * Get current connection status
 */
function getStatus() {
  return { ...connectionStatus };
}

/**
 * Test connection to ZKTeco device
 */
async function testConnection() {
  const zkInstance = new ZKLib(zkConfig.ip, zkConfig.port, zkConfig.timeout, zkConfig.inport);

  try {
    await zkInstance.createSocket();

<<<<<<< HEAD
    // Try to get device info using supported node-zklib methods
    const info = await zkInstance.getInfo();
=======
    // Try to get device info
    const firmwareVersion = await zkInstance.getFirmware().catch(() => 'Unknown');
    const serialNumber = await zkInstance.getSerialNumber().catch(() => 'Unknown');
>>>>>>> ea90c0c8fe74db6ad15b477edcb75b6574ee23ac

    connectionStatus.connected = true;
    connectionStatus.error = null;
    connectionStatus.deviceInfo = {
<<<<<<< HEAD
      ip: zkConfig.ip,
      port: zkConfig.port,
      userCounts: info?.userCounts ?? 'Unknown',
      logCounts: info?.logCounts ?? 'Unknown',
      logCapacity: info?.logCapacity ?? 'Unknown',
=======
      firmware: firmwareVersion,
      serialNumber: serialNumber,
      ip: zkConfig.ip,
      port: zkConfig.port,
>>>>>>> ea90c0c8fe74db6ad15b477edcb75b6574ee23ac
    };

    await zkInstance.disconnect();

    return {
      success: true,
      message: `Connected successfully to ZKTeco at ${zkConfig.ip}:${zkConfig.port}`,
      deviceInfo: connectionStatus.deviceInfo,
    };
  } catch (error) {
    connectionStatus.connected = false;
    connectionStatus.error = error.message || 'Connection failed';
    connectionStatus.deviceInfo = null;

    return {
      success: false,
      message: `Failed to connect: ${error.message}`,
      error: error.message,
    };
  }
}

/**
 * Sync attendance data from ZKTeco device
 */
async function syncAttendance() {
  if (connectionStatus.syncing) {
    return { success: false, message: 'Sync already in progress' };
  }

  connectionStatus.syncing = true;
  const zkInstance = new ZKLib(zkConfig.ip, zkConfig.port, zkConfig.timeout, zkConfig.inport);

  try {
    await zkInstance.createSocket();
    connectionStatus.connected = true;
    connectionStatus.error = null;

    // Get attendance logs from device
    const attendances = await zkInstance.getAttendances();
    const logs = attendances?.data || [];

    console.log(`[ZKTeco] Found ${logs.length} attendance records on device.`);

    let newRecords = 0;
    let skippedRecords = 0;

    for (const record of logs) {
      const empId = String(record.deviceUserId || record.userSn || '').trim();
      const scanTime = record.recordTime
        ? new Date(record.recordTime).toISOString()
        : new Date().toISOString();

      if (!empId) {
        skippedRecords++;
        continue;
      }

      // Check if this exact record already exists (avoid duplicates)
      const exists = await new Promise((resolve, reject) => {
        db.get(
          `SELECT id FROM attendance WHERE emp_id = ? AND scan_time = ?`,
          [empId, scanTime],
          (err, row) => {
            if (err) reject(err);
            else resolve(!!row);
          }
        );
      });

      if (!exists) {
        // Determine scan_type based on time or record status
        const hour = new Date(scanTime).getHours();
        const scanType = hour < 12 ? 'in' : 'out';

        await new Promise((resolve, reject) => {
          db.run(
            `INSERT INTO attendance (emp_id, scan_time, scan_type) VALUES (?, ?, ?)`,
            [empId, scanTime, scanType],
            function (err) {
              if (err) reject(err);
              else resolve(this.lastID);
            }
          );
        });
        newRecords++;
      } else {
        skippedRecords++;
      }
    }

    // Also try to sync users from device
    let usersOnDevice = 0;
    try {
      const users = await zkInstance.getUsers();
      const deviceUsers = users?.data || [];
      usersOnDevice = deviceUsers.length;

      for (const user of deviceUsers) {
        const userId = String(user.uid || user.userId || '').trim();
        const userName = (user.name || `User ${userId}`).trim();

        if (!userId) continue;

        // Insert if not exists
        await new Promise((resolve, reject) => {
          db.run(
            `INSERT OR IGNORE INTO employees (emp_id, name, department, position) VALUES (?, ?, ?, ?)`,
            [userId, userName, 'Unassigned', 'Unassigned'],
            function (err) {
              if (err) reject(err);
              else resolve(this.lastID);
            }
          );
        });
      }
    } catch (userErr) {
      console.log('[ZKTeco] Could not sync users:', userErr.message);
    }

    await zkInstance.disconnect();

    connectionStatus.lastSync = new Date().toISOString();
    connectionStatus.syncing = false;
    connectionStatus.totalSynced += newRecords;

    return {
      success: true,
      message: `Sync complete. ${newRecords} new records added, ${skippedRecords} duplicates skipped.`,
      data: {
        totalOnDevice: logs.length,
        newRecords,
        skippedRecords,
        usersOnDevice,
      },
    };
  } catch (error) {
    connectionStatus.syncing = false;
    connectionStatus.connected = false;
    connectionStatus.error = error.message;

    return {
      success: false,
      message: `Sync failed: ${error.message}`,
      error: error.message,
    };
  }
}

module.exports = {
  updateConfig,
  getConfig,
  getStatus,
  testConnection,
  syncAttendance,
};
