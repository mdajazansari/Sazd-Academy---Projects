/* ==========================================================================
   poppi® Prebiotic Soda — Interactive Showcase Logic + Web Audio FX
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // 5 Poppi Flavor Data Definitions
  const flavorData = {
    strawberry: {
      subtitle: 'STRAWBERRY LEMON',
      title: "Soda's Back",
      specs: '355 ml · 5 g sugar · 25 cal · Prebiotic',
      badge: '🍓 5G SUGAR',
      img: 'assets/poppi_strawberry_lemon.jpg'
    },
    lime: {
      subtitle: 'LEMON LIME',
      title: "Soda's Back",
      specs: '355 ml · 5 g sugar · 25 cal · Prebiotic',
      badge: '🍋 5G SUGAR',
      img: 'assets/poppi_lemon_lime.jpg'
    },
    grape: {
      subtitle: 'GRAPE PREBIOTIC',
      title: "Soda's Back",
      specs: '355 ml · 5 g sugar · 25 cal · Prebiotic',
      badge: '🍇 5G SUGAR',
      img: 'assets/poppi_grape.jpg'
    },
    berry: {
      subtitle: 'WILD BERRY',
      title: "Soda's Back",
      specs: '355 ml · 5 g sugar · 25 cal · Prebiotic',
      badge: '🫐 5G SUGAR',
      img: 'assets/poppi_wild_berry.jpg'
    },
    cherry: {
      subtitle: 'SHIRLEY TEMPLE',
      title: "Soda's Back",
      specs: '355 ml · 5 g sugar · 25 cal · Prebiotic',
      badge: '🍒 5G SUGAR',
      img: 'assets/poppi_shirley_temple.jpg'
    }
  };

  // DOM Elements
  const body = document.body;
  const cardContainer = document.getElementById('cardContainer');
  const colorFlood = document.getElementById('colorFlood');
  const closeBtn = document.getElementById('closeBtn');
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const soundIcon = document.getElementById('soundIcon');

  const flavorSubtitle = document.getElementById('flavorSubtitle');
  const productTitle = document.getElementById('productTitle');
  const productSpecs = document.getElementById('productSpecs');
  const iceBadge = document.getElementById('iceBadge');
  const flavorPills = document.querySelectorAll('.flavor-pill');

  const qtyMinus = document.getElementById('qtyMinus');
  const qtyPlus = document.getElementById('qtyPlus');
  const qtyVal = document.getElementById('qtyVal');
  const cartBtn = document.getElementById('cartBtn');

  const canWrapper = document.getElementById('canWrapper');
  const canImg = document.getElementById('canImg');
  const fizzCanvas = document.getElementById('fizzCanvas');

  // Application State
  let currentFlavor = 'berry';
  let quantity = 1;
  let isCollapsed = true;
  let isPacking = false;
  let isMuted = false;

  // --------------------------------------------------------------------------
  // Web Audio API Synthesizer Engine (Zero-latency procedural sound effects)
  // --------------------------------------------------------------------------
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioCtx = new AudioContext();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  // 1. Pop Sound (Flavor Pill Click)
  function playPopSound() {
    if (isMuted) return;
    const ctx = initAudio();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    const now = ctx.currentTime;

    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  // 2. Stepper Tick Sound (+ / - buttons)
  function playTickSound() {
    if (isMuted) return;
    const ctx = initAudio();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    const now = ctx.currentTime;

    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.04);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.04);
  }

  // 3. Card Expand Swoosh Sound
  function playOpenSound() {
    if (isMuted) return;
    const ctx = initAudio();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.25);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  // 4. Card Collapse Sound
  function playCloseSound() {
    if (isMuted) return;
    const ctx = initAudio();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(130, now + 0.2);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  // 5. Truck Delivery Engine Vroom Sound
  function playTruckSound() {
    if (isMuted) return;
    const ctx = initAudio();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.linearRampToValueAtTime(260, now + 0.6);
    osc.frequency.linearRampToValueAtTime(140, now + 1.2);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 1.2);
  }

  // 6. Success Victory Chime (Added ✓)
  function playSuccessChime() {
    if (isMuted) return;
    const ctx = initAudio();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 Major Triad
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.3);
    });
  }

  // Sound Toggle Mute Button
  soundToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    isMuted = !isMuted;
    if (isMuted) {
      soundToggleBtn.classList.add('is-muted');
      soundIcon.textContent = '🔇';
      soundToggleBtn.querySelector('.sound-text').textContent = 'MUTED';
    } else {
      soundToggleBtn.classList.remove('is-muted');
      soundIcon.textContent = '🔊';
      soundToggleBtn.querySelector('.sound-text').textContent = 'SOUND ON';
      playPopSound();
    }
  });

  // --------------------------------------------------------------------------
  // 1. Flavor Switcher & Radial Color Flood Animation (Seamless Fluid Swap)
  // --------------------------------------------------------------------------
  flavorPills.forEach(pill => {
    pill.addEventListener('click', (e) => {
      e.stopPropagation();
      const flavor = pill.getAttribute('data-flavor');
      if (flavor === currentFlavor) return;

      playPopSound();
      switchFlavor(flavor);
    });
  });

  function switchFlavor(flavor) {
    currentFlavor = flavor;
    const data = flavorData[flavor];

    // Update active pill UI
    flavorPills.forEach(p => {
      if (p.getAttribute('data-flavor') === flavor) {
        p.classList.add('active');
      } else {
        p.classList.remove('active');
      }
    });

    // Trigger Radial Color Flood Clip-Path Animation
    colorFlood.classList.remove('is-active');
    void colorFlood.offsetWidth; // Force reflow
    colorFlood.classList.add('is-active');

    // Update Body Theme Token
    body.setAttribute('data-flavor', flavor);

    // Fluid Scale & Rotate Transition (No Keyframe Snapping)
    canImg.classList.add('is-swapping');

    setTimeout(() => {
      canImg.src = data.img;
      // Smoothly release to original state via CSS transition
      canImg.classList.remove('is-swapping');
    }, 220);

    // Fade and update text content smoothly
    [flavorSubtitle, productTitle, productSpecs, iceBadge].forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
    });

    setTimeout(() => {
      flavorSubtitle.textContent = data.subtitle;
      productTitle.textContent = data.title;
      productSpecs.textContent = data.specs;
      iceBadge.textContent = data.badge;

      [flavorSubtitle, productTitle, productSpecs, iceBadge].forEach(el => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
        el.style.transition = 'all 0.3s ease';
      });
    }, 200);
  }

  // --------------------------------------------------------------------------
  // 2. Card Expand & Collapse Behavior
  // --------------------------------------------------------------------------
  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    playCloseSound();
    collapseCard();
  });

  cardContainer.addEventListener('click', (e) => {
    if (isCollapsed) {
      playOpenSound();
      expandCard();
    }
  });

  function collapseCard() {
    isCollapsed = true;
    cardContainer.classList.add('is-collapsed');
  }

  function expandCard() {
    isCollapsed = false;
    cardContainer.classList.remove('is-collapsed');
  }

  // --------------------------------------------------------------------------
  // 3. Quantity Stepper Controls
  // --------------------------------------------------------------------------
  qtyMinus.addEventListener('click', (e) => {
    e.stopPropagation();
    if (quantity > 1) {
      quantity--;
      playTickSound();
      updateQuantity();
    }
  });

  qtyPlus.addEventListener('click', (e) => {
    e.stopPropagation();
    if (quantity < 99) {
      quantity++;
      playTickSound();
      updateQuantity();
    }
  });

  function updateQuantity() {
    qtyVal.textContent = quantity;
    qtyVal.style.transform = 'scale(1.3)';
    setTimeout(() => {
      qtyVal.style.transform = 'scale(1)';
      qtyVal.style.transition = 'transform 0.2s ease';
    }, 150);
  }

  // --------------------------------------------------------------------------
  // 4. Add To Cart Delivery Van Animation
  // --------------------------------------------------------------------------
  cartBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isPacking || isCollapsed) return;

    isPacking = true;
    cartBtn.classList.add('is-packing');
    playTruckSound();

    // After truck drives across (1.2s), show success state
    setTimeout(() => {
      cartBtn.classList.remove('is-packing');
      cartBtn.classList.add('is-added');
      playSuccessChime();

      // Reset button after 3 seconds
      setTimeout(() => {
        cartBtn.classList.remove('is-added');
        isPacking = false;
      }, 3000);

    }, 1200);
  });

  // --------------------------------------------------------------------------
  // 5. Rising Fizzy Bubble Particles Canvas Animation
  // --------------------------------------------------------------------------
  const ctx = fizzCanvas.getContext('2d');
  let particles = [];

  function resizeCanvas() {
    fizzCanvas.width = fizzCanvas.offsetWidth;
    fizzCanvas.height = fizzCanvas.offsetHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  class Bubble {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * fizzCanvas.width;
      this.y = fizzCanvas.height + Math.random() * 20;
      this.radius = Math.random() * 3 + 1;
      this.speed = Math.random() * 1.5 + 0.5;
      this.opacity = Math.random() * 0.5 + 0.2;
      this.wobble = Math.random() * 2;
    }

    update() {
      this.y -= this.speed;
      this.x += Math.sin(this.y * 0.05 + this.wobble) * 0.5;

      if (this.y < -10) {
        this.reset();
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
      ctx.fill();
    }
  }

  // Create particle pool
  for (let i = 0; i < 25; i++) {
    particles.push(new Bubble());
  }

  function renderFizz() {
    ctx.clearRect(0, 0, fizzCanvas.width, fizzCanvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(renderFizz);
  }
  renderFizz();

  // --------------------------------------------------------------------------
  // 6. Smooth Parallax 3D Tilt with Inertial Lerp (Zero Snapping / Zero Jitter)
  // --------------------------------------------------------------------------
  let targetRotateX = 0;
  let targetRotateY = 0;
  let currentRotateX = 0;
  let currentRotateY = 0;

  cardContainer.addEventListener('mousemove', (e) => {
    if (isCollapsed) return;

    const rect = cardContainer.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    targetRotateX = ((y - centerY) / centerY) * -5;
    targetRotateY = ((x - centerX) / centerX) * 5;
  });

  cardContainer.addEventListener('mouseleave', () => {
    targetRotateX = 0;
    targetRotateY = 0;
  });

  function updateParallax() {
    // Linear Interpolation (lerp 0.08) for silky liquid motion
    currentRotateX += (targetRotateX - currentRotateX) * 0.08;
    currentRotateY += (targetRotateY - currentRotateY) * 0.08;

    cardContainer.style.transform = `perspective(1000px) rotateX(${currentRotateX.toFixed(2)}deg) rotateY(${currentRotateY.toFixed(2)}deg)`;
    canWrapper.style.transform = `translate3d(${(-currentRotateY * 1.1).toFixed(2)}px, ${(currentRotateX * 1.1).toFixed(2)}px, 15px)`;

    requestAnimationFrame(updateParallax);
  }
  updateParallax();

});
