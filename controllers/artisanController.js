const Artisan = require('../models/Artisan');
const { generateArtisanBio } = require('../services/geminiService');
const { calculateDistance } = require('../services/locationService');

/* =====================================
   REGISTER ARTISAN
===================================== */
exports.registerArtisan = async (req, res) => {
  try {
    const {
      shopName,
      craft,
      story,
      city,
      pincode,
      address,
      experience,
      lat,
      lng
    } = req.body;

    // 1. Validate required fields
    if (!shopName || !craft || !story || lat == null || lng == null) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const latitude = Number(lat);
    const longitude = Number(lng);

    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      return res.status(400).json({ error: 'Invalid coordinates' });
    }

    // 2. Generate AI bio
    const aiBio = await generateArtisanBio(story, craft);

    // 3. Save artisan
    const artisan = await Artisan.create({
      shopName,
      craft,
      story,
      aiBio,
      experience,
      location: {
        type: 'Point',
        coordinates: [longitude, latitude] // GeoJSON: [lng, lat]
      },
      address: {
        fullAddress: address,
        city,
        pincode
      }
    });

    return res.status(201).json({
      message: 'Artisan portfolio created successfully',
      artisan
    });

  } catch (err) {
    console.error('Register Artisan Error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* =====================================
   SEARCH ARTISANS
===================================== */
exports.searchArtisans = async (req, res) => {
  try {
    const { userLat, userLng, craft } = req.query;

    if (userLat == null || userLng == null) {
      return res.status(400).json({ error: 'Location required' });
    }

    const latitude = Number(userLat);
    const longitude = Number(userLng);

    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      return res.status(400).json({ error: 'Invalid location coordinates' });
    }

    const query = {
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude]
          },
          $maxDistance: 50000 // 50 km
        }
      }
    };

    if (craft) {
      query.craft = craft;
    }

    const artisans = await Artisan.find(query).lean();

    const results = artisans.map(a => ({
      ...a,
      distance: calculateDistance(
        latitude,
        longitude,
        a.location.coordinates[1],
        a.location.coordinates[0]
      )
    }));

    return res.json(results);

  } catch (err) {
    console.error('Search Artisan Error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
