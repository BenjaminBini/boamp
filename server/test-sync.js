import { syncBOAMP } from './jobs/syncBOAMP.js';

/**
 * Test script for BOAMP sync functionality
 * Run with: node test-sync.js
 */

console.log('='.repeat(60));
console.log('BOAMP Sync Test Script');
console.log('='.repeat(60));
console.log();

console.log('This script will:');
console.log('1. Fetch AOs from BOAMP API');
console.log('2. Compare with database records');
console.log('3. Insert new AOs with status "new"');
console.log('4. Update changed AOs (preserving status)');
console.log();
console.log('Starting test...');
console.log();

// Run sync
syncBOAMP()
  .then((result) => {
    console.log();
    console.log('='.repeat(60));
    console.log('Test Results');
    console.log('='.repeat(60));
    console.log();

    if (result.success) {
      console.log('✓ Sync completed successfully');
      console.log();
      console.log('Statistics:');
      console.log(`  - Total records from API: ${result.totalRecords}`);
      console.log(`  - New AOs inserted: ${result.inserted}`);
      console.log(`  - Existing AOs updated: ${result.updated}`);
      console.log(`  - Unchanged AOs skipped: ${result.skipped}`);
      console.log(`  - Errors: ${result.errors}`);
      console.log(`  - Duration: ${result.duration}ms`);
      console.log();

      if (result.inserted > 0) {
        console.log('✓ New AOs have been added to the database with status "new"');
      }
      if (result.updated > 0) {
        console.log('✓ Existing AOs have been updated (status preserved)');
      }
      if (result.skipped > 0) {
        console.log('✓ Unchanged AOs were skipped');
      }

      console.log();
      console.log('Next steps:');
      console.log('1. Check the database to see the new records:');
      console.log('   sqlite3 boamp.db "SELECT idweb, tag, created_at FROM ao_tracking ORDER BY created_at DESC LIMIT 5"');
      console.log('2. Start the server to see the sync job run periodically:');
      console.log('   npm start');
      console.log('3. Query new AOs via API:');
      console.log('   curl http://localhost:3001/api/ao/by-tag/new');

    } else {
      console.error('✗ Sync failed');
      console.error('Error:', result.error);
      process.exit(1);
    }

    console.log();
    console.log('='.repeat(60));
    process.exit(0);
  })
  .catch((error) => {
    console.error();
    console.error('='.repeat(60));
    console.error('Test Failed');
    console.error('='.repeat(60));
    console.error();
    console.error('Error:', error.message);
    console.error();
    console.error('Possible causes:');
    console.error('- BOAMP API is not accessible');
    console.error('- Database connection failed');
    console.error('- Network connectivity issues');
    console.error();
    process.exit(1);
  });
