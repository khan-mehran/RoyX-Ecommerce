/* ============================================================
   ROYX — MAIN JS
   Theme · Navbar · Mobile Menu · Hero Slider · Search · Init
   ============================================================ */

/* ------- THEME ------- */
const ThemeManager = (() => {
  const KEY = 'royx-theme';

  function get()    { return localStorage.getItem(KEY) || 'dark'; }
  function isDark() { return get() === 'dark'; }

  function apply(theme) {
    if (theme === 'light') {
      document.documentElement.classList.add('light-mode');
    } else {
      document.documentElement.classList.remove('light-mode');
    }
    localStorage.setItem(KEY, theme);
    document.querySelectorAll('.theme-icon-sun').forEach(i => {
      i.style.display = theme === 'dark' ? 'block' : 'none';
    });
    document.querySelectorAll('.theme-icon-moon').forEach(i => {
      i.style.display = theme === 'light' ? 'block' : 'none';
    });
  }

  function toggle() {
    document.body.classList.add('theme-transitioning');
    apply(isDark() ? 'light' : 'dark');
    if (typeof gsap !== 'undefined') {
      gsap.from(document.body, { opacity: 0.75, duration: 0.35 });
    }
    setTimeout(() => document.body.classList.remove('theme-transitioning'), 500);
  }

  function init() {
    apply(get());
    document.querySelectorAll('#theme-toggle, .theme-toggle-btn').forEach(btn => {
      btn.addEventListener('click', toggle);
    });
  }

  return { init, get, isDark };
})();

/* ------- NAVBAR SCROLL ------- */
const Navbar = (() => {
  function init() {
    const nav = document.getElementById('navbar');
    const sections = document.querySelectorAll('section[id]');
    const links = document.querySelectorAll('.nav-link[href]');

    if (!nav) return;

    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 60);

      // Active link
      let current = '';
      sections.forEach(sec => {
        if (window.scrollY >= sec.offsetTop - 140) current = sec.id;
      });
      links.forEach(link => {
        const href = link.getAttribute('href') || '';
        link.classList.toggle('active', href.includes(`#${current}`) || href === `#${current}`);
      });
    }, { passive: true });
  }

  return { init };
})();

/* ------- MOBILE MENU ------- */
const MobileMenu = (() => {
  function init() {
    const burger  = document.querySelector('.hamburger');
    const overlay = document.querySelector('.mobile-nav-overlay');
    if (!burger || !overlay) return;

    burger.addEventListener('click', () => {
      const open = overlay.classList.toggle('open');
      burger.classList.toggle('active', open);
      document.body.style.overflow = open ? 'hidden' : '';

      if (open && typeof gsap !== 'undefined') {
        gsap.from('.mobile-nav-link', { x: -30, opacity: 0, stagger: 0.07, duration: 0.4, ease: 'power2.out' });
      }
    });

    overlay.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        overlay.classList.remove('open');
        burger.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  return { init };
})();

/* ------- HERO SLIDER ------- */
const HeroSlider = (() => {
  let current = 0;
  let timer;

  function go(idx) {
    const slides = document.querySelectorAll('.hero-slide');
    const dots   = document.querySelectorAll('.slider-dot');
    if (!slides.length) return;

    slides[current].classList.remove('active');
    dots[current]?.classList.remove('active');

    current = (idx + slides.length) % slides.length;

    const next = slides[current];
    next.classList.add('active');
    dots[current]?.classList.add('active');

    if (typeof gsap !== 'undefined') {
      const title = next.querySelector('.hero-title .word span');
      const sub   = next.querySelector('.hero-subtitle');
      const cta   = next.querySelectorAll('.hero-cta > *');
      const tl = gsap.timeline();
      if (title) tl.from(title, { y: 60, opacity: 0, stagger: 0.07, duration: 0.7, ease: 'power3.out' });
      if (sub)   tl.from(sub,  { y: 25, opacity: 0, duration: 0.5 }, '-=0.4');
      if (cta.length) tl.from(cta, { y: 15, opacity: 0, stagger: 0.12, duration: 0.4 }, '-=0.3');
    }
  }

  function next() { clearInterval(timer); go(current + 1); start(); }
  function prev() { clearInterval(timer); go(current - 1); start(); }
  function start() { timer = setInterval(() => go(current + 1), 5000); }

  function init() {
    const slides = document.querySelectorAll('.hero-slide');
    if (!slides.length) return;

    slides[0].classList.add('active');
    document.querySelector('.slider-dot')?.classList.add('active');

    document.querySelector('.slider-next')?.addEventListener('click', next);
    document.querySelector('.slider-prev')?.addEventListener('click', prev);

    document.querySelectorAll('.slider-dot').forEach((dot, i) => {
      dot.addEventListener('click', () => { clearInterval(timer); go(i); start(); });
    });

    start();

    // Touch swipe
    let startX = 0;
    const slider = document.querySelector('.hero-slider');
    slider?.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    slider?.addEventListener('touchend', e => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) diff > 0 ? next() : prev();
    }, { passive: true });
  }

  return { init };
})();

