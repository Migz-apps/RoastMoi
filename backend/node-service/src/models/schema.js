const mysql = require('mysql2/promise');

async function setupDatabase() {
    // 1. Create connection to MySQL
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',      // Your MySQL username
        password: 'root',  // Your MySQL password
        multipleStatements: true 
    });

    try {
        console.log('🚀 Connecting to MySQL...');
        
        // 2. Create and use the database
        await connection.query(`CREATE DATABASE IF NOT EXISTS roastmoi;`);
        await connection.query(`USE roastmoi;`);

        // 3. Optimized Schema
        const schemaSql = `
            -- 1. Users Table (Integrated with Passkey/Fingerprint support)
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(255) NOT NULL UNIQUE,
                email VARCHAR(255) NOT NULL UNIQUE,
                password VARCHAR(255) NULL, -- NULL allowed for Fingerprint/Social users
                auth_method ENUM('password', 'fingerprint', 'social') DEFAULT 'password',
                public_key BLOB NULL,        -- Stores the Fingerprint data
                credential_id VARCHAR(255) NULL,
                webauthn_challenge VARCHAR(255) NULL,
                counter INT DEFAULT 0,
                login_attempts INT DEFAULT 0,
                lock_until DATETIME NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- 2. Circles Table
            CREATE TABLE IF NOT EXISTS circles (
              id INT AUTO_INCREMENT PRIMARY KEY,
              name VARCHAR(255) NOT NULL,
              creator_id INT,
              is_private BOOLEAN DEFAULT TRUE,
              invite_code VARCHAR(10) UNIQUE,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (creator_id) REFERENCES users(id) ON DELETE CASCADE
            );

            -- 3. Circle Members
            CREATE TABLE IF NOT EXISTS circle_members (
              user_id INT,
              circle_id INT,
              PRIMARY KEY (user_id, circle_id),
              FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
              FOREIGN KEY (circle_id) REFERENCES circles(id) ON DELETE CASCADE
            );

            -- 4. Roasts Table
            CREATE TABLE IF NOT EXISTS roasts (
              id INT AUTO_INCREMENT PRIMARY KEY,
              user_id INT,
              circle_id INT NULL,
              image_url VARCHAR(255),
              vs_image_url VARCHAR(255) NULL,
              post_type VARCHAR(20) DEFAULT 'post',
              media_type VARCHAR(20) DEFAULT 'image',
              caption TEXT NULL,
              roast_text TEXT,
              is_anonymous BOOLEAN DEFAULT FALSE,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            -- 5. Refresh Tokens
            CREATE TABLE IF NOT EXISTS refresh_tokens (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                token VARCHAR(500) NOT NULL,
                expires_at DATETIME NOT NULL,
                revoked BOOLEAN DEFAULT FALSE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
        `;

        console.log('🏗️  Creating tables in "roastmoi"...');
        await connection.query(schemaSql);
        console.log('✅ Success! Your Arena database is ready.');

    } catch (error) {
        console.error('❌ Error setting up database:', error);
    } finally {
        await connection.end();
    }
}

setupDatabase();