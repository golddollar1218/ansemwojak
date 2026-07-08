(() => {
  "use strict";

  /* ─── Preloader ─── */
  const preloader = document.getElementById("preloader");
  document.body.classList.add("loading");

  window.addEventListener("load", () => {
    setTimeout(() => {
      preloader.classList.add("done");
      document.body.classList.remove("loading");
      initReveal();
      playBell();
    }, 2200);
  });

  function playBell() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.6);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.8);
    } catch (_) {
      /* audio optional */
    }
  }

  /* ─── Embers Particle System ─── */
  const canvas = document.getElementById("embers");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let animId;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  class Ember {
    constructor() {
      this.reset(true);
    }

    reset(initial) {
      this.x = Math.random() * canvas.width;
      this.y = initial ? Math.random() * canvas.height : canvas.height + 10;
      this.size = Math.random() * 2.5 + 0.5;
      this.speedY = Math.random() * 1.5 + 0.3;
      this.speedX = (Math.random() - 0.5) * 0.8;
      this.opacity = Math.random() * 0.6 + 0.2;
      this.hue = Math.random() > 0.5 ? 38 : 28;
      this.life = 0;
      this.maxLife = Math.random() * 200 + 100;
    }

    update() {
      this.y -= this.speedY;
      this.x += this.speedX + Math.sin(this.life * 0.05) * 0.3;
      this.life++;
      this.opacity *= 0.998;
      if (this.life > this.maxLife || this.opacity < 0.05) this.reset(false);
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${this.hue}, 100%, 60%, ${this.opacity})`;
      ctx.fill();
      ctx.shadowBlur = 8;
      ctx.shadowColor = `hsla(${this.hue}, 100%, 50%, ${this.opacity * 0.5})`;
    }
  }

  function initParticles() {
    resizeCanvas();
    particles = Array.from({ length: 80 }, () => new Ember());
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.update();
      p.draw();
    });
    ctx.shadowBlur = 0;
    animId = requestAnimationFrame(animateParticles);
  }

  window.addEventListener("resize", () => {
    resizeCanvas();
  });

  initParticles();
  animateParticles();

  /* ─── Cursor Spotlight ─── */
  const spotlight = document.getElementById("spotlight");
  let spotX = 0,
    spotY = 0,
    curX = 0,
    curY = 0;

  document.addEventListener("mousemove", (e) => {
    curX = e.clientX;
    curY = e.clientY;
    spotlight.classList.add("active");
  });

  function animateSpotlight() {
    spotX += (curX - spotX) * 0.08;
    spotY += (curY - spotY) * 0.08;
    spotlight.style.left = spotX + "px";
    spotlight.style.top = spotY + "px";
    requestAnimationFrame(animateSpotlight);
  }
  animateSpotlight();

  /* ─── Nav Scroll ─── */
  const nav = document.getElementById("nav");
  window.addEventListener(
    "scroll",
    () => {
      nav.classList.toggle("scrolled", window.scrollY > 60);
    },
    { passive: true }
  );

  /* ─── Mobile Menu ─── */
  const burger = document.getElementById("burger");
  const mobileMenu = document.getElementById("mobileMenu");

  burger.addEventListener("click", () => {
    const open = burger.classList.toggle("open");
    mobileMenu.classList.toggle("open", open);
    mobileMenu.setAttribute("aria-hidden", !open);
    burger.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      burger.classList.remove("open");
      mobileMenu.classList.remove("open");
      document.body.style.overflow = "";
    });
  });

  /* ─── Scroll Reveal ─── */
  function initReveal() {
    const els = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            setTimeout(() => entry.target.classList.add("revealed"), i * 80);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    els.forEach((el) => observer.observe(el));
  }

  /* ─── Counter Animation ─── */
  function animateCounters() {
    document.querySelectorAll("[data-count]").forEach((el) => {
      const target = parseInt(el.dataset.count, 10);
      const isPercent = el
        .closest(".stat-pill")
        ?.querySelector(".stat-pill__label")
        ?.textContent.includes("%");
      let current = 0;
      const step = target / 60;
      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        el.textContent = Math.floor(current) + (isPercent ? "%" : "");
      }, 25);
    });
  }

  const heroStats = document.querySelector(".hero__stats");
  if (heroStats) {
    const counterObs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          animateCounters();
          counterObs.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    counterObs.observe(heroStats);
  }

  /* ─── Impact / Punch Effects ─── */
  const impactFlash = document.getElementById("impactFlash");

  function triggerImpact() {
    impactFlash.classList.add("active");
    document.body.classList.add("shake");
    setTimeout(() => {
      impactFlash.classList.remove("active");
      document.body.classList.remove("shake");
    }, 400);
  }

  document.querySelectorAll(".btn--punch").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      triggerImpact();
    });
  });

  /* ─── Copy Contract Address ─── */
  const copyBtn = document.getElementById("copyCa");
  const caDisplay = document.getElementById("caDisplay");

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const ca = copyBtn.dataset.ca;
      if (ca === "COMING_SOON") {
        copyBtn.textContent = "LAUNCHING SOON";
        setTimeout(() => {
          copyBtn.textContent = "COPY CA";
        }, 2000);
        return;
      }
      try {
        await navigator.clipboard.writeText(ca);
        copyBtn.textContent = "COPIED!";
        triggerImpact();
        setTimeout(() => {
          copyBtn.textContent = "COPY CA";
        }, 2000);
      } catch (_) {
        copyBtn.textContent = "COPY FAILED";
        setTimeout(() => {
          copyBtn.textContent = "COPY CA";
        }, 2000);
      }
    });
  }

  /* ─── Parallax Hero ─── */
  const heroBanner = document.querySelector(".hero__banner");
  window.addEventListener(
    "scroll",
    () => {
      if (!heroBanner) return;
      const scroll = window.scrollY;
      if (scroll < window.innerHeight) {
        heroBanner.style.transform = `scale(${
          1.05 + scroll * 0.00015
        }) translateY(${scroll * 0.25}px)`;
      }
    },
    { passive: true }
  );

  /* ─── Smooth anchor scroll offset for fixed nav ─── */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    });
  });

  /* ─── Public API: update contract address after launch ─── */
  window.ANSEMJAK = {
    setContractAddress(ca) {
      if (copyBtn) copyBtn.dataset.ca = ca;
      if (caDisplay) caDisplay.innerHTML = `CA: <code>${ca}</code>`;
      const buyBtn = document.getElementById("buyBtn");
      if (buyBtn) buyBtn.href = `https://pump.fun/coin/${ca}`;
    },
  };
  window.BullBOA = window.ANSEMJAK;
})();
