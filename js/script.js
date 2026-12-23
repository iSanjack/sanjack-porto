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
   09. LENIS SMOOTH SCROLL
========================================= */

const lenis = new Lenis({
  duration: 1.4,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  wheelMultiplier: 0.9,
  touchMultiplier: 1,
  infinite: false,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

/* NAVBAR SMOOTH SCROLL */
document.querySelectorAll('.nav-links a[href^="#"]').forEach((link) => {
  link.addEventListener("click", function (e) {
    const target = document.querySelector(this.getAttribute("href"));

    if (target) {
      e.preventDefault();

      lenis.scrollTo(target, {
        offset: -90,
        duration: 1.6,
      });

      history.pushState(null, "", this.getAttribute("href"));
    }
  });
});

/* 010. CONSOLE MESSAGE
========================================= */

console.log(
  "%c SANJACK. ",
  "background: #090a0d; color: #e8e8e8; padding: 12px; font-size: 20px;",
);

console.log("Welcome to my creative space.");
