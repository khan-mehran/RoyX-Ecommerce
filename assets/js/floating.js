/* ============================================================
   ROYX — FLOATING GRAPHICS SYSTEM
   ============================================================ */

const FloatingGraphics = (() => {

  function rand(min, max) { return Math.random() * (max - min) + min; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  const NEON_COLORS = ['rgba(0,212,255,', 'rgba(191,90,242,', 'rgba(0,119,182,'];

  /* --- Create DOM elements --- */
  function createBlob(opts = {}) {
    const el = document.createElement('div');
    el.className = 'float-element float-blob';
    const gradient = opts.purple
      ? 'linear-gradient(135deg,#03045A,#B400FF)'
      : 'linear-gradient(135deg,#03045A,#00B4D8)';
    Object.assign(el.style, {
      width:  `${opts.size || rand(200, 400)}px`,
      height: `${opts.size || rand(200, 400)}px`,
      background: gradient,
      top:   `${opts.top  !== undefined ? opts.top  : rand(-10, 80)}%`,
      left:  `${opts.left !== undefined ? opts.left : rand(-10, 90)}%`,
      opacity: `${rand(0.08, 0.18)}`,
      position: 'absolute',
      zIndex: '0',
      pointerEvents: 'none',
    });
    return el;
  }

  function createRing(opts = {}) {
    const el = document.createElement('div');
    el.className = 'float-element float-ring';
    const purple = opts.purple || Math.random() > 0.5;
    Object.assign(el.style, {
      width:  `${opts.size || rand(80, 200)}px`,
      height: `${opts.size || rand(80, 200)}px`,
      borderColor: purple ? 'rgba(191,90,242,0.2)' : 'rgba(0,212,255,0.2)',
      animationDuration: `${rand(18, 35)}s`,
      animationDirection: purple ? 'reverse' : 'normal',
      top:   `${opts.top  !== undefined ? opts.top  : rand(5, 85)}%`,
      left:  `${opts.left !== undefined ? opts.left : rand(5, 85)}%`,
      position: 'absolute',
      zIndex: '0',
      pointerEvents: 'none',
    });
    return el;
  }

  function createSparkle(opts = {}) {
    const el = document.createElement('span');
    el.className = 'float-element float-sparkle';
    el.textContent = pick(['✦', '✧', '✩', '✪', '✫', '✬', '✭', '★', '✨']);
    const color = pick(NEON_COLORS);
    Object.assign(el.style, {
      position: 'absolute',
      fontSize: `${rand(0.7, 1.8)}rem`,
      color: `${color}0.7)`,
      top:  `${opts.top  !== undefined ? opts.top  : rand(5, 90)}%`,
      left: `${opts.left !== undefined ? opts.left : rand(5, 90)}%`,
      animationDelay: `${rand(0, 3)}s`,
      animationDuration: `${rand(2, 5)}s`,
      zIndex: '0',
      pointerEvents: 'none',
    });
    return el;
  }

  function createOrbit(opts = {}) {
    const wrap = document.createElement('div');
    wrap.className = 'float-element float-orbit-wrap';
    const size = opts.size || rand(120, 260);
    const purple = opts.purple || Math.random() > 0.5;
    Object.assign(wrap.style, {
      width:  `${size}px`,
      height: `${size}px`,
      borderColor: purple ? 'rgba(191,90,242,0.18)' : 'rgba(0,212,255,0.15)',
      animationDuration: `${rand(14, 28)}s`,
      top:   `${opts.top  !== undefined ? opts.top  : rand(10, 80)}%`,
      left:  `${opts.left !== undefined ? opts.left : rand(10, 80)}%`,
      transform: 'translate(-50%,-50%)',
      position: 'absolute',
      zIndex: '0',
      pointerEvents: 'none',
    });
    const dot = document.createElement('div');
    dot.className = 'float-orbit-dot';
    dot.style.background = purple ? '#BF5AF2' : '#00D4FF';
    dot.style.boxShadow = `0 0 10px ${purple ? '#BF5AF2' : '#00D4FF'}`;
    wrap.appendChild(dot);
    return wrap;
  }

  /* --- GSAP animations --- */
  function animateBlob(el) {
    if (typeof gsap === 'undefined') return;
    gsap.to(el, {
      y: `${rand(-25, -10)}px`,
      x: `${rand(-12, 12)}px`,
      duration: rand(4, 8),
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
      delay: rand(0, 2)
    });
  }

  function animateSparkle(el) {
    if (typeof gsap === 'undefined') return;
    gsap.to(el, {
      opacity: rand(0.4, 1),
      scale: rand(0.6, 1.4),
      duration: rand(1.5, 4),
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
      delay: rand(0, 2)
    });
  }

  /* --- Public: inject into a container --- */
  function inject(selector, config = {}) {
    const container = typeof selector === 'string'
      ? document.querySelector(selector)
      : selector;
    if (!container) return;

    if (getComputedStyle(container).position === 'static') {
      container.style.position = 'relative';
    }
    container.style.overflow = container.style.overflow || 'hidden';

    const {
      blobs      = 2,
      rings      = 2,
      sparkles   = 4,
      orbits     = 1,
      positions  = {}
    } = config;

    for (let i = 0; i < blobs; i++) {
      const el = createBlob({ purple: i % 2 !== 0, ...positions.blobs?.[i] });
      container.appendChild(el);
      animateBlob(el);
    }

    for (let i = 0; i < rings; i++) {
      const el = createRing({ purple: i % 2 !== 0, ...positions.rings?.[i] });
      container.appendChild(el);
    }

    for (let i = 0; i < sparkles; i++) {
      const el = createSparkle(positions.sparkles?.[i] || {});
      container.appendChild(el);
      animateSparkle(el);
    }

    for (let i = 0; i < orbits; i++) {
      const el = createOrbit({ purple: i % 2 !== 0, ...positions.orbits?.[i] });
      container.appendChild(el);
    }
  }

  /* --- PARTICLE CANVAS --- */
  function initParticleCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    const colors = ['rgba(0,212,255,', 'rgba(191,90,242,', 'rgba(0,119,182,'];

    function resize() {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }

    class Particle {
      constructor() { this.reset(); }
      reset() {
        this.x  = Math.random() * canvas.width;
        this.y  = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.35;
        this.vy = (Math.random() - 0.5) * 0.35;
        this.r  = Math.random() * 1.8 + 0.5;
        this.a  = Math.random() * 0.5 + 0.15;
        this.c  = pick(colors);
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > canvas.width)  this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = `${this.c}${this.a})`;
        ctx.fill();
      }
    }

    resize();
    const count = window.innerWidth < 768 ? 40 : 70;
    for (let i = 0; i < count; i++) particles.push(new Particle());
    window.addEventListener('resize', resize);

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => { p.update(); p.draw(); });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 110) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0,212,255,${0.06 * (1 - d / 110)})`;
            ctx.lineWidth = 0.4;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(loop);
    }

    loop();
  }

  return { inject, initParticleCanvas, createBlob, createRing, createSparkle, createOrbit };
})();
