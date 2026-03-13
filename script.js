/* ═══════════════════════════════════════════════
   BOGS SOAP WEBSITE — script.js
   Animations, Interactions, Performance
═══════════════════════════════════════════════ */

'use strict';

/* ── UTILITIES ──────────────────────────────── */
const qs  = (s, ctx = document) => ctx.querySelector(s);
const qsa = (s, ctx = document) => [...ctx.querySelectorAll(s)];

/* ════════════════════════════════════════════════
   1. NAVBAR — scroll state + hamburger
════════════════════════════════════════════════ */
(function initNavbar() {
  const navbar    = qs('#navbar');
  const hamburger = qs('#hamburger');
  const navLinks  = qs('#navLinks');
  const links     = qsa('.nav-link');

  let lastY = 0;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 60);
    lastY = y;
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  links.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  // Close mobile nav on outside click
  document.addEventListener('click', e => {
    if (navLinks.classList.contains('open') &&
        !navLinks.contains(e.target) &&
        !hamburger.contains(e.target)) {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    }
  });
})();

/* ════════════════════════════════════════════════
   2. HERO PARTICLES — requestAnimationFrame
════════════════════════════════════════════════ */
(function initParticles() {
  const container = qs('#heroParticles');
  if (!container) return;

  const COUNT = 28;
  const particles = [];

  for (let i = 0; i < COUNT; i++) {
    const p = document.createElement('div');
    p.className = 'particle';

    const size   = Math.random() * 6 + 2;
    const isPale = Math.random() > 0.5;
    const colors = isPale
      ? ['rgba(163,191,126,', 'rgba(200,168,78,', 'rgba(245,240,232,']
      : ['rgba(74,122,74,',   'rgba(45,90,45,',  'rgba(28,58,28,'];
    const col = colors[Math.floor(Math.random() * colors.length)];
    const alpha = Math.random() * 0.35 + 0.05;

    p.style.cssText = `
      width:${size}px; height:${size}px;
      background:${col}${alpha});
      left:${Math.random() * 100}%;
      top:${Math.random() * 100}%;
      will-change: transform;
    `;

    container.appendChild(p);

    particles.push({
      el: p,
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4 - 0.15,
      size,
      life: Math.random()
    });
  }

  let heroVisible = true;
  const heroObs = new IntersectionObserver(([e]) => {
    heroVisible = e.isIntersecting;
  });
  heroObs.observe(qs('.hero'));

  let raf;
  function animate() {
    raf = requestAnimationFrame(animate);
    if (!heroVisible) return;

    const W = container.offsetWidth;
    const H = container.offsetHeight;

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;

      p.el.style.transform = `translate(${p.x}px, ${p.y}px)`;
    });
  }
  animate();
})();

/* ════════════════════════════════════════════════
   3. PARALLAX — hero background
════════════════════════════════════════════════ */
(function initParallax() {
  const hero   = qs('.hero');
  const bgLayer= qs('.hero-bg-layer');
  const content= qs('.hero-content');
  if (!hero || !bgLayer) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const limit = hero.offsetHeight;
        if (y <= limit) {
          bgLayer.style.transform  = `translateY(${y * 0.35}px)`;
          content.style.transform  = `translateY(${y * 0.15}px)`;
          content.style.opacity    = `${1 - y / (limit * 0.8)}`;
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

/* ════════════════════════════════════════════════
   4. INTERSECTION OBSERVER — scroll reveals
════════════════════════════════════════════════ */
(function initReveal() {
  const options = { threshold: 0.12, rootMargin: '0px 0px -40px 0px' };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        // Stagger children if it's a grid parent
        const delay = el.dataset.delay || 0;
        setTimeout(() => {
          el.classList.add('visible');
        }, delay * 1000);
        observer.unobserve(el);
      }
    });
  }, options);

  // Observe .reveal elements with staggered delays
  const groups = qsa('.products-grid, .benefits-grid, .ingredients-grid');
  groups.forEach(grid => {
    const children = qsa('.reveal', grid);
    children.forEach((child, i) => {
      child.dataset.delay = i * 0.08;
    });
  });

  qsa('.reveal').forEach(el => observer.observe(el));

  // Timeline items
  const tlObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const items = qsa('.tl-item', entry.target);
        items.forEach((item, i) => {
          setTimeout(() => item.classList.add('visible'), i * 180);
        });
        tlObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  const timeline = qs('.timeline');
  if (timeline) tlObs.observe(timeline);
})();

