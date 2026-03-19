const mysql = require('mysql2/promise');

async function setupDatabase() {
    // 1. Create connection to MySQL (don't specify DB yet to ensure it exists)
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',      // Your MySQL username
        password: 'root', // Your MySQL password
        multipleStatements: true   // Allows running the whole script at once
    });

    try {
        console.log('Connecting to MySQL...');
        
        // 2. Create and use the database
        await connection.query(`CREATE DATABASE IF NOT EXISTS roastmoi;`);
        await connection.query(`USE roastmoi;`);

        // 3. Your SQL Script
        const schemaSql = `
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(255) NOT NULL UNIQUE
            );

            CREATE TABLE IF NOT EXISTS circles (
              id INT AUTO_INCREMENT PRIMARY KEY,
              name VARCHAR(255) NOT NULL,
              creator_id INT,
              is_private BOOLEAN DEFAULT TRUE,
              invite_code VARCHAR(10) UNIQUE,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (creator_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS circle_members (
              user_id INT,
              circle_id INT,
              PRIMARY KEY (user_id, circle_id),
              FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
              FOREIGN KEY (circle_id) REFERENCES circles(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS roasts (
              id INT AUTO_INCREMENT PRIMARY KEY,
              user_id INT,
              circle_id INT NULL,
              image_url VARCHAR(255),
              roast_text TEXT,
              is_anonymous BOOLEAN DEFAULT FALSE,
              created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS refresh_tokens (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                token VARCHAR(500) NOT NULL,
                expires_at DATETIME NOT NULL,
                revoked BOOLEAN DEFAULT FALSE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
        `;

        console.log('Creating tables in "roastmoi"...');
        await connection.query(schemaSql);
        console.log('Success! All tables created.');

    } catch (error) {
        console.error('Error setting up database:', error);
    } finally {
        await connection.end();
    }
}

setupDatabase();
