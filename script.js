/* ═══════════════════════════════════════════════════════════
   EID AL-ADHA GREETING — SCRIPT.JS
   Handles: Loading screen · Star canvas · Scroll reveal ·
            Quotes carousel · Parallax · Ambient music toggle
═══════════════════════════════════════════════════════════ */

'use strict';

/* ── 1. LOADING SCREEN ── */
(function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;

  // Hide loader after a short cinematic delay
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      // Trigger hero reveal after loader fades
      setTimeout(() => {
        document.querySelectorAll('.hero .reveal').forEach(el => {
          el.classList.add('visible');
        });
      }, 300);
    }, 1800); // 1.8s cinematic pause
  });
})();


/* ── 2. STAR FIELD CANVAS ── */
(function initStars() {
  const canvas = document.getElementById('starsCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let stars = [];
  let W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createStars(count) {
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x:       Math.random() * W,
        y:       Math.random() * H,
        r:       Math.random() * 1.6 + 0.2,
        alpha:   Math.random(),
        speed:   Math.random() * 0.008 + 0.002,
        // twinkle phase offset
        phase:   Math.random() * Math.PI * 2,
        // golden tint probability
        golden:  Math.random() < 0.12
      });
    }
  }

  let frame = 0;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    frame++;

    for (const s of stars) {
      // Twinkle via sine wave
      const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(frame * s.speed + s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.golden
        ? `rgba(240,192,64,${twinkle * 0.9})`
        : `rgba(255,250,235,${twinkle * 0.75})`;
      ctx.fill();
    }

    requestAnimationFrame(draw);
  }

  function init() {
    resize();
    createStars(220);
    draw();
  }

  window.addEventListener('resize', () => {
    resize();
    createStars(220);
  });

  init();
})();


/* ── 3. SCROLL REVEAL (Intersection Observer) ── */
(function initReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // fire once
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealEls.forEach(el => observer.observe(el));
})();


/* ── 4. QUOTES CAROUSEL ── */
(function initCarousel() {
  const slides = document.querySelectorAll('.quote-slide');
  const dots   = document.querySelectorAll('.quotes-carousel__dots .dot');
  const prev   = document.querySelector('.arrow--prev');
  const next   = document.querySelector('.arrow--next');
  if (!slides.length) return;

  let current   = 0;
  let autoTimer = null;

  function goTo(index) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function startAuto() {
    autoTimer = setInterval(() => goTo(current + 1), 5000);
  }

  function resetAuto() {
    clearInterval(autoTimer);
    startAuto();
  }

  // Arrow clicks
  if (prev) prev.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
  if (next) next.addEventListener('click', () => { goTo(current + 1); resetAuto(); });

  // Dot clicks
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goTo(i); resetAuto(); });
  });

  // Touch swipe support
  let touchStartX = 0;
  const track = document.querySelector('.quotes-carousel__track');
  if (track) {
    track.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
    track.addEventListener('touchend',   e => {
      const delta = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 40) { goTo(delta > 0 ? current - 1 : current + 1); resetAuto(); }
    }, { passive: true });
  }

  startAuto();
})();


/* ── 5. HERO PARALLAX (subtle scroll effect) ── */
(function initParallax() {
  const moon  = document.querySelector('.hero__moon');
  const domes = document.querySelector('.hero__domes');
  if (!moon && !domes) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        if (moon)  moon.style.transform  = `translateX(-50%) translateY(${scrollY * 0.15}px)`;
        if (domes) domes.style.transform = `translateY(${scrollY * 0.06}px)`;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();


/* ── 6. NAVBAR: show/hide on scroll ── */
(function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  let lastY = 0;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y < 80) {
      navbar.style.opacity = '1';
    } else if (y > lastY) {
      navbar.style.opacity = '0.0';   // scrolling down → hide
    } else {
      navbar.style.opacity = '1';     // scrolling up → show
    }
    navbar.style.transition = 'opacity 0.4s ease';
    lastY = y;
  }, { passive: true });
})();


