import { run, all, get } from '../config/db.js';

class AuditLog {
  constructor(data) {
    this.id = data.id;
    this.action = data.action;
    this.performedBy = data.performedBy; 
    this.targetResource = data.targetResource;
    this.targetId = data.targetId;
    this.details = typeof data.details === 'string' ? JSON.parse(data.details) : data.details;
    this.timestamp = data.timestamp;
    this.ipAddress = data.ipAddress;
  }

  static async create(data) {
    await run(
      `INSERT INTO audit_logs (action, performedBy, targetResource, targetId, details, ipAddress) VALUES (?,?,?,?,?,?)`,
      [
        data.action,
        data.performedBy,
        data.targetResource,
        data.targetId,
        JSON.stringify(data.details || {}),
        data.ipAddress
      ]
    );
    return true;
  }

  static async find(query = {}) {
    const rows = await all('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 50');
    
    // Manual Population of performedBy (User)
    const populated = await Promise.all(rows.map(async (row) => {
        const log = new AuditLog(row);
        if (row.performedBy) {
            const user = await get('SELECT id, fullName, email FROM users WHERE id = ?', [row.performedBy]);
            log.performedBy = user || { id: row.performedBy, fullName: 'Unknown' };
        }
        return log;
    }));

    return populated;
  }
}

export default AuditLog;