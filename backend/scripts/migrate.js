const pool = require('../config/database');

const migrate = async () => {
  try {
    console.log('Starting database migration...');
    
    const fs = require('fs');
    const path = require('path');
    
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    await pool.query(schema);
    
    console.log('Database migration completed successfully.');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
};

if (require.main === module) {
  migrate();
}

module.exports = migrate;