/* ------- SEARCH OVERLAY ------- */
const SearchOverlay = (() => {
  function init() {
    const overlay    = document.getElementById('search-overlay');
    const input      = document.getElementById('search-input');
    const openBtns   = document.querySelectorAll('.search-open-btn');
    const closeBtns  = document.querySelectorAll('.search-close');

    if (!overlay) return;

    function open() {
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
      setTimeout(() => input?.focus(), 200);
    }

    function close() {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }

    openBtns.forEach(btn => btn.addEventListener('click', open));
    closeBtns.forEach(btn => btn.addEventListener('click', close));
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  return { init };
})();

/* ------- ACCORDION ------- */
function initAccordions() {
  document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const body = header.nextElementSibling;
      const isOpen = body.style.height && body.style.height !== '0px';
      const icon = header.querySelector('.accordion-icon');

      if (isOpen) {
        if (typeof gsap !== 'undefined') {
          gsap.to(body, { height: 0, duration: 0.35, ease: 'power2.inOut' });
        } else {
          body.style.height = '0px';
        }
        if (icon) icon.style.transform = 'rotate(0deg)';
      } else {
        const inner = body.querySelector('.accordion-body-inner');
        const h = inner.offsetHeight;
        if (typeof gsap !== 'undefined') {
          gsap.fromTo(body, { height: 0 }, { height: h, duration: 0.35, ease: 'power2.inOut' });
        } else {
          body.style.height = h + 'px';
        }
        if (icon) icon.style.transform = 'rotate(180deg)';
      }
    });
  });
}

/* ------- FILTER SIDEBAR TOGGLE (mobile) ------- */
function initFilterToggle() {
  const btn = document.querySelector('.filter-toggle-btn');
  const sidebar = document.querySelector('.filter-sidebar');
  if (!btn || !sidebar) return;

  btn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });
}

/* ------- BACK TO TOP ------- */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ------- SCROLL SMOOTH FOR ANCHOR LINKS ------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ------- QUANTITY SELECTOR ------- */
function initQtySelectors() {
  document.querySelectorAll('.qty-selector').forEach(wrap => {
    const val     = wrap.querySelector('.qty-val');
    const minusBtn = wrap.querySelector('[data-action="minus"]');
    const plusBtn  = wrap.querySelector('[data-action="plus"]');
    if (!val) return;

    let qty = parseInt(val.textContent) || 1;

    function update(n) {
      qty = Math.max(1, Math.min(10, qty + n));
      if (typeof gsap !== 'undefined') {
        gsap.fromTo(val, { y: n > 0 ? -10 : 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.2 });
      }
      val.textContent = qty;
      const input = wrap.closest('form')?.querySelector('input[name="quantity"]');
      if (input) input.value = qty;
    }

    minusBtn?.addEventListener('click', () => update(-1));
    plusBtn?.addEventListener('click',  () => update(1));
  });
}

/* ------- GALLERY THUMBNAILS ------- */
function initGallery() {
  const mainImg   = document.querySelector('.gallery-main img');
  const thumbs    = document.querySelectorAll('.gallery-thumb');
  if (!mainImg || !thumbs.length) return;

  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      thumbs.forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      const src = thumb.querySelector('img')?.src;
      if (!src) return;

      if (typeof gsap !== 'undefined') {
        gsap.fromTo(mainImg, { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out', onStart() { mainImg.src = src; } });
      } else {
        mainImg.src = src;
      }
    });
  });

  thumbs[0]?.classList.add('active');
}

/* ------- INIT ALL ------- */
document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  Navbar.init();
  MobileMenu.init();
  HeroSlider.init();
  SearchOverlay.init();
  initAccordions();
  initFilterToggle();
  initBackToTop();
  initSmoothScroll();
  initQtySelectors();
  initGallery();

  // Cart
  if (typeof SurmeenCart !== 'undefined') SurmeenCart.init();

  // Product grids
  if (typeof initProductGrids !== 'undefined') initProductGrids();

  // Floating graphics
  if (typeof FloatingGraphics !== 'undefined') {
    FloatingGraphics.inject('.hero-slide.active .hero-bg', { blobs: 2, rings: 2, sparkles: 5, orbits: 1 });
    FloatingGraphics.inject('.newsletter-section', { blobs: 1, rings: 1, sparkles: 3, orbits: 0 });
    FloatingGraphics.initParticleCanvas('hero-canvas');
  }

  // GSAP animations
  if (typeof SurmeenAnimations !== 'undefined') {
    SurmeenAnimations.init();
  }
});
