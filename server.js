const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const artisanRoutes = require('./routes/artisanRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// API
app.use('/api/artisans', artisanRoutes);

// Serve frontend
app.use(express.static(path.join(__dirname, 'public')));

// DB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

// Run locally only
if (process.env.NODE_ENV !== 'production') {
  app.listen(5000, () => console.log('Server running on 5000'));
}

module.exports = app;