/* ════════════════════════════════════════════════
   5. BUTTON RIPPLE EFFECT
════════════════════════════════════════════════ */
(function initRipples() {
  function addRipple(e) {
    const btn  = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x    = e.clientX - rect.left - size / 2;
    const y    = e.clientY - rect.top  - size / 2;

    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.cssText = `
      width:${size}px; height:${size}px;
      left:${x}px; top:${y}px;
    `;

    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  }

  qsa('.cta-btn, .buy-btn, .submit-btn').forEach(btn => {
    btn.addEventListener('click', addRipple);
  });
})();

/* ════════════════════════════════════════════════
   6. PRODUCT CARDS — quick view / modal
════════════════════════════════════════════════ */
(function initProductModal() {
  const overlay    = qs('#modalOverlay');
  const modal      = qs('#modal');
  const modalClose = qs('#modalClose');
  const modalContent = qs('#modalContent');

  const productData = [
    {
      name: 'Lavender Relax',
      emoji: '🌿',
      price: '₹ 149',
      desc: 'Calming lavender essential oils with shea butter for deep moisture. Perfect for unwinding after a long day. Cured for 4 weeks for a long-lasting, silky lather.',
      tags: ['Lavender EO', 'Shea Butter', 'Coconut Oil', 'Oat Extract'],
      bg: 'linear-gradient(135deg,#b8a0c8,#e0c8f0)'
    },
    {
      name: 'Lemon Fresh',
      emoji: '🍋',
      price: '₹ 139',
      desc: 'Zesty lemon zest and tea tree oil combine for an energizing morning cleanse. Antibacterial and uplifting, this bar is perfect for oily and combination skin.',
      tags: ['Lemon Zest', 'Tea Tree Oil', 'Coconut Oil', 'Vitamin E'],
      bg: 'linear-gradient(135deg,#c8e0a0,#ecf8d0)'
    },
    {
      name: 'Charcoal Detox',
      emoji: '🖤',
      price: '₹ 159',
      desc: 'Activated bamboo charcoal draws out impurities and excess oils. Ideal for deep pore cleansing. A favourite for city dwellers and oily skin types.',
      tags: ['Activated Charcoal', 'Tea Tree', 'Castor Oil', 'Bentonite Clay'],
      bg: 'linear-gradient(135deg,#3a3a3a,#6e6e6e)'
    },
    {
      name: 'Honey Oat',
      emoji: '🍯',
      price: '₹ 145',
      desc: 'Raw honey and colloidal oatmeal soothe and nourish sensitive skin. Gentle enough for daily use, rich enough to feel indulgent.',
      tags: ['Raw Honey', 'Colloidal Oatmeal', 'Shea Butter', 'Almond Oil'],
      bg: 'linear-gradient(135deg,#d4a853,#f0d4a0)'
    }
  ];

  qsa('.quick-view').forEach((btn, i) => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const d = productData[i];
      if (!d) return;

      const tagsHTML = d.tags.map(t =>
        `<span style="display:inline-block;padding:4px 12px;margin:4px 4px 0 0;background:rgba(74,122,74,0.1);border-radius:100px;font-size:12px;color:var(--green-mid)">${t}</span>`
      ).join('');

      modalContent.innerHTML = `
        <div style="height:160px;border-radius:16px;background:${d.bg};display:flex;align-items:center;justify-content:center;font-size:3rem;margin-bottom:24px">
          ${d.emoji}
        </div>
        <h3>${d.name}</h3>
        <p>${d.desc}</p>
        <div style="margin:12px 0">${tagsHTML}</div>
        <div class="modal-price">${d.price} <span style="font-size:0.8rem;color:var(--text-light);font-family:var(--font-body)">per bar</span></div>
        <button class="buy-btn-full" onclick="alert('Thank you! We will contact you soon. 💚')">
          Add to Cart
        </button>
      `;
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeModal() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  modalClose.addEventListener('click', closeModal);
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });
})();

/* ════════════════════════════════════════════════
   7. GALLERY LIGHTBOX
════════════════════════════════════════════════ */
(function initLightbox() {
  const lightbox  = qs('#lightbox');
  const lbClose   = qs('#lbClose');
  const lbPrev    = qs('#lbPrev');
  const lbNext    = qs('#lbNext');
  const lbImg     = qs('#lbImg');
  const lbCaption = qs('#lbCaption');

  const items = qsa('.gallery-item');
  let current = 0;

  const bgData = items.map(el => ({
    bg:      el.style.background,
    caption: el.querySelector('.gallery-overlay span')?.textContent || ''
  }));

  function open(idx) {
    current = ((idx % items.length) + items.length) % items.length;
    const d = bgData[current];
    lbImg.style.background = d.bg;
    lbCaption.textContent  = d.caption;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  items.forEach((item, i) => item.addEventListener('click', () => open(i)));
  lbClose.addEventListener('click', close);
  lbPrev.addEventListener('click', () => open(current - 1));
  lbNext.addEventListener('click', () => open(current + 1));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) close(); });
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') open(current - 1);
    if (e.key === 'ArrowRight') open(current + 1);
  });

  // Touch swipe
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) dx < 0 ? open(current + 1) : open(current - 1);
  });
})();

