const Database = require('better-sqlite3');
const path = require('path');

// Initialize SQLite database
const dbPath = path.join(__dirname, 'x402-sessions.db');
const db = new Database(dbPath);

// Create sessions table
db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    sessionId TEXT PRIMARY KEY,
    payer TEXT NOT NULL,
    payee TEXT NOT NULL,
    amount INTEGER NOT NULL,
    txHash TEXT,
    status TEXT DEFAULT 'pending',
    timestamp INTEGER NOT NULL,
    updatedAt INTEGER
  )
`);

// Session database operations
const sessionDB = {
  createSession: (data) => {
    const stmt = db.prepare(`
      INSERT INTO sessions (sessionId, payer, payee, amount, txHash, status, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      data.sessionId,
      data.payer,
      data.payee,
      data.amount,
      data.txHash,
      data.status,
      data.timestamp
    );
    
    return data.sessionId;
  },

  getSession: (sessionId) => {
    const stmt = db.prepare('SELECT * FROM sessions WHERE sessionId = ?');
    return stmt.get(sessionId);
  },

  updateSessionStatus: (sessionId, status) => {
    const stmt = db.prepare(`
      UPDATE sessions 
      SET status = ?, updatedAt = ?
      WHERE sessionId = ?
    `);
    
    stmt.run(status, Date.now(), sessionId);
  },

  getAllSessions: (limit = 100) => {
    const stmt = db.prepare(`
      SELECT * FROM sessions 
      ORDER BY timestamp DESC 
      LIMIT ?
    `);
    
    return stmt.all(limit);
  },

  getStats: () => {
    const total = db.prepare('SELECT COUNT(*) as count FROM sessions').get().count;
    const confirmed = db.prepare('SELECT COUNT(*) as count FROM sessions WHERE status = ?').get('confirmed').count;
    const pending = db.prepare('SELECT COUNT(*) as count FROM sessions WHERE status = ?').get('submitted').count;
    const failed = db.prepare('SELECT COUNT(*) as count FROM sessions WHERE status = ?').get('failed').count;
    const totalVolumeResult = db.prepare('SELECT SUM(amount) as sum FROM sessions WHERE status = ?').get('confirmed');
    const totalVolume = totalVolumeResult.sum || 0;

    return {
      total,
      confirmed,
      pending,
      failed,
      totalVolume
    };
  }
};

module.exports = { sessionDB, db };
