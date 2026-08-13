(() => {
  const envelopeBtn = document.getElementById("open-envelope");
  const revealPlanBtn = document.getElementById("reveal-plan");
  const finaleBtn = document.getElementById("finale-btn");
  const stops = [...document.querySelectorAll(".stop")];
  const canvas = document.getElementById("confetti");
  const ctx = canvas.getContext("2d");

  const scenes = {
    envelope: document.getElementById("scene-envelope"),
    letter: document.getElementById("scene-letter"),
    plan: document.getElementById("scene-plan"),
    finale: document.getElementById("scene-finale"),
  };

  let confettiPieces = [];
  let confettiRaf = null;
  let unlockedIndex = 0;

  function resizeCanvas() {
    canvas.width = window.innerWidth * devicePixelRatio;
    canvas.height = window.innerHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function showScene(name) {
    Object.entries(scenes).forEach(([key, el]) => {
      if (key === name) {
        el.hidden = false;
        requestAnimationFrame(() => el.classList.add("is-active"));
      } else {
        el.classList.remove("is-active");
        window.setTimeout(() => {
          if (!el.classList.contains("is-active")) el.hidden = true;
        }, 500);
      }
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function burstConfetti({ count = 90, gravity = 0.12 } = {}) {
    const colors = ["#c45c7a", "#f0c98a", "#f3d5de", "#fff6f2", "#e9897a", "#d4a574"];
    for (let i = 0; i < count; i += 1) {
      confettiPieces.push({
        x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 120,
        y: window.innerHeight * 0.35,
        vx: (Math.random() - 0.5) * 11,
        vy: Math.random() * -10 - 4,
        w: 5 + Math.random() * 7,
        h: 7 + Math.random() * 9,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.25,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 120 + Math.random() * 40,
      });
    }
    if (!confettiRaf) tickConfetti(gravity);
  }

  function tickConfetti(gravity) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    confettiPieces = confettiPieces.filter((p) => p.life > 0);
    confettiPieces.forEach((p) => {
      p.vy += gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 1;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(p.life / 80, 0);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (confettiPieces.length) {
      confettiRaf = requestAnimationFrame(() => tickConfetti(gravity));
    } else {
      confettiRaf = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function unlockNextStop() {
    if (unlockedIndex >= stops.length) {
      finaleBtn.hidden = false;
      finaleBtn.classList.add("is-visible");
      return;
    }
    const stop = stops[unlockedIndex];
    stop.classList.remove("is-locked");
    stop.classList.add("is-ready");
    const btn = stop.querySelector(".stop-card");
    btn.disabled = false;
  }

  function openStop(stop) {
    if (!stop.classList.contains("is-ready")) return;
    stop.classList.remove("is-ready");
    stop.classList.add("is-open");
    const reveal = stop.querySelector(".stop-reveal");
    reveal.hidden = false;
    burstConfetti({ count: 48, gravity: 0.14 });
    unlockedIndex += 1;
    window.setTimeout(unlockNextStop, 550);
  }

  envelopeBtn.addEventListener("click", () => {
    envelopeBtn.classList.add("is-opening");
    envelopeBtn.disabled = true;
    burstConfetti({ count: 70 });
    window.setTimeout(() => showScene("letter"), 700);
  });

  revealPlanBtn.addEventListener("click", () => {
    showScene("plan");
    window.setTimeout(unlockNextStop, 400);
  });

  stops.forEach((stop) => {
    stop.querySelector(".stop-card").addEventListener("click", () => openStop(stop));
  });

  finaleBtn.addEventListener("click", () => {
    showScene("finale");
    window.setTimeout(() => burstConfetti({ count: 140, gravity: 0.1 }), 250);
    window.setTimeout(() => burstConfetti({ count: 80, gravity: 0.12 }), 900);
  });
})();