/* ════════════════════════════════════════════════
   8. CONTACT FORM
════════════════════════════════════════════════ */
(function initContactForm() {
  const form    = qs('#contactForm');
  const success = qs('#formSuccess');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('.submit-btn');
    btn.textContent = 'Sending…';
    btn.style.opacity = '0.7';
    btn.disabled = true;

    setTimeout(() => {
      btn.style.display = 'none';
      success.classList.add('show');
      form.reset();
    }, 1200);
  });
})();

/* ════════════════════════════════════════════════
   9. BUY BUTTON INTERACTIONS
════════════════════════════════════════════════ */
(function initBuyButtons() {
  qsa('.buy-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      const span = this.querySelector('span');
      const original = span.textContent;
      span.textContent = '✓ Added!';
      this.style.background = 'var(--green-light)';
      setTimeout(() => {
        span.textContent = original;
        this.style.background = '';
      }, 1800);
    });
  });
})();

/* ════════════════════════════════════════════════
   10. SMOOTH SCROLL — nav links
════════════════════════════════════════════════ */
(function initSmoothScroll() {
  qsa('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();

      const navH = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--nav-h'));
      const top = target.getBoundingClientRect().top + window.scrollY - navH;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ════════════════════════════════════════════════
   11. LAZY LOADING IMAGES
════════════════════════════════════════════════ */
(function initLazyLoad() {
  if ('loading' in HTMLImageElement.prototype) {
    qsa('img[data-src]').forEach(img => { img.src = img.dataset.src; });
  } else {
    const lazyObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.src = e.target.dataset.src;
          lazyObs.unobserve(e.target);
        }
      });
    });
    qsa('img[data-src]').forEach(img => lazyObs.observe(img));
  }
})();

/* ════════════════════════════════════════════════
   12. ANIMATED COUNTER (about section)
════════════════════════════════════════════════ */
(function initCounters() {
  // Hero logo floating animation
  const heroLogo = qs('.hero-logo');
  if (heroLogo) {
    heroLogo.classList.add('float-animate');
  }
})();

/* ════════════════════════════════════════════════
   13. INGREDIENT CARD — tilt effect
════════════════════════════════════════════════ */
(function initCardTilt() {
  qsa('.ing-card, .benefit-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 12;
      const y = ((e.clientY - rect.top)  / rect.height - 0.5) * 12;
      card.style.transform = `perspective(600px) rotateY(${x}deg) rotateX(${-y}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.4s var(--ease-out)';
    });
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s ease';
    });
  });
})();

/* ════════════════════════════════════════════════
   14. ACTIVE NAV HIGHLIGHT
════════════════════════════════════════════════ */
(function initActiveNav() {
  const sections = qsa('section[id]');
  const navLinks = qsa('.nav-link');
  const navH = 80;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(l => l.classList.remove('active'));
        const active = qs(`.nav-link[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: `-${navH}px 0px -60% 0px` });

  sections.forEach(s => obs.observe(s));
})();

/* ════════════════════════════════════════════════
   15. PAGE LOAD — stagger reveal for hero
════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Ensure hero elements are primed
  document.body.classList.add('loaded');

  // Scroll to top on load
  if (window.scrollY === 0) {
    qsa('.hero .fade-up').forEach(el => {
      el.style.opacity = '0';
    });
  }
});

/* ════════════════════════════════════════════════
   16. ACTIVE NAV LINK STYLE
════════════════════════════════════════════════ */
const style = document.createElement('style');
style.textContent = `
  .nav-link.active { color: var(--green-mid); }
  .nav-link.active::after { width: 100% !important; }
`;
document.head.appendChild(style);

/* ════════════════════════════════════════════════
   17. PRODUCT CARD — enter animation reset
════════════════════════════════════════════════ */
(function initProductCardEnter() {
  qsa('.product-card').forEach((card, i) => {
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
          card.style.transition = `opacity 0.6s ease, transform 0.6s var(--ease-out)`;
        }, i * 100);
        obs.unobserve(card);
      }
    }, { threshold: 0.1 });

    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    obs.observe(card);
  });
})();

console.log('%cBOGS Soap Co. 🌿', 'color:#4a7a4a;font-size:16px;font-weight:bold;');
console.log('%cHandcrafted by St. Paul\'s School, Darjeeling', 'color:#2d5a2d;font-size:12px;');
