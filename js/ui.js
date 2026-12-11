/* ============================================================
   XO WONDERLAND · UI utilities
   Audio, confetti, toasts, modals, mascot voice & chrome.
   ============================================================ */
(function () {
  "use strict";
  const Store = window.XOW.Store;
  const Data = window.XOW.Data;
  const Art = window.XOW.Art;

  /* ---------- audio ---------- */
  let audioCtx = null;
  let musicTimer = null;
  let musicStep = 0;

  function ctx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { audioCtx = new AC(); } catch (err) { return null; }
    }
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function note(freq, when, dur, type, vol) {
    const ac = ctx();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, when);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(vol == null ? 0.05 : vol, when + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }

  const SFX = {
    tap() {
      if (!Store.state.settings.sfx) return;
      const ac = ctx(); if (!ac) return;
      const t = ac.currentTime;
      note(720, t, 0.07, "sine", 0.028);
      note(1080, t + 0.03, 0.05, "sine", 0.018);
    },
    place() {
      if (!Store.state.settings.sfx) return;
      const ac = ctx(); if (!ac) return;
      const t = ac.currentTime;
      note(587, t, 0.1, "triangle", 0.05);
      note(880, t + 0.06, 0.16, "sine", 0.045);
    },
    win() {
      if (!Store.state.settings.sfx) return;
      const ac = ctx(); if (!ac) return;
      const t = ac.currentTime;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        note(f, t + i * 0.105, 0.32, "triangle", 0.055);
        note(f * 0.5, t + i * 0.105, 0.22, "sine", 0.025);
      });
    },
    lose() {
      if (!Store.state.settings.sfx) return;
      const ac = ctx(); if (!ac) return;
      const t = ac.currentTime;
      [440, 392, 329.6].forEach((f, i) => note(f, t + i * 0.13, 0.3, "sine", 0.04));
    },
    draw() {
      if (!Store.state.settings.sfx) return;
      const ac = ctx(); if (!ac) return;
      const t = ac.currentTime;
      note(523.25, t, 0.22, "sine", 0.04);
      note(659.25, t + 0.14, 0.3, "sine", 0.04);
    },
    coin() {
      if (!Store.state.settings.sfx) return;
      const ac = ctx(); if (!ac) return;
      const t = ac.currentTime;
      note(1046.5, t, 0.12, "triangle", 0.04);
      note(1568, t + 0.07, 0.22, "sine", 0.045);
    },
    unlock() {
      if (!Store.state.settings.sfx) return;
      const ac = ctx(); if (!ac) return;
      const t = ac.currentTime;
      [783.99, 987.77, 1318.5, 1567.98].forEach((f, i) => note(f, t + i * 0.08, 0.28, "triangle", 0.045));
    },
    error() {
      if (!Store.state.settings.sfx) return;
      const ac = ctx(); if (!ac) return;
      const t = ac.currentTime;
      note(220, t, 0.12, "square", 0.025);
      note(180, t + 0.1, 0.16, "square", 0.02);
    },
    tick() {
      if (!Store.state.settings.sfx) return;
      const ac = ctx(); if (!ac) return;
      note(900, ac.currentTime, 0.05, "sine", 0.025);
    },
    swoosh() {
      if (!Store.state.settings.sfx) return;
      const ac = ctx(); if (!ac) return;
      const t = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(920, t + 0.22);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.04, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
      osc.connect(gain).connect(ac.destination);
      osc.start(t); osc.stop(t + 0.3);
    }
  };

  const MELODY = [
    523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 783.99,
    523.25, 659.25, 880.0, 783.99, 698.46, 659.25, 587.33, 523.25
  ];

  function startMusic() {
    if (musicTimer) return;
    const ac = ctx();
    if (!ac) return;
    musicStep = 0;
    const tick = () => {
      if (!Store.state.settings.music) return;
      const t = ac.currentTime + 0.05;
      const n = MELODY[musicStep % MELODY.length];
      note(n, t, 1.1, "triangle", 0.022);
      if (musicStep % 4 === 0) {
        note(n * 0.5, t, 2.2, "sine", 0.014);
        note(n * 1.5, t + 0.06, 1.8, "sine", 0.008);
      }
      musicStep++;
    };
    tick();
    musicTimer = setInterval(tick, 700);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  /* ---------- confetti ---------- */
  const canvas = document.getElementById("confetti");
  const cctx = canvas.getContext("2d");
  let particles = [];
  let rafId = null;
  let dpr = 1;

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  const PALETTES = {
    starburst: ["#ff6fae", "#ffb3d6", "#c9a8ff", "#ffe08f", "#9ad7ff", "#ff8fbc"],
    hearts: ["#ff5d9e", "#ff9ac6", "#ffd1e3", "#ff6fae", "#ffb8d8"],
    butterflies: ["#c9a8ff", "#ffb3d6", "#9ad7ff", "#ffe08f", "#b8e8cf"],
    cherries: ["#e0354f", "#ff7b8c", "#ffd0dc", "#4fa573", "#ffe08f"],
    rainbow: ["#ff8fbc", "#ffd36e", "#a7e8c5", "#8fc4ff", "#c9a8ff", "#ff9ec9"]
  };
  const GLYPHS = {
    starburst: ["✦", "★", "♥", "•"],
    hearts: ["♥", "♡", "💗"],
    butterflies: ["🦋", "✿", "✦"],
    cherries: ["🍒", "✿", "♥"],
    rainbow: ["✦", "●", "❀", "♥"]
  };

  function launchConfetti(style, amount) {
    if (!isMotion()) return;
    resizeCanvas();
    const palette = PALETTES[style] || PALETTES.starburst;
    const glyphs = GLYPHS[style] || GLYPHS.starburst;
    const total = amount || 120;
    for (let i = 0; i < total; i++) {
      const fromLeft = i % 2 === 0;
      const x = fromLeft ? -10 + Math.random() * 90 : window.innerWidth + 10 - Math.random() * 90;
      const y = window.innerHeight * (0.55 + Math.random() * 0.3);
      const dir = fromLeft ? 1 : -1;
      const speed = 4 + Math.random() * 8;
      particles.push({
        x, y,
        vx: dir * speed,
        vy: -9 - Math.random() * 11,
        gravity: 0.22 + Math.random() * 0.1,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.25,
        size: 10 + Math.random() * 16,
        color: palette[Math.floor(Math.random() * palette.length)],
        glyph: Math.random() < 0.55 ? glyphs[Math.floor(Math.random() * glyphs.length)] : null,
        life: 0,
        maxLife: 130 + Math.random() * 70,
        drift: (Math.random() - 0.5) * 0.5
      });
    }
    // center-top fountain
    for (let i = 0; i < total * 0.45; i++) {
      particles.push({
        x: window.innerWidth * (0.3 + Math.random() * 0.4),
        y: window.innerHeight * 0.36,
        vx: (Math.random() - 0.5) * 9,
        vy: -5 - Math.random() * 9,
        gravity: 0.14,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.3,
        size: 8 + Math.random() * 12,
        color: palette[Math.floor(Math.random() * palette.length)],
        glyph: Math.random() < 0.6 ? glyphs[Math.floor(Math.random() * glyphs.length)] : null,
        life: 0,
        maxLife: 120 + Math.random() * 60,
        drift: (Math.random() - 0.5) * 0.5
      });
    }
    if (!rafId) rafId = requestAnimationFrame(step);
  }

  function step() {
    cctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.life < p.maxLife && p.y < window.innerHeight + 60);
    if (!particles.length) {
      rafId = null;
      return;
    }
    particles.forEach((p) => {
      p.life++;
      p.vy += p.gravity;
      p.vx += p.drift;
      p.vx *= 0.995;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vr;
      const alpha = Math.min(1, (p.maxLife - p.life) / 35);
      cctx.save();
      cctx.globalAlpha = Math.max(0, alpha);
      cctx.translate(p.x * dpr, p.y * dpr);
      cctx.rotate(p.rotation);
      cctx.scale(dpr, dpr);
      if (p.glyph) {
        cctx.fillStyle = p.color;
        cctx.font = `${p.size}px "Quicksand", "Segoe UI", sans-serif`;
        cctx.textAlign = "center";
        cctx.textBaseline = "middle";
        cctx.fillText(p.glyph, 0, 0);
      } else {
        cctx.fillStyle = p.color;
        const w = p.size * 0.45;
        const h = p.size * 0.8;
        cctx.beginPath();
        if (cctx.roundRect) cctx.roundRect(-w / 2, -h / 2, w, h, 3);
        else cctx.rect(-w / 2, -h / 2, w, h);
        cctx.fill();
      }
      cctx.restore();
    });
    rafId = requestAnimationFrame(step);
  }

  function softRain(count) {
    if (!isMotion()) return;
    resizeCanvas();
    const palette = ["#ffc6df", "#e6d4ff", "#cfe7ff", "#ffe6c2", "#ffd0e2"];
    for (let i = 0; i < (count || 36); i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: -20 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 1.5,
        vy: 1.4 + Math.random() * 2.2,
        gravity: 0.012,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.06,
        size: 9 + Math.random() * 12,
        color: palette[Math.floor(Math.random() * palette.length)],
        glyph: Math.random() < 0.65 ? "♥" : "✦",
        life: 0,
        maxLife: 260,
        drift: (Math.random() - 0.5) * 0.1
      });
    }
    if (!rafId) rafId = requestAnimationFrame(step);
  }

  /* ---------- motion & haptics ---------- */
  function isMotion() {
    if (!Store.state.settings.motion) return false;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    return true;
  }
  function haptic(ms) {
    if (!Store.state.settings.haptics) return;
    if (navigator.vibrate) {
      try { navigator.vibrate(ms || 12); } catch (err) { /* noop */ }
    }
  }

  /* ---------- toasts ---------- */
  const toastRoot = document.getElementById("toasts");
  function toast(opts) {
    const o = typeof opts === "string" ? { title: opts } : (opts || {});
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<div class="toast-icon ${o.gold ? "gold" : ""}">${o.icon || "🎀"}</div>
      <div style="min-width:0;flex:1">
        <strong>${escapeHTML(o.title || "")}</strong>
        ${o.msg ? `<p>${escapeHTML(o.msg)}</p>` : ""}
      </div>
      <button class="toast-close" type="button" aria-label="Dismiss notification">✕</button>`;
    toastRoot.appendChild(el);
    const close = () => {
      el.classList.add("out");
      setTimeout(() => el.remove(), 300);
    };
    el.querySelector(".toast-close").addEventListener("click", close);
    setTimeout(close, o.duration || 4200);
    return close;
  }

  /* ---------- modal ---------- */
  const modalRoot = document.getElementById("modal-root");
  let lastFocus = null;

  function modal(opts) {
    const o = opts || {};
    closeModal();
    lastFocus = document.activeElement;
    const wrap = document.createElement("div");
    wrap.className = "modal-backdrop";
    wrap.innerHTML = `<div class="modal ${o.wide ? "wide" : ""}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button class="icon-btn sm modal-close" type="button" aria-label="Close dialog">✕</button>
      <div class="modal-head">
        <div class="modal-icon">${o.icon || "🎀"}</div>
        <div><h2 id="modal-title">${escapeHTML(o.title || "")}</h2>${o.sub ? `<p>${escapeHTML(o.sub)}</p>` : ""}</div>
      </div>
      <div class="modal-body">${o.body || ""}</div>
      ${o.actions ? `<div class="modal-actions"></div>` : ""}
    </div>`;
    modalRoot.appendChild(wrap);
    document.body.style.overflow = "hidden";

    const modalEl = wrap.querySelector(".modal");
    const close = () => {
      wrap.remove();
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      if (lastFocus && lastFocus.focus) {
        try { lastFocus.focus({ preventScroll: true }); } catch (err) { lastFocus.focus(); }
      }
      if (o.onClose) o.onClose();
    };
    const onKey = (e) => {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      if (e.key === "Tab") {
        const focusables = modalEl.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    wrap.addEventListener("mousedown", (e) => { if (e.target === wrap) close(); });
    wrap.querySelector(".modal-close").addEventListener("click", close);
    document.addEventListener("keydown", onKey);

    if (o.actions) {
      const bar = wrap.querySelector(".modal-actions");
      o.actions.forEach((a) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `btn ${a.variant === "primary" ? "btn-primary" : a.variant === "danger" ? "btn-danger" : "btn-soft"}`;
        btn.innerHTML = a.label;
        btn.addEventListener("click", () => {
          SFX.tap();
          if (a.onClick) a.onClick({ close, modal: modalEl });
          if (a.close !== false) close();
        });
        bar.appendChild(btn);
      });
    }

    if (o.onMount) o.onMount(modalEl, close);
    setTimeout(() => {
      const focusTarget = modalEl.querySelector("[data-autofocus]") || modalEl.querySelector("button, input");
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    }, 30);
    return { close, el: modalEl };
  }

  function closeModal() {
    const existing = modalRoot.querySelector(".modal-backdrop");
    if (existing) {
      existing.remove();
      document.body.style.overflow = "";
    }
  }

  function confirm(opts) {
    return new Promise((resolve) => {
      let decided = false;
      modal({
        title: opts.title || "Are you sure?",
        sub: opts.sub || "",
        icon: opts.icon || "🎀",
        body: opts.body ? `<p class="small muted" style="line-height:1.6">${opts.body}</p>` : "",
        actions: [
          { label: opts.cancelLabel || "Never mind", variant: "soft", onClick: () => { decided = true; resolve(false); } },
          { label: opts.confirmLabel || "Yes, please", variant: opts.danger ? "danger" : "primary", onClick: () => { decided = true; resolve(true); } }
        ],
        onClose: () => { if (!decided) resolve(false); }
      });
    });
  }

  /* ---------- mascot voice ---------- */
  let mascotExpression = "happy";
  let mascotLine = Data.line("greet");
  let expressionTimer = null;

  function mascotSVG(expr) {
    const acc = Store.state.profile.mascot;
    return Art.renderMascot(expr || mascotExpression, acc);
  }

  function say(text, expression, opts) {
    const o = opts || {};
    if (text) mascotLine = text;
    if (expression) mascotExpression = expression;
    document.querySelectorAll("[data-mascot-bubble]").forEach((el) => {
      el.textContent = mascotLine;
      el.classList.remove("pop");
      void el.offsetWidth;
      el.classList.add("pop");
    });
    document.querySelectorAll("[data-mascot-art]").forEach((el) => {
      el.innerHTML = mascotSVG(mascotExpression);
    });
    if (expressionTimer) clearTimeout(expressionTimer);
    if (expression && !o.hold) {
      expressionTimer = setTimeout(() => {
        mascotExpression = "happy";
        document.querySelectorAll("[data-mascot-art]").forEach((el) => {
          el.innerHTML = mascotSVG("happy");
        });
      }, o.holdMs || 5000);
    }
  }

  const react = {
    win() { say(Data.line("win"), "celebrate", { holdMs: 6000 }); },
    lose() { say(Data.line("lose"), "sad", { holdMs: 6000 }); },
    draw() { say(Data.line("draw"), "wink", { holdMs: 6000 }); },
    greet() { say(Data.line("greet"), "happy"); },
    think() { say(Data.line("aiThink"), "think"); },
    move() { say(Data.line("aiMove"), "happy"); },
    hint() { say(Data.line("hint"), "wink"); }
  };

  /* ---------- chrome ---------- */
  function escapeHTML(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  let lastStars = Store.state.stars;
  function refreshStars(animate) {
    const stars = Store.state.stars;
    document.querySelectorAll("[data-stars]").forEach((el) => { el.textContent = stars; });
    if (animate && stars !== lastStars) {
      document.querySelectorAll(".star-chip").forEach((el) => {
        el.classList.remove("pulse-pop");
        void el.offsetWidth;
        el.classList.add("pulse-pop");
      });
    }
    lastStars = stars;
  }

  function refreshAvatarChrome() {
    document.querySelectorAll("[data-top-avatar]").forEach((el) => {
      el.innerHTML = Art.renderAvatar(Store.state.profile.avatar);
      el.setAttribute("aria-label", `Open ${Store.state.profile.name}'s profile`);
    });
  }

  const NAV_ITEMS = [
    { id: "home", label: "Home", emoji: "🏠" },
    { id: "play", label: "Play", emoji: "🎮" },
    { id: "challenges", label: "Challenges", emoji: "🏆", shortLabel: "Quests" },
    { id: "customize", label: "Customize", emoji: "🎀", shortLabel: "Style" },
    { id: "rewards", label: "Rewards", emoji: "🛍️", shortLabel: "Shop" },
    { id: "profile", label: "Profile", emoji: "👤", shortLabel: "Me" },
    { id: "settings", label: "Settings", emoji: "⚙️" }
  ];
  const BOTTOM_IDS = ["home", "play", "challenges", "customize", "rewards"];

  function navHTML(active, mobile) {
    const items = mobile ? NAV_ITEMS.filter((n) => BOTTOM_IDS.includes(n.id)) : NAV_ITEMS;
    return items.map((n) => {
      const current = active === n.id ? ' aria-current="page"' : "";
      return mobile
        ? `<button class="bnav-link" type="button" data-action="nav:${n.id}"${current}><span class="bnav-emoji" aria-hidden="true">${n.emoji}</span><span>${escapeHTML(n.shortLabel || n.label)}</span></button>`
        : `<button class="nav-link" type="button" data-action="nav:${n.id}"${current}><span class="nav-emoji" aria-hidden="true">${n.emoji}</span>${escapeHTML(n.label)}</button>`;
    }).join("");
  }

  function renderNav(active) {
    const desktop = document.getElementById("desktop-nav");
    const bottom = document.getElementById("bottom-nav");
    if (desktop) desktop.innerHTML = navHTML(active, false);
    if (bottom) bottom.innerHTML = `<div class="bottom-nav-inner">${navHTML(active, true)}</div>`;
  }

  function refreshChrome(active) {
    refreshStars(false);
    refreshAvatarChrome();
    if (active) renderNav(active);
  }

  /* ---------- floating atmosphere ---------- */
  function initFloaties() {
    const root = document.getElementById("floaties");
    if (!root || root.childElementCount) return;
    const glyphs = ["✦", "♥", "🎀", "★", "🦋", "☁️", "🌸", "🍒", "✧", "💗"];
    const count = window.innerWidth < 700 ? 12 : 20;
    for (let i = 0; i < count; i++) {
      const span = document.createElement("span");
      span.className = "floaty";
      span.textContent = glyphs[i % glyphs.length];
      span.style.left = `${4 + Math.random() * 92}%`;
      span.style.top = `${4 + Math.random() * 92}%`;
      span.style.setProperty("--fs", `${10 + Math.random() * 13}px`);
      span.style.setProperty("--op", (0.18 + Math.random() * 0.32).toFixed(2));
      span.style.setProperty("--dur", `${18 + Math.random() * 20}s`);
      span.style.setProperty("--delay", `${-Math.random() * 20}s`);
      root.appendChild(span);
    }
  }

  function announce(text) {
    const live = document.getElementById("live");
    if (!live) return;
    live.textContent = "";
    setTimeout(() => { live.textContent = text; }, 60);
  }

  function burstText(text, x, y) {
    const el = document.createElement("div");
    el.className = "reward-burst";
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1600);
  }

  function initAudioUnlock() {
    const unlock = () => {
      ctx();
      if (Store.state.settings.music) startMusic();
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    if (Store.state.settings.music) {
      // will begin on the first gesture
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) stopMusic();
        else if (Store.state.settings.music) startMusic();
      });
    }
  }

  window.XOW.UI = {
    SFX, toast, modal, closeModal, confirm, say, react,
    mascotSVG, mascotLine: () => mascotLine, mascotExpression: () => mascotExpression,
    refreshChrome, refreshStars, refreshAvatarChrome, renderNav,
    navItems: NAV_ITEMS, initFloaties, launchConfetti, softRain,
    isMotion, haptic, escapeHTML, announce, burstText,
    setMusic(on) {
      if (on) startMusic(); else stopMusic();
    },
    startMusic, stopMusic, initAudioUnlock,
    startMusicIfEnabled() { if (Store.state.settings.music) startMusic(); }
  };
})();
