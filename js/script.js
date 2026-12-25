/* =========================================
   SANJACK — INTERACTION & ANIMATIONS
   Native JavaScript
========================================= */

/* 01. ELEMENT REFERENCES
========================================= */

const navbar = document.querySelector(".navbar");

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const navItems = document.querySelectorAll(".nav-link");

const sections = document.querySelectorAll("main section[id]");

const revealElements = document.querySelectorAll(".reveal");

const timelineNodes = document.querySelectorAll(".timeline-node");
const timelineProjects = document.querySelectorAll(".timeline-project");
const timelineProgress = document.getElementById("timelineProgress");

const yearElement = document.getElementById("year");

/* 02. MOBILE NAVIGATION
========================================= */

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.classList.toggle("active");

    navLinks.classList.toggle("open", isOpen);

    menuToggle.setAttribute("aria-expanded", isOpen);
  });

  // Close menu after selecting a link

  navItems.forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.classList.remove("active");
      navLinks.classList.remove("open");

      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* 03. NAVBAR SCROLL EFFECT
========================================= */

function updateNavbar() {
  if (!navbar) return;

  navbar.classList.toggle("scrolled", window.scrollY > 50);
}

window.addEventListener("scroll", updateNavbar, {
  passive: true,
});

updateNavbar();

/* 04. SCROLL REVEAL
========================================= */

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

if (prefersReducedMotion) {
  revealElements.forEach((element) => {
    element.classList.add("show");
  });
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("show");

          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
    },
  );

  revealElements.forEach((element) => {
    revealObserver.observe(element);
  });
}

