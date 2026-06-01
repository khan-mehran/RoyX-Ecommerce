/* ============================================================
   ROYX — GSAP ANIMATIONS
   ScrollTrigger · Hero · Marquee · Counter · Parallax
   ============================================================ */

const SurmeenAnimations = (() => {

  /* ------- HERO ENTRANCE ------- */
  function heroEntrance() {
    if (typeof gsap === 'undefined') return;

    const tl = gsap.timeline({ delay: 0.1 });

    tl.from('.hero-tag', { y: 30, opacity: 0, duration: 0.5, ease: 'power2.out' })
      .from('.hero-title .word span', {
        y: 80, opacity: 0, stagger: 0.08, duration: 0.75, ease: 'power4.out'
      }, '-=0.2')
      .from('.hero-subtitle', { y: 30, opacity: 0, duration: 0.6, ease: 'power2.out' }, '-=0.4')
      .from('.hero-cta > *', { y: 20, opacity: 0, scale: 0.9, stagger: 0.15, duration: 0.5, ease: 'back.out(1.5)' }, '-=0.3')
      .from('.slider-btn, .slider-dots', { opacity: 0, duration: 0.4 }, '-=0.2');
  }

  /* ------- SCROLL TRIGGER FADE-UPS ------- */
  function scrollFadeUps() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray('.animate-up').forEach(el => {
      gsap.from(el, {
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
        y: 55, opacity: 0, duration: 0.75, ease: 'power3.out'
      });
    });

    gsap.utils.toArray('.animate-left').forEach(el => {
      gsap.from(el, {
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
        x: -50, opacity: 0, duration: 0.75, ease: 'power3.out'
      });
    });

    gsap.utils.toArray('.animate-right').forEach(el => {
      gsap.from(el, {
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
        x: 50, opacity: 0, duration: 0.75, ease: 'power3.out'
      });
    });

    gsap.utils.toArray('.animate-scale').forEach(el => {
      gsap.from(el, {
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
        scale: 0.88, opacity: 0, duration: 0.7, ease: 'back.out(1.4)'
      });
    });
  }

  /* ------- STAGGER GRIDS ------- */
  function staggerGrids() {
    if (typeof gsap === 'undefined') return;

    // Fade-in only — no y movement so all cards appear at the same position
    gsap.utils.toArray('.stagger-grid').forEach(grid => {
      gsap.from(grid.children, {
        scrollTrigger: { trigger: grid, start: 'top 92%', toggleActions: 'play none none none' },
        opacity: 0, stagger: 0.06, duration: 0.5, ease: 'power1.out'
      });
    });

    gsap.utils.toArray('.stagger-list').forEach(list => {
      gsap.from(list.children, {
        scrollTrigger: { trigger: list, start: 'top 90%', toggleActions: 'play none none none' },
        x: -20, stagger: 0.06, duration: 0.5, ease: 'power2.out'
      });
    });
  }

  /* ------- SECTION TITLE UNDERLINE --- */
  function sectionUnderlines() {
    if (typeof ScrollTrigger === 'undefined') return;

    document.querySelectorAll('.section-title .underline-draw').forEach(line => {
      ScrollTrigger.create({
        trigger: line.closest('.section-title'),
        start: 'top 85%',
        once: true,
        onEnter() {
          line.closest('.section-title').classList.add('drawn');
        }
      });
    });
  }

  /* ------- ANNOUNCEMENT MARQUEE ------- */
  function announcementMarquee() {
    if (typeof gsap === 'undefined') return;

    const track = document.querySelector('.announcement-inner');
    if (!track) return;

    gsap.to(track, {
      x: '-50%',
      duration: 22,
      ease: 'none',
      repeat: -1
    });
  }

  /* ------- REVIEWS MARQUEE ------- */
  function reviewsMarquee() {
    if (typeof gsap === 'undefined') return;

    document.querySelectorAll('.reviews-track').forEach(track => {
      const isRTL = track.classList.contains('rtl');
      const total = track.scrollWidth / 2;

      gsap.to(track, {
        x: isRTL ? total : -total,
        duration: isRTL ? 28 : 32,
        ease: 'none',
        repeat: -1
      });

      track.addEventListener('mouseenter', () => gsap.globalTimeline.pause());
      track.addEventListener('mouseleave', () => gsap.globalTimeline.resume());
    });
  }

  /* ------- COUNTER ANIMATIONS ------- */
  function counters() {
    if (typeof gsap === 'undefined') return;

    document.querySelectorAll('[data-count]').forEach(el => {
      const target = parseInt(el.getAttribute('data-count'));
      const suffix = el.getAttribute('data-suffix') || '';

      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter() {
          gsap.to(el, {
            textContent: target,
            duration: 2,
            ease: 'power1.out',
            snap: { textContent: 1 },
            onUpdate() {
              el.textContent = Math.round(parseFloat(el.textContent)).toLocaleString() + suffix;
            }
          });
        }
      });
    });
  }

  /* ------- PARALLAX --- */
  function parallax() {
    if (typeof gsap === 'undefined') return;

    gsap.utils.toArray('.parallax-img').forEach(img => {
      const section = img.closest('.parallax-section') || img.parentElement;
      gsap.to(img, {
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1.5 },
        yPercent: -18,
        ease: 'none'
      });
    });
  }

  /* ------- NAVBAR REVEAL ------- */
  function navbarReveal() {
    if (typeof gsap === 'undefined') return;
    // Only fade — no y movement to prevent overlapping the announcement bar
    gsap.from('#navbar', { opacity: 0, duration: 0.5, ease: 'power2.out', delay: 0.1 });
  }

  /* ------- PRODUCT CARD HOVER GSAP ------- */
  function cardHovers() {
    if (typeof gsap === 'undefined') return;

    document.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('mouseenter', () => {
        gsap.to(card, { y: -8, duration: 0.35, ease: 'power2.out' });
      });
      card.addEventListener('mouseleave', () => {
        gsap.to(card, { y: 0, duration: 0.4, ease: 'power2.out' });
      });
    });
  }

  /* ------- FEATURED BANNER SPARKLES ------- */
  function bannerSparkles() {
    if (typeof gsap === 'undefined') return;

    document.querySelectorAll('.banner-sparkle').forEach((el, i) => {
      gsap.to(el, {
        y: '-=20',
        x: `+=${Math.random() * 10 - 5}`,
        scale: Math.random() * 0.5 + 0.8,
        opacity: Math.random() * 0.5 + 0.5,
        duration: 2 + Math.random() * 2,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        delay: i * 0.4
      });
    });
  }

  /* ------- SCROLL PROGRESS BAR ------- */
  function scrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;

    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;
      const total    = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = `${(scrolled / total) * 100}%`;
    }, { passive: true });
  }

  /* ------- INIT ALL ------- */
  function init() {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    navbarReveal();
    heroEntrance();
    scrollFadeUps();
    staggerGrids();
    sectionUnderlines();
    announcementMarquee();
    reviewsMarquee();
    counters();
    parallax();
    bannerSparkles();
    scrollProgress();

    setTimeout(cardHovers, 500);
  }

  return { init, heroEntrance, counters };
})();
