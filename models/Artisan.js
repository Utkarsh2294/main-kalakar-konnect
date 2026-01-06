const mongoose = require('mongoose');

const ArtisanSchema = new mongoose.Schema({
  shopName: { type: String, required: true },
  craft: { type: String, required: true, index: true },
  story: { type: String, required: true },
  aiBio: String,
  experience: Number,

  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }
  },

  address: {
    fullAddress: String,
    city: String,
    pincode: String
  },

  createdAt: { type: Date, default: Date.now }
});

ArtisanSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Artisan', ArtisanSchema);
