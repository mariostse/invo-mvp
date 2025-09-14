const { Sequelize } = require('sequelize');
const path = require('path');

// Database connection for Docker
const sequelize = new Sequelize({
  dialect: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'Secretonly4me!',
  database: 'invo_db',
  logging: console.log
});

async function runSeeder() {
  try {
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    // Import and run the simple seeder
    const seederPath = path.join(__dirname, 'seeders', '008-simple-test-data.js');
    const seeder = require(seederPath);
    
    console.log('🚀 Running simple test data seeder...');
    await seeder.up(sequelize.getQueryInterface(), Sequelize);
    
    console.log('🎉 Seeder completed successfully!');
    
  } catch (error) {
    console.error('❌ Error running seeder:', error);
  } finally {
    await sequelize.close();
  }
}

runSeeder();