/* 05. ACTIVE NAVIGATION
========================================= */

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const currentId = entry.target.id;

      navItems.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${currentId}`;

        link.classList.toggle("active", isActive);
      });
    });
  },
  {
    rootMargin: "-30% 0px -60% 0px",
  },
);

sections.forEach((section) => {
  sectionObserver.observe(section);
});

/* 06. WORKS TIMELINE
========================================= */

function showProject(index) {
  // Validate selected project

  if (
    index < 0 ||
    index >= timelineNodes.length ||
    index >= timelineProjects.length
  ) {
    return;
  }

  // Update timeline nodes

  timelineNodes.forEach((node, nodeIndex) => {
    const isActive = nodeIndex === index;

    node.classList.toggle("active", isActive);

    node.setAttribute("aria-pressed", isActive);
  });

  // Update project content

  timelineProjects.forEach((project, projectIndex) => {
    const isActive = projectIndex === index;

    project.classList.toggle("active", isActive);
  });

  // Update timeline progress

  if (timelineProgress) {
    const progress =
      timelineNodes.length > 1 ? (index / (timelineNodes.length - 1)) * 100 : 0;

    timelineProgress.style.width = `${progress}%`;
  }
}

// Add click events to timeline nodes

timelineNodes.forEach((node, index) => {
  node.addEventListener("click", () => {
    showProject(index);
  });
});

// Initialize timeline

if (timelineNodes.length > 0) {
  showProject(0);
}

/* 07. COPYRIGHT YEAR
========================================= */

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

/* =========================================
   08. ATMOSPHERIC PARTICLE BACKGROUND
========================================= */

const canvas = document.getElementById("particleCanvas");
const ctx = canvas?.getContext("2d");

if (canvas && ctx) {
  let width;
  let height;
  let particles = [];
  let animationId;

  const mouse = {
    x: null,
    y: null,
    radius: 160,
  };

  const isMobile = window.matchMedia("(max-width: 650px)").matches;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const connectionDistance = isMobile ? 90 : 135;

  // Resize canvas

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createParticles();
  }

  // Create particles

  function createParticles() {
    const density = isMobile ? 0.000045 : 0.000065;

    const particleCount = Math.min(
      110,
      Math.max(25, Math.floor(width * height * density)),
    );

    particles = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,

        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,

        size: Math.random() * 1.5 + 0.5,

        opacity: Math.random() * 0.5 + 0.2,
      });
    }
  }

  // Mouse interaction

  window.addEventListener(
    "pointermove",
    (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    },
    { passive: true },
  );

  window.addEventListener("pointerleave", () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Draw particle connections

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i];
        const b = particles[j];

        const dx = a.x - b.x;
        const dy = a.y - b.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < connectionDistance) {
          const opacity = (1 - distance / connectionDistance) * 0.18;

          ctx.beginPath();

          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);

          ctx.strokeStyle = `rgba(190, 200, 220, ${opacity})`;
          ctx.lineWidth = 0.6;

          ctx.stroke();
        }
      }
    }
  }

  // Update particles

  function updateParticles() {
    particles.forEach((particle) => {
      // Natural movement

      particle.x += particle.vx;
      particle.y += particle.vy;

      // Mouse interaction

      if (mouse.x !== null && mouse.y !== null) {
        const dx = particle.x - mouse.x;
        const dy = particle.y - mouse.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouse.radius && distance > 0) {
          const force = (mouse.radius - distance) / mouse.radius;

          particle.x += (dx / distance) * force * 1.5;
          particle.y += (dy / distance) * force * 1.5;
        }
      }

      // Boundary loop

      if (particle.x < 0) particle.x = width;
      if (particle.x > width) particle.x = 0;

      if (particle.y < 0) particle.y = height;
      if (particle.y > height) particle.y = 0;
    });
  }

  // Draw particles

  function drawParticles() {
    particles.forEach((particle) => {
      ctx.beginPath();

      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);

      ctx.fillStyle = `rgba(220, 225, 235, ${particle.opacity})`;

      ctx.fill();
    });
  }

  // Animation loop

  function animateParticles() {
    ctx.clearRect(0, 0, width, height);

    updateParticles();

    drawConnections();

    drawParticles();

    animationId = requestAnimationFrame(animateParticles);
  }

  // Initialize

  resizeCanvas();

  if (reducedMotion) {
    drawConnections();
    drawParticles();
  } else {
    animateParticles();
  }

  // Handle screen resize

  window.addEventListener("resize", () => {
    cancelAnimationFrame(animationId);

    resizeCanvas();

    if (!reducedMotion) {
      animateParticles();
    } else {
      ctx.clearRect(0, 0, width, height);
      drawConnections();
      drawParticles();
    }
  });
}

/* =========================================
   09. LENIS SMOOTH SCROLL & HERO PARALLAX
========================================= */

const heroSection = document.getElementById("home");
const parallaxLayers = document.querySelectorAll("[data-parallax-speed]");
const canUseMouseParallax = window.matchMedia("(pointer: fine)").matches;

let targetMouseX = 0;
let targetMouseY = 0;
let currentMouseX = 0;
let currentMouseY = 0;
let latestScrollY = window.scrollY;

if (canUseMouseParallax && !prefersReducedMotion) {
  window.addEventListener(
    "pointermove",
    (event) => {
      targetMouseX = event.clientX / window.innerWidth - 0.5;
      targetMouseY = event.clientY / window.innerHeight - 0.5;
    },
    { passive: true },
  );

  window.addEventListener("pointerleave", () => {
    targetMouseX = 0;
    targetMouseY = 0;
  });
}

window.addEventListener(
  "scroll",
  () => {
    latestScrollY = window.scrollY;
  },
  { passive: true },
);

function updateHeroParallax() {
  if (!heroSection || parallaxLayers.length === 0 || prefersReducedMotion) {
    return;
  }

  const heroHeight = heroSection.offsetHeight;
  if (latestScrollY > heroHeight + 250) return;

  currentMouseX += (targetMouseX - currentMouseX) * 0.08;
  currentMouseY += (targetMouseY - currentMouseY) * 0.08;

  const isSmallScreen = window.innerWidth <= 650;
  const scrollFactor = isSmallScreen ? 0.55 : 1;

  parallaxLayers.forEach((layer) => {
    const speed = parseFloat(layer.dataset.parallaxSpeed) || 0;
    const mouseStrengthX = canUseMouseParallax
      ? parseFloat(layer.dataset.mouseX) || 0
      : 0;
    const mouseStrengthY = canUseMouseParallax
      ? parseFloat(layer.dataset.mouseY) || 0
      : 0;

    const yScroll = Math.max(0, latestScrollY) * speed * scrollFactor;
    const xOffset = currentMouseX * mouseStrengthX;
    const yOffset = yScroll + currentMouseY * mouseStrengthY;

    layer.style.transform = `translate3d(${xOffset.toFixed(2)}px, ${yOffset.toFixed(2)}px, 0)`;
  });
}

const lenis =
  typeof Lenis !== "undefined"
    ? new Lenis({
        duration: 1.4,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.9,
        touchMultiplier: 1,
        infinite: false,
      })
    : null;

if (lenis) {
  lenis.on("scroll", ({ scroll }) => {
    latestScrollY = scroll;
  });
}

function raf(time) {
  if (lenis) lenis.raf(time);
  updateHeroParallax();
  requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

/* NAVBAR SMOOTH SCROLL */
document.querySelectorAll('.nav-links a[href^="#"]').forEach((link) => {
  link.addEventListener("click", function (e) {
    const target = document.querySelector(this.getAttribute("href"));

    if (target) {
      e.preventDefault();

      if (lenis) {
        lenis.scrollTo(target, {
          offset: -90,
          duration: 1.6,
        });
      } else {
        target.scrollIntoView({ behavior: "smooth" });
      }

      history.pushState(null, "", this.getAttribute("href"));
    }
  });
});

/* =========================================
   10. CINEMATIC AUDIO CONTROLLER
========================================= */

const bgMusic = document.getElementById("bgMusic");
const introGate = document.getElementById("introGate");
const enterWithSoundBtn = document.getElementById("enterWithSound");
const enterMutedBtn = document.getElementById("enterMuted");
const soundToggleBtn = document.getElementById("soundToggle");
const soundLabel = document.getElementById("soundLabel");

if (bgMusic && soundToggleBtn) {
  const TARGET_VOLUME = 0.35; // 35% agar nyaman didengar di latar belakang
  let isSoundOn = false;
  let fadeRafId = null;

  function setToggleUI(playing) {
    soundToggleBtn.classList.toggle("is-playing", playing);
    soundToggleBtn.setAttribute("aria-pressed", String(playing));
    soundToggleBtn.setAttribute(
      "aria-label",
      playing ? "Matikan musik latar" : "Nyalakan musik latar",
    );

    if (soundLabel) {
      soundLabel.textContent = playing ? "SOUND ON" : "SOUND OFF";
    }
  }

  function fadeVolume(targetVolume, durationMs, onComplete) {
    if (fadeRafId) {
      cancelAnimationFrame(fadeRafId);
      fadeRafId = null;
    }

    const startVolume = bgMusic.volume;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const nextVolume = startVolume + (targetVolume - startVolume) * progress;

      // Clamp antara 0 dan 1 agar aman di semua browser
      bgMusic.volume = Math.max(0, Math.min(1, nextVolume));

      if (progress < 1) {
        fadeRafId = requestAnimationFrame(step);
      } else {
        fadeRafId = null;
        if (onComplete) onComplete();
      }
    }

    fadeRafId = requestAnimationFrame(step);
  }

  async function turnSoundOn() {
    isSoundOn = true;
    bgMusic.volume = 0;

    try {
      await bgMusic.play();
      setToggleUI(true);
      fadeVolume(TARGET_VOLUME, 1500);
    } catch (err) {
      // Tetap lanjutkan UI jika file audio belum ada atau diblokir browser
      isSoundOn = false;
      setToggleUI(false);
      console.warn("Audio belum bisa diputar:", err);
    }
  }

  function turnSoundOff() {
    isSoundOn = false;
    setToggleUI(false);

    fadeVolume(0, 600, () => {
      if (!isSoundOn) {
        bgMusic.pause();
      }
    });
  }

  function closeIntroGate() {
    if (!introGate) return;
    introGate.classList.add("is-hidden");
    document.body.style.overflow = "";

    if (typeof lenis !== "undefined" && lenis) {
      lenis.start();
    }
  }

  // Kunci scroll sementara selama intro gate tampil
  if (introGate) {
    document.body.style.overflow = "hidden";
    if (typeof lenis !== "undefined" && lenis) {
      lenis.stop();
    }

    enterWithSoundBtn?.addEventListener("click", () => {
      closeIntroGate();
      turnSoundOn();
    });

    enterMutedBtn?.addEventListener("click", () => {
      closeIntroGate();
      setToggleUI(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !introGate.classList.contains("is-hidden")) {
        closeIntroGate();
        setToggleUI(false);
      }
    });
  }

  // Tombol floating toggle on/off
  soundToggleBtn.addEventListener("click", () => {
    if (isSoundOn) {
      turnSoundOff();
    } else {
      turnSoundOn();
    }
  });

  // Jeda otomatis saat pindah tab, lanjut lagi saat kembali (jika sebelumnya ON)
  document.addEventListener("visibilitychange", () => {
    if (!isSoundOn) return;

    if (document.hidden) {
      fadeVolume(0, 400, () => {
        if (document.hidden) bgMusic.pause();
      });
    } else {
      bgMusic
        .play()
        .then(() => fadeVolume(TARGET_VOLUME, 900))
        .catch(() => {});
    }
  });
}

/* 11. CONSOLE MESSAGE
========================================= */

console.log(
  "%c SANJACK. ",
  "background: #090a0d; color: #e8e8e8; padding: 12px; font-size: 20px;",
);

console.log("Welcome to my creative space.");
