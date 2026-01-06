const express = require('express');
const router = express.Router();

const {
  registerArtisan,
  searchArtisans
} = require('../controllers/artisanController');

// register artisan
router.post('/register', registerArtisan);

// search artisans
router.get('/search', searchArtisans);

module.exports = router;
