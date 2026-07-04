/* ============================================
   KAIFKSI — CAR DETAIL PAGE JAVASCRIPT
   ============================================ */

'use strict';

// ============================================
// NAVBAR (shared)
// ============================================
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  if (!navbar) return;

  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }
})();

// ============================================
// SCROLL REVEAL
// ============================================
(function initReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  reveals.forEach(el => obs.observe(el));
})();


// ============================================
// LOAD CAR DATA & RENDER PAGE
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const carId = params.get('car');
  const car = CARS[carId];

  if (!car) {
    // Redirect to home if car not found
    document.getElementById('detailRoot').innerHTML = `
      <div style="text-align:center;padding:200px 24px;">
        <h1 style="color:#39FF14;font-size:4rem;margin-bottom:16px;">404</h1>
        <p style="color:#B0B0B0;margin-bottom:32px;">Car not found in our collection.</p>
        <a href="index.html" class="btn-primary">← Back to Showroom</a>
      </div>`;
    return;
  }

  // Update document title
  document.title = `${car.brand} ${car.model} — Kaifksi Showroom`;

  // Update breadcrumb
  const breadcrumbEl = document.getElementById('detailCarBrandBreadcrumb');
  if (breadcrumbEl) breadcrumbEl.textContent = car.model;

  // ---- Render Hero ----
  document.getElementById('detailHeroImg').src = car.heroImg;
  document.getElementById('detailHeroImg').alt = `${car.brand} ${car.model}`;
  document.getElementById('detailCarBrand').textContent = car.brand;
  document.getElementById('detailCarName').textContent = car.model;
  document.getElementById('detailCarPrice').textContent = car.price;

  // ---- Quick Specs Bar ----
  const qsContainer = document.getElementById('quickSpecsInner');
  qsContainer.innerHTML = car.quickSpecs.map(s => `
    <div class="qspec">
      <span class="qspec-value">${s.value}<small style="font-size:0.55em;font-weight:600;">${s.unit}</small></span>
      <span class="qspec-label">${s.label}</span>
    </div>
  `).join('');

  // ---- Gallery ----
  const mainImg = document.getElementById('galleryMainImg');
  const thumbsContainer = document.getElementById('galleryThumbs');

  let currentImg = 0;
  const images = car.gallery;

  mainImg.src = images[0];
  mainImg.alt = `${car.brand} ${car.model} gallery`;

  images.forEach((src, i) => {
    const thumb = document.createElement('div');
    thumb.className = 'gallery-thumb' + (i === 0 ? ' active' : '');
    thumb.innerHTML = `<img src="${src}" alt="${car.brand} photo ${i + 1}" loading="lazy" />`;
    thumb.addEventListener('click', () => switchImage(i));
    thumbsContainer.appendChild(thumb);
  });

  const switchImage = (index) => {
    currentImg = index;
    mainImg.style.opacity = '0';
    setTimeout(() => {
      mainImg.src = images[index];
      mainImg.style.opacity = '1';
    }, 200);
    thumbsContainer.querySelectorAll('.gallery-thumb').forEach((t, i) => {
      t.classList.toggle('active', i === index);
    });
  };

  document.getElementById('galleryPrev').addEventListener('click', () => {
    switchImage((currentImg - 1 + images.length) % images.length);
  });

  document.getElementById('galleryNext').addEventListener('click', () => {
    switchImage((currentImg + 1) % images.length);
  });

  // ---- Description ----
  document.getElementById('carDescription').innerHTML = `
    <p class="detail-tagline" style="font-size:1.2rem;font-weight:600;color:#fff;margin-bottom:16px;font-style:italic;">"${car.tagline}"</p>
    <p style="color:#B0B0B0;line-height:1.8;">${car.description}</p>
  `;

  // ---- Specs Tables ----
  const renderSpecTable = (specData) => {
    return `<div class="specs-table">
      ${specData.map(([name, val]) => `
        <div class="spec-row">
          <span class="spec-name">${name}</span>
          <span class="spec-val">${val}</span>
        </div>
      `).join('')}
    </div>`;
  };

  document.getElementById('panelEngine').innerHTML = renderSpecTable(car.specs.engine);
  document.getElementById('panelPerformance').innerHTML = renderSpecTable(car.specs.performance);
  document.getElementById('panelFeatures').innerHTML = renderSpecTable(car.specs.features);

  // ---- Spec Tabs ----
  const tabs = document.querySelectorAll('.spec-tab');
  const panels = document.querySelectorAll('.spec-panel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.getAttribute('data-tab');
      document.getElementById(target).classList.add('active');
    });
  });

  // ---- Sidebar: car info ----
  document.getElementById('sidebarCarName').textContent = `${car.brand} ${car.model}`;
  document.getElementById('sidebarPrice').textContent = car.price;

  // ---- Related Cars ----
  const relatedGrid = document.getElementById('relatedGrid');
  const relatedCars = Object.values(CARS)
    .filter(c => c.id !== carId)
    .slice(0, 3);

  relatedGrid.innerHTML = relatedCars.map(c => `
    <a href="car-detail.html?car=${c.id}" class="car-card reveal">
      <div class="car-img-wrap">
        <img src="${c.gallery[0]}" alt="${c.brand} ${c.model}" loading="lazy" />
        <div class="car-hover-overlay"><span class="view-btn">View Details →</span></div>
      </div>
      <div class="car-info">
        <div class="car-meta">
          <span class="car-brand">${c.brand}</span>
          <span class="car-year">${c.year}</span>
        </div>
        <h3 class="car-name">${c.model}</h3>
        <div class="car-specs-row">
          <span>${c.quickSpecs[0].value} ${c.quickSpecs[0].unit}</span>
          <span>${c.quickSpecs[1].value}${c.quickSpecs[1].unit} 0-60</span>
          <span>${c.quickSpecs[2].value} ${c.quickSpecs[2].unit}</span>
        </div>
        <div class="car-footer">
          <span class="car-price">From <strong>${c.price}</strong></span>
          <span class="car-cta">Enquire →</span>
        </div>
      </div>
    </a>
  `).join('');

  // Re-observe new reveal elements
  const newReveals = relatedGrid.querySelectorAll('.reveal');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  newReveals.forEach(el => obs.observe(el));
});


// ============================================
// ENQUIRY FORM (Sidebar)
// ============================================
(function initEnquiryForm() {
  const form = document.getElementById('enquiryForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const success = document.getElementById('enquirySuccess');
    btn.disabled = true;
    btn.textContent = 'Sending…';
    setTimeout(() => {
      btn.disabled = false;
      btn.textContent = 'Send Enquiry';
      form.reset();
      if (success) {
        success.style.display = 'block';
        setTimeout(() => { success.style.display = 'none'; }, 4000);
      }
    }, 1600);
  });
})();

// ============================================
// NEWSLETTER FORM (Footer)
// ============================================
(function initNewsletter() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = document.getElementById('nlSubmit');
    const input = document.getElementById('nlEmail');
    if (btn) {
      btn.textContent = '✓';
      btn.style.background = 'white';
      input.value = '';
      setTimeout(() => { btn.textContent = '→'; btn.style.background = ''; }, 3000);
    }
  });
})();
