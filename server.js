const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const artisanRoutes = require('./routes/artisanRoutes');

const app = express();

/* =====================
   MIDDLEWARE
===================== */
app.use(cors()); // consider restricting origin in production
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* =====================
   API ROUTES
===================== */
app.use('/api/artisans', artisanRoutes);

/* =====================
   STATIC FRONTEND
===================== */
app.use(express.static(path.join(__dirname, 'public')));

/* =====================
   ENV VALIDATION
===================== */
const requiredEnvVars = ['MONGO_URI', 'GEMINI_API_KEY'];
const missingEnvVars = requiredEnvVars.filter(v => !process.env[v]);

if (missingEnvVars.length > 0) {
  console.error(`Missing env vars: ${missingEnvVars.join(', ')}`);
  process.exit(1);
}

/* =====================
   DATABASE + STARTUP
===================== */
const PORT = process.env.PORT || 5000;
let server; // will hold the http server for graceful shutdown

async function start() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✓ MongoDB connected');

    // Ensure geospatial index exists (no-op if it already does)
    const Artisan = require('./models/Artisan');
    try {
      await Artisan.collection.createIndex({ location: '2dsphere' });
      console.log('✓ Geospatial index ready');
    } catch (indexErr) {
      console.warn('Could not create geospatial index:', indexErr.message);
    }

    // Only start listening when this file is executed directly.
    // If it's required by tests, importing modules, etc., it won't auto-listen.
    if (require.main === module) {
      server = app.listen(PORT, () => {
        console.log(`✓ Server running at http://localhost:${PORT}`);
      });
    }
  } catch (err) {
    console.error('MongoDB error:', err.message || err);
    process.exit(1);
  }
}

start();

/* =====================
   GRACEFUL SHUTDOWN
===================== */
async function shutdown(signal) {
  try {
    console.log(`Received ${signal}. Closing server...`);
    if (server && server.close) {
      await new Promise(resolve => server.close(resolve));
    }
    await mongoose.connection.close(false);
    console.log('MongoDB connection closed. Exiting.');
    process.exit(0);
  } catch (err) {
    console.error('Error during shutdown:', err);
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

/* =====================
   ERROR HANDLER
===================== */
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    error: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { message: err.message, stack: err.stack })
  });
});

module.exports = app;