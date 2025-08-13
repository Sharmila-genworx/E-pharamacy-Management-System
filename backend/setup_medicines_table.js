const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function setupMedicinesTable() {
  let connection;
  
  try {
    // Create connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });

    console.log('✅ Connected to database');

    // Read the SQL file
    const sqlFile = path.join(__dirname, 'create_medicines_table.sql');
    const sqlContent = fs.readFileSync(sqlFile, 'utf8');

    // Split the SQL content into individual statements
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);

    // Execute each statement
    for (const statement of statements) {
      if (statement.trim()) {
        await connection.execute(statement);
        console.log('✅ Executed:', statement.substring(0, 50) + '...');
      }
    }

    console.log('✅ Medicines table setup completed successfully!');
    
    // Verify the table was created
    const [tables] = await connection.execute('SHOW TABLES LIKE "medicines"');
    if (tables.length > 0) {
      console.log('✅ Medicines table exists');
      
      // Check if sample data was inserted
      const [medicines] = await connection.execute('SELECT COUNT(*) as count FROM medicines');
      console.log(`✅ Found ${medicines[0].count} medicines in the table`);
    }

  } catch (error) {
    console.error('❌ Error setting up medicines table:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('✅ Database connection closed');
    }
  }
}

// Run the setup
setupMedicinesTable(); 