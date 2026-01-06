const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const generateArtisanBio = async (rawStory, craft) => {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `
        You are a premium brand storyteller for "Kalakaar Konnect". 
        Take the following raw story of a traditional artisan who practices ${craft}.
        Rewrite it into a professional, emotional, and authentic bio (max 150 words).
        Focus on heritage, the soul of the craft, and the artisan's dedication.
        Tone: Premium, Respectful, Heartfelt.
        
        Raw Story: "${rawStory}"
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Gemini AI Error:", error);
        return rawStory; // Fallback to raw story if AI fails
    }
};

module.exports = { generateArtisanBio };