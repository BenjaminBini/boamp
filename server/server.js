import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import aoRoutes from './routes/ao.js';
import db from './db.js';
import { scheduleExpireAOs } from './jobs/expireAOs.js';
import { scheduleSyncBOAMP } from './jobs/syncBOAMP.js';

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' })); // Increased from default 100kb to handle large BOAMP records
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/ao', aoRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`BOAMP Backend API running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

// Start AO expiration scheduler (runs every hour by default)
// You can customize the interval by passing milliseconds, e.g., scheduleExpireAOs(3600000) for 1 hour
const expireAOsInterval = scheduleExpireAOs(3600000); // 1 hour

// Start BOAMP sync scheduler (runs every 30 minutes by default)
const syncBOAMPInterval = scheduleSyncBOAMP(1800000); // 30 minutes

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');

  // Clear the expiration job interval
  if (expireAOsInterval) {
    clearInterval(expireAOsInterval);
    console.log('AO expiration scheduler stopped');
  }

  // Clear the sync job interval
  if (syncBOAMPInterval) {
    clearInterval(syncBOAMPInterval);
    console.log('BOAMP sync scheduler stopped');
  }

  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed');
    }
    process.exit(0);
  });
});
