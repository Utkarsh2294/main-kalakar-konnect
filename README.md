# 🎨 Kalakaar Konnect

Kalakaar Konnect is a **full-stack web platform** that connects **local artisans** with nearby patrons using **geolocation** and **AI-powered storytelling**.  
The platform helps artisans showcase their craft through AI-enhanced portfolios while enabling users to discover authentic craftsmanship around them.

---

## 🚀 Features

### 🧵 Artisan Registration
- Artisans can register their shop, craft, experience, and location.
- Stories are enhanced using **Google Gemini AI** to create professional, heritage-rich portfolios.
- Live portfolio preview while filling the registration form.

### 📍 Discover Nearby Artisans
- Users can explore artisans near their current location.
- Distance-based search using **MongoDB geospatial queries**.
- Results are dynamically rendered on the frontend.

### 🧠 AI-Powered Storytelling
- Raw artisan stories are transformed into polished narratives.
- Fallback mechanism ensures smooth experience even if AI fails.

### ⚡ User Experience
- Loading, empty, and error states handled gracefully.
- Clean UI with dynamic rendering.
- Frontend served directly from the backend (`public` folder).

---

## 🛠️ Tech Stack

### Frontend
- HTML
- CSS
- JavaScript
- Browser Geolocation API
- Dynamic DOM rendering

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- REST APIs
- MVC architecture

### AI Integration
- Google Gemini API

### Database
- MongoDB Atlas
- GeoJSON + `2dsphere` index for location-based search

---

## 📂 Project Structure

