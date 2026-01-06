const Artisan = require('../models/Artisan');
const { GoogleGenerativeAI } = require('@google/generative-ai');

/* =========================
   AI SETUP (SAFE)
========================= */
let genAI = null;

if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

/* =========================
   REGISTER ARTISAN
========================= */
exports.registerArtisan = async (req, res) => {
  try {
    const {
      shopName,
      craft,
      story,
      experience,
      lat,
      lng,
      address,
      city,
      pincode
    } = req.body;

    /* ---------- Validation ---------- */
    if (!shopName || !craft || !story || !lat || !lng) {
      return res.status(400).json({
        success: false,
        error: 'Required fields are missing'
      });
    }

    /* ---------- AI Bio Generation ---------- */
    let aiBio = story; // fallback

    if (genAI) {
      try {
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

        const prompt = `
Write a short, elegant artisan bio based on this story.
Keep it authentic and professional.

Story:
"${story}"
`;

        const result = await model.generateContent(prompt);
        aiBio = result.response.text().trim();
      } catch (aiErr) {
        console.warn('AI generation failed, using raw story');
      }
    }

    /* ---------- Create Artisan ---------- */
    const artisan = await Artisan.create({
      shopName,
      craft,
      story,
      aiBio,
      experience,
      location: {
        type: 'Point',
        coordinates: [Number(lng), Number(lat)]
      },
      address: {
        fullAddress: address,
        city,
        pincode
      }
    });

    /* ---------- Success Response ---------- */
    return res.status(201).json({
      success: true,
      artisan
    });

  } catch (err) {
    console.error('Register artisan error:', err);

    return res.status(500).json({
      success: false,
      error: 'Failed to register artisan'
    });
  }
};

/* =========================
   SEARCH ARTISANS
========================= */
exports.searchArtisans = async (req, res) => {
  try {
    const { userLat, userLng } = req.query;

    if (!userLat || !userLng) {
      return res.status(400).json({
        success: false,
        error: 'Location required'
      });
    }

    const artisans = await Artisan.aggregate([
      {
        $geoNear: {
          near: {
            type: 'Point',
            coordinates: [Number(userLng), Number(userLat)]
          },
          distanceField: 'distance',
          spherical: true,
          distanceMultiplier: 0.001 // meters → km
        }
      },
      { $limit: 20 }
    ]);

    return res.status(200).json(artisans);

  } catch (err) {
    console.error('Search artisans error:', err);

    return res.status(500).json({
      success: false,
      error: 'Failed to search artisans'
    });
  }
};