/* ── 7. LANTERN spawning: continuous loop reset ── */
(function initLanterns() {
  // CSS animations handle lanterns; this adds a random horizontal drift reset
  const lanterns = document.querySelectorAll('.lantern');
  lanterns.forEach(lantern => {
    lantern.addEventListener('animationiteration', () => {
      // Slightly vary the horizontal position each loop
      const newLeft = Math.random() * 80 + 5; // 5% – 85%
      lantern.style.left = newLeft + '%';
    });
  });
})();


/* ── 8. AMBIENT MUSIC BUTTON (optional) ── */
(function initMusicButton() {
  // Create a floating music toggle button
  const btn = document.createElement('button');
  btn.id = 'musicToggle';
  btn.setAttribute('aria-label', 'تشغيل الموسيقى');
  btn.innerHTML = '<i class="fas fa-music"></i>';
  btn.title = 'موسيقى خلفية';

  // Style it inline (avoids extra CSS file)
  Object.assign(btn.style, {
    position:     'fixed',
    bottom:       '28px',
    left:         '28px',
    zIndex:       '200',
    width:        '48px',
    height:       '48px',
    borderRadius: '50%',
    border:       '1px solid rgba(212,160,23,0.4)',
    background:   'rgba(13,32,16,0.85)',
    color:        '#d4a017',
    fontSize:     '1rem',
    cursor:       'pointer',
    backdropFilter: 'blur(10px)',
    transition:   'all 0.3s ease',
    display:      'flex',
    alignItems:   'center',
    justifyContent: 'center',
    boxShadow:    '0 4px 20px rgba(0,0,0,0.4)'
  });

  btn.addEventListener('mouseenter', () => {
    btn.style.background    = 'rgba(212,160,23,0.2)';
    btn.style.borderColor   = '#d4a017';
    btn.style.transform     = 'scale(1.1)';
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.background    = 'rgba(13,32,16,0.85)';
    btn.style.borderColor   = 'rgba(212,160,23,0.4)';
    btn.style.transform     = 'scale(1)';
  });

  // Web Audio API — generate a simple ambient tone (no file needed)
  let audioCtx = null;
  let oscNode  = null;
  let gainNode = null;
  let playing  = false;

  function createAmbient() {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    // Main tone
    oscNode  = audioCtx.createOscillator();
    gainNode = audioCtx.createGain();
    const osc2 = audioCtx.createOscillator();
    const gain2 = audioCtx.createGain();

    oscNode.type      = 'sine';
    oscNode.frequency.setValueAtTime(174.6, audioCtx.currentTime); // F3 — relaxing base
    osc2.type         = 'sine';
    osc2.frequency.setValueAtTime(261.6, audioCtx.currentTime);   // C4 harmony

    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.04, audioCtx.currentTime + 2);

    gain2.gain.setValueAtTime(0, audioCtx.currentTime);
    gain2.gain.linearRampToValueAtTime(0.025, audioCtx.currentTime + 2);

    oscNode.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc2.connect(gain2);
    gain2.connect(audioCtx.destination);

    oscNode.start();
    osc2.start();
    playing = true;
  }

  function stopAmbient() {
    if (!gainNode) return;
    gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1.5);
    setTimeout(() => {
      oscNode.stop();
      audioCtx.close();
      audioCtx = oscNode = gainNode = null;
    }, 1600);
    playing = false;
  }

  btn.addEventListener('click', () => {
    if (!playing) {
      createAmbient();
      btn.innerHTML = '<i class="fas fa-pause"></i>';
      btn.style.color = '#ffe066';
    } else {
      stopAmbient();
      btn.innerHTML = '<i class="fas fa-music"></i>';
      btn.style.color = '#d4a017';
    }
  });

  document.body.appendChild(btn);
})();


/* ── 9. SMOOTH ENTRY: ensure hero reveals after loader ── */
document.addEventListener('DOMContentLoaded', () => {
  // Fallback: if load event already fired
  const loader = document.getElementById('loader');
  if (loader && loader.classList.contains('hidden')) {
    document.querySelectorAll('.hero .reveal').forEach(el => el.classList.add('visible'));
  }
});
