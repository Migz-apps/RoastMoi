const mysql  = require('mysql2');
require('dotenv').config();

/**
 * Connection pool tuned for ~120 simultaneous users.
 *
 * Each HTTP request typically holds a DB connection for < 50 ms.
 * At 120 concurrent users with ~2 queries each = ~240 active queries.
 * connectionLimit: 30 handles this with margin — MySQL default max_connections
 * is usually 151, so 30 per app instance is safe and leaves room to scale.
 *
 * queueLimit: 0  = unlimited queue (requests wait rather than fail)
 * waitForConnections: true = queue instead of throwing immediately
 * connectTimeout: 10 000 = fail fast on bad host config
 */
const pool = mysql.createPool({
  host:               process.env.DB_HOST     || 'localhost',
  user:               process.env.DB_USER     || 'root',
  password:           process.env.DB_PASSWORD || '',
  database:           process.env.DB_NAME     || 'roastmoi',
  waitForConnections: true,
  connectionLimit:    30,   // max simultaneous DB connections this pool holds
  queueLimit:         0,    // unlimited queue — no requests rejected under load
  connectTimeout:     10000,
  // Keep-alive pings so idle connections don't drop silently
  enableKeepAlive:    true,
  keepAliveInitialDelay: 0,
});

// ── Verify connection on startup ──────────────────────────────────────────────
pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌  DB connection failed:', err.message);
    return;
  }
  console.log('✅  MySQL pool connected (limit: 30)');
  connection.release();
});

module.exports = pool.promise();