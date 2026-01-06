const API_BASE_URL = '/api/artisans';

/* =========================
   PAGE DETECTION
========================= */
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('artisanForm')) {
    initRegistrationLogic();
    initLivePreview();
  }

  if (document.querySelector('.artisan-grid')) {
    initExploreLogic();
  }
});

/* =========================
   ARTISAN REGISTRATION (SHOW GEMINI PREVIEW)
========================= */
function initRegistrationLogic() {
  const form = document.getElementById('artisanForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.innerText;

    btn.disabled = true;
    btn.innerText = 'AI IS CRAFTING YOUR STORY...';

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const fd = new FormData(form);

        const payload = {
          shopName: fd.get('shopName'),
          craft: fd.get('craft'),
          story: fd.get('story'),
          city: fd.get('city'),
          pincode: fd.get('pincode'),
          address: fd.get('address'),
          experience: fd.get('experience'),
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        };

        try {
          const res = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });

          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            throw new Error(errData.error || 'Server error');
          }

          /* ===== GEMINI RESPONSE ===== */
          const data = await res.json();
          const artisan = data.artisan;

          /* ===== SHOW AI PREVIEW ===== */
          const preview = document.getElementById('portfolioPreview');
          const content = document.getElementById('portfolioContent');

          preview.classList.remove('hidden');

          content.innerHTML = `
            <p class="text-xs uppercase tracking-widest text-antique-gold mb-4">
              ${artisan.craft}
            </p>

            <h3 class="text-3xl font-playfair mb-6">
              ${artisan.shopName}
            </h3>

            <p class="text-parchment/70 italic mb-8">
              "${artisan.aiBio}"
            </p>

            <div class="flex justify-between text-xs text-parchment/40">
              <span>${artisan.address?.city || ''}</span>
              <span>${artisan.experience || '—'} years experience</span>
            </div>
          `;

          preview.scrollIntoView({ behavior: 'smooth' });

          btn.innerText = 'PORTFOLIO GENERATED';

        } catch (err) {
          console.error('Registration error:', err);
          alert(err.message || 'Failed to register. Please try again.');
          btn.disabled = false;
          btn.innerText = originalText;
        }
      },
      () => {
        alert('Location permission required.');
        btn.disabled = false;
        btn.innerText = originalText;
      }
    );
  });
}

/* =========================
   LIVE PREVIEW (RAW STORY)
========================= */
function initLivePreview() {
  const form = document.getElementById('artisanForm');
  const preview = document.getElementById('portfolioPreview');
  const content = document.getElementById('portfolioContent');

  if (!form || !preview || !content) return;

  const inputs = form.querySelectorAll('input, textarea, select');
  inputs.forEach(i => i.addEventListener('input', update));

  function update() {
    preview.classList.remove('hidden');

    content.innerHTML = `
      <p class="text-xs uppercase tracking-widest text-antique-gold mb-4">
        ${form.craft.value || 'Your Craft'}
      </p>

      <h3 class="text-3xl font-playfair mb-6">
        ${form.shopName.value || 'Your Studio Name'}
      </h3>

      <p class="text-parchment/70 italic mb-8">
        "${form.story.value || 'Your story will appear here...'}"
      </p>

      <div class="flex justify-between text-xs text-parchment/40">
        <span>${form.city.value || 'Your City'}</span>
        <span>${form.experience.value || '—'} years experience</span>
      </div>
    `;
  }
}

/* =========================
   EXPLORE ARTISANS
========================= */
function initExploreLogic() {
  const grid = document.querySelector('.artisan-grid');

  grid.innerHTML = `
    <div class="col-span-full text-center py-20">
      Finding local artisans...
    </div>
  `;

  navigator.geolocation.getCurrentPosition(
    pos => load(pos.coords.latitude, pos.coords.longitude),
    () => load(26.9124, 75.7873)
  );

  async function load(lat, lng) {
    try {
      const res = await fetch(
        `${API_BASE_URL}/search?userLat=${lat}&userLng=${lng}`
      );

      if (!res.ok) throw new Error(`Server returned ${res.status}`);

      const artisans = await res.json();

      if (!artisans.length) {
        grid.innerHTML = `
          <div class="col-span-full text-center py-20">
            No artisans found nearby.
          </div>
        `;
        return;
      }

      grid.innerHTML = artisans.map(a => `
        <div class="artisan-card">
          <h3>${a.shopName}</h3>
          <p>${a.craft}</p>
          <p>"${a.aiBio || a.story}"</p>
          <span>${a.distance.toFixed(1)} km</span>
        </div>
      `).join('');
    } catch (err) {
      console.error('Load artisans error:', err);
      grid.innerHTML = `
        <div class="col-span-full text-center py-20 text-red-500">
          Failed to load artisans. Please refresh the page.
        </div>
      `;
    }
  }
}
