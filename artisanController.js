const Artisan = require('../models/Artisan');
const { generateArtisanBio } = require('../services/geminiService');
const { calculateDistance } = require('../services/locationService');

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

    if (!shopName || !craft || !story || !lat || !lng) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const aiBio = await generateArtisanBio(story, craft);

    const artisan = await Artisan.create({
      shopName,
      craft,
      story,
      aiBio,
      experience,
      location: {
        coordinates: [Number(lng), Number(lat)]
      },
      address: {
        fullAddress: address,
        city,
        pincode
      }
    });

    res.status(201).json(artisan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.searchArtisans = async (req, res) => {
  try {
    const { userLat, userLng, craft } = req.query;

    if (!userLat || !userLng) {
      return res.status(400).json({ error: 'Location required' });
    }

    const query = {
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [Number(userLng), Number(userLat)]
          },
          $maxDistance: 50000
        }
      }
    };

    if (craft) query.craft = craft;

    const artisans = await Artisan.find(query);

    const results = artisans.map(a => ({
      ...a._doc,
      distance: calculateDistance(
        userLat,
        userLng,
        a.location.coordinates[1],
        a.location.coordinates[0]
      )
    }));

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
