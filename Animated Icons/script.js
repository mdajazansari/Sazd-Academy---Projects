/**
 * Authentic 3D Interactive Mascot Physics Engine
 * - Ultra-Smooth 60-120fps Exponential Damped Lerp
 * - Zero Jitter Sticky Grounded Base (y=390 is 100% anchored)
 * - 2.5D Parallax Gaze & Fluid Caret Tracking
 * - Natural Independent Eye Blinking
 * - Clean Left Look-Away Reveal State
 */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const characterPanel = document.getElementById('characterPanel');
  const charactersSvg = document.getElementById('charactersSvg');
  const reactionTag = document.getElementById('reactionTag');
  const tagIcon = reactionTag ? reactionTag.querySelector('.tag-icon') : null;
  const tagText = reactionTag ? reactionTag.querySelector('.tag-text') : null;

  // Character SVG Groups
  const purpleChar = document.getElementById('purpleChar');
  const blackChar = document.getElementById('blackChar');
  const yellowChar = document.getElementById('yellowChar');
  const orangeChar = document.getElementById('orangeChar');

  // Mouths
  const purpleMouth = document.getElementById('purpleMouth');
  const orangeMouth = document.getElementById('orangeMouth');
  const yellowMouth = document.getElementById('yellowMouth');

  // Eye Groups for Blinking
  const purpleEyeGroups = [
    document.getElementById('purpleEyeGroupL'),
    document.getElementById('purpleEyeGroupR')
  ];
  const blackEyeGroups = [
    document.getElementById('blackEyeGroupL'),
    document.getElementById('blackEyeGroupR')
  ];
  const yellowEyeGroups = [
    document.getElementById('yellowEyeGroupL'),
    document.getElementById('yellowEyeGroupR')
  ];
  const orangeEyeGroups = [
    document.getElementById('orangeEyeGroupL'),
    document.getElementById('orangeEyeGroupR')
  ];

  // Pupils & Faces
  const purplePupilL = document.getElementById('purplePupilL');
  const purplePupilR = document.getElementById('purplePupilR');
  const purpleFace = document.getElementById('purpleFace');

  const blackPupilL = document.getElementById('blackPupilL');
  const blackPupilR = document.getElementById('blackPupilR');
  const blackGlintL = document.getElementById('blackGlintL');
  const blackGlintR = document.getElementById('blackGlintR');
  const blackFace = document.getElementById('blackFace');

  const yellowPupilL = document.getElementById('yellowPupilL');
  const yellowPupilR = document.getElementById('yellowPupilR');
  const yellowFace = document.getElementById('yellowFace');

  const orangePupilL = document.getElementById('orangePupilL');
  const orangePupilR = document.getElementById('orangePupilR');
  const orangeFace = document.getElementById('orangeFace');

  // Form Controls
  const emailInput = document.getElementById('emailInput');
  const passwordInput = document.getElementById('passwordInput');
  const togglePasswordBtn = document.getElementById('togglePasswordBtn');
  const eyeIcon = document.getElementById('eyeIcon');
  const eyeOffIcon = document.getElementById('eyeOffIcon');
  const rememberMe = document.getElementById('rememberMe');
  const forgotLink = document.getElementById('forgotLink');
  const signupLink = document.getElementById('signupLink');
  const logoBox = document.getElementById('logoBox');
  const loginBtn = document.getElementById('loginBtn');
  const googleBtn = document.getElementById('googleBtn');
  const loginForm = document.getElementById('loginForm');

  // Prevent browser autofill
  if (loginForm) loginForm.reset();
  if (emailInput) emailInput.value = '';
  if (passwordInput) passwordInput.value = '';

  // Mode & Smooth State Tracking
  let currentMode = 'IDLE'; // 'IDLE', 'MOUSE', 'EMAIL', 'PASSWORD_MASKED', 'PASSWORD_VISIBLE_LEFT', 'LOGIN_HOVER', 'CELEBRATE'
  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let smoothX = targetX;
  let smoothY = targetY;
  let smoothLean = 0;
  let isPasswordVisible = false;
  let isEntering = true;

  // Smoothing Constants
  const GAZE_LERP = 0.085;
  const LEAN_LERP = 0.075;

  // Eye movement radius limits (px)
  const PURPLE_MAX = 4.5;
  const BLACK_MAX = 5.8;
  const YELLOW_MAX = 3.8;
  const ORANGE_MAX = 3.8;

  // Mouth Path Constants
  const MOUTH_PATHS = {
    orangeHappy: 'M148,343 Q153,353 158,343 Z',
    orangeSmile: 'M148,345 Q153,352 158,345',
    orangeSad: 'M148,350 Q153,342 158,350',
    purpleSmile: 'M242,180 Q245,185 248,180',
    purpleSad: 'M242,184 Q245,178 248,184',
    purpleWhistle: 'M243,180 A3,3 0 1,1 243,186 A3,3 0 1,1 243,180'
  };

  /**
   * Entrance Animation Clean-up after Initial Load
   */
  setTimeout(() => {
    purpleChar.classList.remove('entrance-purple');
    blackChar.classList.remove('entrance-black');
    orangeChar.classList.remove('entrance-orange');
    yellowChar.classList.remove('entrance-yellow');
    isEntering = false;
  }, 1300);

  /**
   * Replay Entrance Drop on Logo Click
   */
  if (logoBox) {
    logoBox.addEventListener('click', () => {
      isEntering = true;
      purpleChar.classList.add('entrance-purple');
      blackChar.classList.add('entrance-black');
      orangeChar.classList.add('entrance-orange');
      yellowChar.classList.add('entrance-yellow');

      updateReactionBadge('✨', '3D Characters Dropping In!');
      setTimeout(() => {
        purpleChar.classList.remove('entrance-purple');
        blackChar.classList.remove('entrance-black');
        orangeChar.classList.remove('entrance-orange');
        yellowChar.classList.remove('entrance-yellow');
        isEntering = false;
      }, 1300);
    });
  }

  /**
   * Update reaction badge in bottom-left
   */
  function updateReactionBadge(icon, text, color = null) {
    if (!reactionTag) return;
    if (tagIcon) tagIcon.innerText = icon;
    if (tagText) tagText.innerText = text;

    reactionTag.style.transform = 'scale(1.08)';
    if (color) reactionTag.style.color = color;
    else reactionTag.style.color = '';

    setTimeout(() => {
      reactionTag.style.transform = 'scale(1)';
    }, 180);
  }

  /**
   * Vector Math: Eye Pupil Offset Calculation
   */
  function calculateEyeOffset(eyeElement, gazeX, gazeY, maxRadius) {
    if (!eyeElement) return { x: 0, y: 0 };
    const rect = eyeElement.getBoundingClientRect();
    const eyeCenterX = rect.left + rect.width / 2;
    const eyeCenterY = rect.top + rect.height / 2;

    const dx = gazeX - eyeCenterX;
    const dy = gazeY - eyeCenterY;
    const distance = Math.hypot(dx, dy);

    if (distance === 0) return { x: 0, y: 0 };

    const angle = Math.atan2(dy, dx);
    const clampedDist = Math.min(distance * 0.045, maxRadius);

    return {
      x: Math.cos(angle) * clampedDist,
      y: Math.sin(angle) * clampedDist
    };
  }

  /**
   * SILKY-SMOOTH 60–120 FPS REAL-TIME PHYSICS RENDER LOOP
   */
  function animateFrame() {
    // 1. Exponential Smoothing on Gaze Position
    smoothX += (targetX - smoothX) * GAZE_LERP;
    smoothY += (targetY - smoothY) * GAZE_LERP;

    // 2. Smooth Grounded Sticky-Feet Leaning
    let targetLean = 0;
    if (charactersSvg) {
      const svgRect = charactersSvg.getBoundingClientRect();
      const svgCenterX = svgRect.left + svgRect.width / 2;
      targetLean = (smoothX - svgCenterX) / (window.innerWidth * 0.55);
      targetLean = Math.max(-1.0, Math.min(1.0, targetLean));
    }
    smoothLean += (targetLean - smoothLean) * LEAN_LERP;

    if (isPasswordVisible || currentMode === 'PASSWORD_VISIBLE_LEFT') {
      // 🙈 PASSWORD IS VISIBLE: LOCK ALL FACES & EYES TO THE LEFT!
      purplePupilL.style.transform = 'translate(-4.5px, 0px)';
      purplePupilR.style.transform = 'translate(-4.5px, 0px)';
      purpleFace.style.transform = 'translate(-14px, 0px)';

      blackPupilL.style.transform = 'translate(-5.8px, 1px)';
      blackPupilR.style.transform = 'translate(-5.8px, 1px)';
      if (blackGlintL) blackGlintL.style.transform = 'translate(-3.5px, 0px)';
      if (blackGlintR) blackGlintR.style.transform = 'translate(-3.5px, 0px)';
      blackFace.style.transform = 'translate(-16px, 0px)';

      yellowPupilL.style.transform = 'translate(-3.8px, -1px)';
      yellowPupilR.style.transform = 'translate(-3.8px, -1px)';
      yellowFace.style.transform = 'translate(-11px, 0px)';

      orangePupilL.style.transform = 'translate(-3.8px, 1px)';
      orangePupilR.style.transform = 'translate(-3.8px, 1px)';
      orangeFace.style.transform = 'translate(-10px, 0px)';

      if (!isEntering) {
        purpleChar.style.transform = 'rotate(-2.5deg)';
        blackChar.style.transform = 'rotate(-2.0deg)';
        yellowChar.style.transform = 'rotate(-1.8deg)';
        orangeChar.style.transform = 'rotate(-1.2deg)';
      }
    } else {
      // 🎯 SILKY-SMOOTH REAL-TIME 2.5D PARALLAX & STICKY-FEET LEANING
      if (!isEntering) {
        // Grounded Body Lean (Feet stay 100% locked at y=390!)
        const pAngle = smoothLean * 3.4;
        const bAngle = smoothLean * 2.6;
        const yAngle = smoothLean * 2.2;
        const oAngle = smoothLean * 1.5;

        purpleChar.style.transform = `rotate(${pAngle}deg)`;
        blackChar.style.transform = `rotate(${bAngle}deg)`;
        yellowChar.style.transform = `rotate(${yAngle}deg)`;
        orangeChar.style.transform = `rotate(${oAngle}deg)`;
      }

      // 1. Purple 2.5D Eyes & Face
      const pL = calculateEyeOffset(purplePupilL, smoothX, smoothY, PURPLE_MAX);
      const pR = calculateEyeOffset(purplePupilR, smoothX, smoothY, PURPLE_MAX);
      purplePupilL.style.transform = `translate(${pL.x.toFixed(2)}px, ${pL.y.toFixed(2)}px)`;
      purplePupilR.style.transform = `translate(${pR.x.toFixed(2)}px, ${pR.y.toFixed(2)}px)`;
      purpleFace.style.transform = `translate(${(pL.x * 0.6).toFixed(2)}px, ${(pL.y * 0.6).toFixed(2)}px)`;

      // 2. Black 2.5D Eyes & Face
      const bL = calculateEyeOffset(blackPupilL, smoothX, smoothY, BLACK_MAX);
      const bR = calculateEyeOffset(blackPupilR, smoothX, smoothY, BLACK_MAX);
      blackPupilL.style.transform = `translate(${bL.x.toFixed(2)}px, ${bL.y.toFixed(2)}px)`;
      blackPupilR.style.transform = `translate(${bR.x.toFixed(2)}px, ${bR.y.toFixed(2)}px)`;
      if (blackGlintL) blackGlintL.style.transform = `translate(${(bL.x * 0.65).toFixed(2)}px, ${(bL.y * 0.65).toFixed(2)}px)`;
      if (blackGlintR) blackGlintR.style.transform = `translate(${(bR.x * 0.65).toFixed(2)}px, ${(bR.y * 0.65).toFixed(2)}px)`;
      blackFace.style.transform = `translate(${(bL.x * 0.48).toFixed(2)}px, ${(bL.y * 0.48).toFixed(2)}px)`;

      // 3. Yellow 2.5D Eyes & Face
      const yL = calculateEyeOffset(yellowPupilL, smoothX, smoothY, YELLOW_MAX);
      const yR = calculateEyeOffset(yellowPupilR, smoothX, smoothY, YELLOW_MAX);
      yellowPupilL.style.transform = `translate(${yL.x.toFixed(2)}px, ${yL.y.toFixed(2)}px)`;
      yellowPupilR.style.transform = `translate(${yR.x.toFixed(2)}px, ${yR.y.toFixed(2)}px)`;
      yellowFace.style.transform = `translate(${(yL.x * 0.5).toFixed(2)}px, ${(yL.y * 0.5).toFixed(2)}px)`;

      // 4. Orange 2.5D Eyes & Face
      const oL = calculateEyeOffset(orangePupilL, smoothX, smoothY, ORANGE_MAX);
      const oR = calculateEyeOffset(orangePupilR, smoothX, smoothY, ORANGE_MAX);
      orangePupilL.style.transform = `translate(${oL.x.toFixed(2)}px, ${oL.y.toFixed(2)}px)`;
      orangePupilR.style.transform = `translate(${oR.x.toFixed(2)}px, ${oR.y.toFixed(2)}px)`;
      orangeFace.style.transform = `translate(${(oL.x * 0.42).toFixed(2)}px, ${(oL.y * 0.42).toFixed(2)}px)`;
    }

    requestAnimationFrame(animateFrame);
  }

  requestAnimationFrame(animateFrame);

  /**
   * Real-time Mouse Move Event
   */
  window.addEventListener('mousemove', (e) => {
    if (isPasswordVisible) return;

    if (currentMode === 'IDLE' || currentMode === 'MOUSE') {
      currentMode = 'MOUSE';
      targetX = e.clientX;
      targetY = e.clientY;

      if (e.clientY < window.innerHeight * 0.45) {
        orangeMouth.setAttribute('d', MOUTH_PATHS.orangeSmile);
        purpleMouth.setAttribute('d', MOUTH_PATHS.purpleSmile);
      }
    }
  });

  /**
   * Helper: Focus gaze to a specific DOM element + Caret offset
   */
  function focusOnElement(el, offsetX = 0) {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    targetX = rect.left + 24 + offsetX;
    targetY = rect.top + rect.height / 2;
  }

  /**
   * Reset Character States to Neutral
   */
  function resetToNeutral() {
    purpleChar.classList.remove('bent-elbow');
    orangeMouth.setAttribute('d', MOUTH_PATHS.orangeSmile);
    orangeMouth.setAttribute('fill', 'none');
    purpleMouth.setAttribute('d', MOUTH_PATHS.purpleSmile);
    purpleMouth.setAttribute('fill', 'none');
  }

  /**
   * Set characters into LEFT-LOOKING State (when Password is Shown)
   */
  function setLookingLeftState() {
    resetToNeutral();
    currentMode = 'PASSWORD_VISIBLE_LEFT';
    purpleMouth.setAttribute('d', MOUTH_PATHS.purpleWhistle);
    purpleMouth.setAttribute('fill', '#18181b');
    updateReactionBadge('🙈', 'Password visible! Looking away to the left...', '#6d22f6');
  }

  /**
   * 1. EMAIL INTERACTIONS
   */
  emailInput.addEventListener('focus', () => {
    if (isPasswordVisible) return;
    currentMode = 'EMAIL';
    resetToNeutral();
    orangeMouth.setAttribute('d', MOUTH_PATHS.orangeHappy);
    orangeMouth.setAttribute('fill', '#18181b');
    focusOnElement(emailInput, emailInput.value.length * 8);
    updateReactionBadge('✍️', 'Watching you enter email!');
  });

  emailInput.addEventListener('input', () => {
    if (isPasswordVisible) return;
    if (currentMode === 'EMAIL') {
      focusOnElement(emailInput, Math.min(emailInput.value.length * 8.5, 230));
      updateReactionBadge('✍️', 'Watching you enter email!');
    }
  });

  emailInput.addEventListener('blur', () => {
    if (isPasswordVisible) return;
    currentMode = 'IDLE';
    resetToNeutral();
    updateReactionBadge('👀', 'Watching you!');
  });

  /**
   * 2. PASSWORD INTERACTIONS
   */
  function updatePasswordBehavior() {
    if (isPasswordVisible) {
      setLookingLeftState();
    } else {
      currentMode = 'PASSWORD_MASKED';
      purpleChar.classList.add('bent-elbow');
      orangeMouth.setAttribute('d', MOUTH_PATHS.orangeSad);
      orangeMouth.setAttribute('fill', 'none');
      purpleMouth.setAttribute('d', MOUTH_PATHS.purpleSad);
      purpleMouth.setAttribute('fill', 'none');

      focusOnElement(passwordInput, Math.min(passwordInput.value.length * 8.5, 170));
      updateReactionBadge('🤫', 'Entering secret password...', '#ff6022');
    }
  }

  passwordInput.addEventListener('focus', () => {
    updatePasswordBehavior();
  });

  passwordInput.addEventListener('input', () => {
    if (isPasswordVisible) {
      setLookingLeftState();
    } else {
      focusOnElement(passwordInput, Math.min(passwordInput.value.length * 8.5, 170));
    }
  });

  passwordInput.addEventListener('blur', () => {
    if (isPasswordVisible) {
      setLookingLeftState();
      return;
    }
    currentMode = 'IDLE';
    resetToNeutral();
    updateReactionBadge('👀', 'Watching you!');
  });

  /**
   * 3. PASSWORD SHOW/HIDE TOGGLE (Eye Button)
   */
  togglePasswordBtn.addEventListener('click', (e) => {
    e.preventDefault();
    isPasswordVisible = !isPasswordVisible;

    if (isPasswordVisible) {
      passwordInput.type = 'text';
      eyeIcon.classList.add('hidden');
      eyeOffIcon.classList.remove('hidden');
      setLookingLeftState();
    } else {
      passwordInput.type = 'password';
      eyeIcon.classList.remove('hidden');
      eyeOffIcon.classList.add('hidden');

      if (document.activeElement === passwordInput) {
        updatePasswordBehavior();
      } else {
        currentMode = 'IDLE';
        resetToNeutral();
        updateReactionBadge('👀', 'Watching you!');
      }
    }
  });

  /**
   * 4. REMEMBER ME CHECKBOX
   */
  rememberMe.addEventListener('change', () => {
    if (isPasswordVisible) return;
    if (rememberMe.checked) {
      updateReactionBadge('👍', 'Remembered for 30 days!', '#16a34a');
    } else {
      updateReactionBadge('🫡', 'Won\'t remember on this device', '#71717a');
    }
  });

  /**
   * 5. FORGOT PASSWORD HOVER
   */
  forgotLink.addEventListener('mouseenter', () => {
    if (isPasswordVisible) return;
    if (document.activeElement !== passwordInput && document.activeElement !== emailInput) {
      focusOnElement(forgotLink);
      updateReactionBadge('🤔', 'Forgot password? Let\'s recover it!', '#fdbb14');
    }
  });

  forgotLink.addEventListener('mouseleave', () => {
    if (isPasswordVisible) return;
    if (document.activeElement !== passwordInput && document.activeElement !== emailInput) {
      updateReactionBadge('👀', 'Watching you!');
    }
  });

  /**
   * 6. SIGN UP LINK HOVER
   */
  signupLink.addEventListener('mouseenter', () => {
    if (isPasswordVisible) return;
    if (document.activeElement !== passwordInput && document.activeElement !== emailInput) {
      focusOnElement(signupLink);
      updateReactionBadge('🎉', 'Join the family! Sign up here!', '#6d22f6');
    }
  });

  signupLink.addEventListener('mouseleave', () => {
    if (isPasswordVisible) return;
    if (document.activeElement !== passwordInput && document.activeElement !== emailInput) {
      updateReactionBadge('👀', 'Watching you!');
    }
  });

  /**
   * 7. BUTTON HOVER (Log In & Google)
   */
  loginBtn.addEventListener('mouseenter', () => {
    if (isPasswordVisible) return;
    if (document.activeElement !== passwordInput && document.activeElement !== emailInput) {
      currentMode = 'LOGIN_HOVER';
      purpleChar.classList.add('bent-elbow');
      orangeMouth.setAttribute('d', MOUTH_PATHS.orangeSad);
      orangeMouth.setAttribute('fill', 'none');
      purpleMouth.setAttribute('d', MOUTH_PATHS.purpleSad);
      purpleMouth.setAttribute('fill', 'none');

      focusOnElement(loginBtn, 80);
      updateReactionBadge('🚀', 'Ready to log in?');
    }
  });

  loginBtn.addEventListener('mouseleave', () => {
    if (isPasswordVisible) return;
    if (document.activeElement !== passwordInput && document.activeElement !== emailInput) {
      currentMode = 'IDLE';
      resetToNeutral();
      updateReactionBadge('👀', 'Watching you!');
    }
  });

  googleBtn.addEventListener('mouseenter', () => {
    if (isPasswordVisible) return;
    if (document.activeElement !== passwordInput && document.activeElement !== emailInput) {
      focusOnElement(googleBtn, 80);
      updateReactionBadge('🌈', 'Sign in with Google!');
    }
  });

  googleBtn.addEventListener('mouseleave', () => {
    if (isPasswordVisible) return;
    if (document.activeElement !== passwordInput && document.activeElement !== emailInput) {
      updateReactionBadge('👀', 'Watching you!');
    }
  });

  /**
   * 8. NATURAL EYE BLINKING ENGINE
   */
  function blinkEyeGroup(eyeGroups, duration = 110) {
    eyeGroups.forEach(el => {
      if (el) el.classList.add('blink-active');
    });
    setTimeout(() => {
      eyeGroups.forEach(el => {
        if (el) el.classList.remove('blink-active');
      });
    }, duration);
  }

  function triggerNaturalBlink() {
    if (!isEntering) {
      const allCharactersEyes = [
        purpleEyeGroups,
        blackEyeGroups,
        yellowEyeGroups,
        orangeEyeGroups
      ];

      const count = Math.random() < 0.35 ? 2 : (Math.random() < 0.7 ? 1 : 3);
      for (let i = 0; i < count; i++) {
        const selectedEyes = allCharactersEyes[Math.floor(Math.random() * allCharactersEyes.length)];
        blinkEyeGroup(selectedEyes, 105);

        // Occasional double blink
        if (Math.random() < 0.22) {
          setTimeout(() => {
            blinkEyeGroup(selectedEyes, 90);
          }, 170);
        }
      }
    }

    const nextBlink = Math.random() * 2200 + 2000;
    setTimeout(triggerNaturalBlink, nextBlink);
  }

  setTimeout(triggerNaturalBlink, 1600);

  /**
   * 9. FORM SUBMISSION CELEBRATION
   */
  window.handleLogin = function () {
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) return;

    currentMode = 'CELEBRATE';
    resetToNeutral();
    orangeMouth.setAttribute('d', MOUTH_PATHS.orangeHappy);
    orangeMouth.setAttribute('fill', '#18181b');

    const username = email.split('@')[0];
    updateReactionBadge('🎉', `Welcome back, ${username}!`, '#16a34a');

    const btnText = loginBtn.querySelector('.btn-text');
    if (btnText) btnText.innerHTML = 'Logging in... ⏳';
    loginBtn.style.opacity = '0.85';

    setTimeout(() => {
      if (btnText) btnText.innerHTML = 'Logged In! ✓';
      loginBtn.style.backgroundColor = '#16a34a';
      loginBtn.style.borderColor = '#16a34a';

      setTimeout(() => {
        if (btnText) btnText.innerHTML = 'Log in';
        loginBtn.style.backgroundColor = '';
        loginBtn.style.borderColor = '';
        loginBtn.style.opacity = '1';
        currentMode = 'IDLE';
        resetToNeutral();
        updateReactionBadge('👀', 'Watching you!');
      }, 3000);
    }, 1400);
  };
});
