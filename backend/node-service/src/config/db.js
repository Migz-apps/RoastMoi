const mysql  = require('mysql2');
require('dotenv').config();

// Validate DB config on startup — clear error instead of ETIMEDOUT mystery
const required = ['DB_HOST', 'DB_USER', 'DB_NAME'];
const missing  = required.filter(k => !process.env[k]);
if (missing.length > 0) {
  console.error('\n❌  DB CONFIG MISSING. Add to .env:', missing.join(', '));
  console.error('   DB_HOST=localhost');
  console.error('   DB_USER=root');
  console.error('   DB_PASSWORD=yourpassword');
  console.error('   DB_NAME=roastmoi\n');
}

/**
 * ETIMEDOUT usually means one of:
 * 1. MySQL server is not running  →  start it: `net start MySQL` (Windows) or `sudo service mysql start`
 * 2. DB_HOST is wrong             →  should be 'localhost' or '127.0.0.1'
 * 3. Firewall blocking port 3306  →  allow it locally
 * 4. DB_USER / DB_PASSWORD wrong  →  check MySQL credentials
 */
const pool = mysql.createPool({
  host:               process.env.DB_HOST     || 'localhost',
  port:               parseInt(process.env.DB_PORT || '3306'),
  user:               process.env.DB_USER     || 'root',
  password:           process.env.DB_PASSWORD || '',
  database:           process.env.DB_NAME     || 'roastmoi',
  waitForConnections: true,
  connectionLimit:    30,
  queueLimit:         0,
  connectTimeout:     10000,
  enableKeepAlive:    true,
  keepAliveInitialDelay: 0,
});

// Test connection immediately and show the exact error
pool.getConnection((err, connection) => {
  if (err) {
    console.error('\n❌  DB connection FAILED:', err.message);
    if (err.code === 'ETIMEDOUT' || err.code === 'ECONNREFUSED') {
      console.error('   Most likely causes:');
      console.error('   1. MySQL is not running — start it first');
      console.error('   2. DB_HOST in .env is wrong (should be localhost or 127.0.0.1)');
      console.error('   3. Wrong port (default MySQL port is 3306)');
    }
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('   FIX: Wrong DB_USER or DB_PASSWORD in .env');
    }
    if (err.code === 'ER_BAD_DB_ERROR') {
      console.error('   FIX: Database "' + (process.env.DB_NAME || 'roastmoi') + '" does not exist');
      console.error('   Run: CREATE DATABASE roastmoi;  in MySQL');
    }
    return;
  }
  console.log('✅  MySQL connected — database:', process.env.DB_NAME || 'roastmoi');
  connection.release();
});

module.exports = pool.promise();