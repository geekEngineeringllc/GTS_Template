const db = require('../src/config/database');
const logger = require('../src/utils/logger');

async function runMigrations() {
  try {
    const action = process.argv[2];

    if (action === 'rollback') {
      logger.info('Rolling back last migration batch...');
      await db.migrate.rollback();
      logger.info('Rollback complete');
    } else {
      logger.info('Running migrations...');
      const [batch, migrations] = await db.migrate.latest();

      if (migrations.length === 0) {
        logger.info('Database is already up to date');
      } else {
        logger.info(`Batch ${batch} run: ${migrations.length} migrations`);
        migrations.forEach(migration => {
          logger.info(`  - ${migration}`);
        });
      }
    }

    process.exit(0);
  } catch (error) {
    logger.error('Migration failed', { error: error.message });
    process.exit(1);
  }
}

runMigrations();
