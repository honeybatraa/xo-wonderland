/* ============================================================
   XO WONDERLAND · Original SVG art
   Avatar builder + Bunni the mascot. All art is original,
   drawn with simple shapes in code.
   ============================================================ */
(function () {
  "use strict";
  let uidCounter = 0;
  const nextId = (p) => `x${p || "a"}${++uidCounter}`;

  const SKINS = {
    porcelain: { base: "#ffe2d2", shade: "#f4c6b0", line: "#d99b84" },
    rose: { base: "#f7c4ac", shade: "#e6a287", line: "#c9846b" },
    honey: { base: "#e8ad81", shade: "#d28f61", line: "#ab6c46" },
    cocoa: { base: "#bd7c56", shade: "#a4613f", line: "#7d452a" },
    mocha: { base: "#8e5c42", shade: "#774631", line: "#552d1e" }
  };

  const HAIRS = {
    honey: { main: "#d9a552", light: "#f2cf8a", dark: "#b07c34" },
    bubblegum: { main: "#e86fa9", light: "#ffa9cf", dark: "#bf4680" },
    lavender: { main: "#a980e0", light: "#d0b4ff", dark: "#825bc0" },
    cherry: { main: "#c23a56", light: "#ff7f90", dark: "#94213a" },
    mint: { main: "#5bc3a5", light: "#9ae9cf", dark: "#3b9c81" },
    midnight: { main: "#332a54", light: "#62538e", dark: "#1e1938" },
    platinum: { main: "#ded8e8", light: "#f9f5ff", dark: "#b7aec9" }
  };

  const OUTFITS = {
    dress: { main: "#ffd0e2", accent: "#ec5f9c", trim: "#fff8fb" },
    hoodie: { main: "#ddd3ff", accent: "#a087ec", trim: "#fdf9ff" },
    tee: { main: "#fff1f6", accent: "#f26d9f", trim: "#ffd6e5" },
    overalls: { main: "#a9c9ef", accent: "#f2b942", trim: "#fff6e8" },
    sailor: { main: "#fff6f2", accent: "#7d8fd6", trim: "#5366ad" },
    fairy: { main: "#ecdcff", accent: "#ff9fc6", trim: "#fff9ff" }
  };

  const BG = {
    candy: { a: "#ffe6f1", b: "#ffc9e2", c: "#eedbff" },
    sky: { a: "#e2f2ff", b: "#c6e6ff", c: "#e7fbf6" },
    hearts: { a: "#ffe4f2", b: "#ffc0dd", c: "#ffe9f3" },
    clouds: { a: "#f2eaff", b: "#dbe9ff", c: "#f8efff" },
    stars: { a: "#352a5e", b: "#5a4682", c: "#2a2c54" },
    garden: { a: "#ffedf2", b: "#e6f4da", c: "#fff4dd" },
    galaxy: { a: "#4b3a74", b: "#8b5f9f", c: "#466c9f" }
  };

  const heart = (x, y, s, color, opacity) =>
    `<path d="M0 3C-7-4-14 3 0 12 14 3 7-4 0 3Z" transform="translate(${x} ${y}) scale(${s})" fill="${color}" opacity="${opacity == null ? 1 : opacity}"/>`;

  const sparkle = (x, y, s, color, opacity) =>
    `<path d="M0-7 1.9-1.9 7 0 1.9 1.9 0 7-1.9 1.9-7 0-1.9-1.9Z" transform="translate(${x} ${y}) scale(${s})" fill="${color}" opacity="${opacity == null ? 1 : opacity}"/>`;

  const cloud = (x, y, s, color, opacity) =>
    `<g transform="translate(${x} ${y}) scale(${s})" fill="${color}" opacity="${opacity}">` +
    `<circle cx="0" cy="0" r="10"/><circle cx="12" cy="-4" r="12"/><circle cx="25" cy="1" r="9"/>` +
    `<rect x="-8" y="0" width="42" height="11" rx="5.5"/></g>`;

  const butterflyShape = (x, y, s, color, color2) =>
    `<g transform="translate(${x} ${y}) scale(${s}) rotate(-12)">` +
    `<path d="M0 0C-10-10-16-2-9 5-15 9-7 17 0 7Z" fill="${color}"/>` +
    `<path d="M0 0C10-10 16-2 9 5 15 9 7 17 0 7Z" fill="${color2 || color}"/>` +
    `<path d="M0-2V8" stroke="#7c5172" stroke-width="1.4" stroke-linecap="round"/></g>`;

  /* ---------- SVG background scenes ---------- */
  function backgroundArt(bgId, uid) {
    const p = BG[bgId] || BG.candy;
    const gid = `${uid}bg`;
    let art = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="${p.a}"/><stop offset=".55" stop-color="${p.b}"/><stop offset="1" stop-color="${p.c}"/></linearGradient></defs>` +
      `<rect width="200" height="200" fill="url(#${gid})"/>`;

    if (bgId === "candy" || bgId === "hearts") {
      art += heart(22, 26, 1.5, "#fff", .5) + heart(170, 46, 1.1, "#ff8fbc", .5) +
        heart(32, 168, .9, "#ff8fbc", .4) + heart(164, 158, 1.3, "#fff", .55) +
        heart(120, 22, .7, "#ff77ae", .4);
      art += sparkle(48, 60, .7, "#fff", .8) + sparkle(178, 112, .55, "#fff", .7) + sparkle(16, 120, .5, "#fff", .6);
    } else if (bgId === "sky" || bgId === "clouds") {
      art += cloud(20, 38, 1.15, "#ffffff", .72) + cloud(132, 26, .8, "#ffffff", .6) +
        cloud(140, 166, 1.2, "#ffffff", .55) + cloud(14, 148, .7, "#ffffff", .5);
      art += sparkle(44, 76, .7, "#fff", .85) + heart(166, 96, .8, "#ffb6d6", .5);
    } else if (bgId === "stars") {
      art += sparkle(30, 40, .8, "#ffe7a6", .9) + sparkle(168, 30, .6, "#fff", .8) +
        sparkle(150, 160, .7, "#ffd36e", .9) + sparkle(38, 138, .5, "#fff", .8) +
        sparkle(94, 24, .45, "#fff", .7) + sparkle(180, 104, .4, "#fff", .7);
      art += `<circle cx="156" cy="66" r="18" fill="#ffeab5" opacity=".9"/>` +
        `<circle cx="163" cy="60" r="17" fill="#3d3168" opacity=".95"/>`;
      art += heart(56, 168, .7, "#ffb6d6", .45);
    } else if (bgId === "garden") {
      art += `<circle cx="24" cy="172" r="16" fill="#b9dfae" opacity=".7"/>` +
        `<circle cx="50" cy="184" r="11" fill="#a6d6a0" opacity=".7"/>` +
        `<circle cx="176" cy="164" r="19" fill="#b9dfae" opacity=".6"/>`;
      art += flowerShape(30, 48, 1.1, "#ff9dbd", "#ffe08f") +
        flowerShape(168, 76, .85, "#ffffff", "#ffc46b") +
        flowerShape(56, 160, .8, "#ffb3ce", "#ffe08f") +
        flowerShape(158, 148, 1, "#ffffff", "#ffd0e2");
      art += sparkle(100, 24, .5, "#fff", .8);
    } else if (bgId === "galaxy") {
      art += `<path d="M-20 150C30 100 70 190 130 140S210 90 230 130" fill="none" stroke="#ffd8ef" stroke-width="10" opacity=".18"/>` +
        `<path d="M-20 160C30 110 70 200 130 150S210 100 230 140" fill="none" stroke="#fff" stroke-width="3" opacity=".16"/>`;
      art += sparkle(34, 36, .75, "#ffe7a6", .9) + sparkle(166, 46, .55, "#fff", .9) +
        sparkle(58, 160, .55, "#ffd36e", .8) + sparkle(148, 124, .4, "#fff", .8) +
        heart(144, 174, .7, "#ffc3df", .55);
    }
    return art;
  }

  function flowerShape(x, y, s, petal, center) {
    return `<g transform="translate(${x} ${y}) scale(${s})">` +
      `<circle cx="0" cy="-8" r="5.5" fill="${petal}"/><circle cx="7.6" cy="-2.5" r="5.5" fill="${petal}"/>` +
      `<circle cx="4.7" cy="6.5" r="5.5" fill="${petal}"/><circle cx="-4.7" cy="6.5" r="5.5" fill="${petal}"/>` +
      `<circle cx="-7.6" cy="-2.5" r="5.5" fill="${petal}"/><circle cx="0" cy="0" r="4" fill="${center}"/></g>`;
  }

  function decorArt(decorId) {
    if (decorId === "sparkles") {
      return sparkle(36, 54, .8, "#fff", .95) + sparkle(172, 62, .6, "#ffe9a9", .95) +
        sparkle(150, 168, .55, "#fff", .85) + sparkle(30, 150, .45, "#ffd8ec", .9);
    }
    if (decorId === "halo") {
      const stars = [];
      for (let i = 0; i < 6; i++) {
        const x = 52 + i * 19.5;
        const y = 26 + Math.sin((i / 5) * Math.PI) * -9;
        stars.push(sparkle(x, y, .55 + (i % 2) * .18, "#ffd36e", .95));
      }
      return stars.join("");
    }
    if (decorId === "petals") {
      return `<g opacity=".9">` +
        `<ellipse cx="30" cy="48" rx="7" ry="3.4" fill="#ffb6d6" transform="rotate(-28 30 48)"/>` +
        `<ellipse cx="170" cy="42" rx="6" ry="3" fill="#ffd0e2" transform="rotate(32 170 42)"/>` +
        `<ellipse cx="178" cy="152" rx="7.5" ry="3.5" fill="#ffc3df" transform="rotate(-18 178 152)"/>` +
        `<ellipse cx="24" cy="158" rx="6" ry="3" fill="#ffd8e8" transform="rotate(25 24 158)"/>` +
        `<ellipse cx="98" cy="22" rx="5" ry="2.5" fill="#ffe0ec" transform="rotate(10 98 22)"/></g>`;
    }
    if (decorId === "butterflies") {
      return butterflyShape(38, 58, .9, "#ff9ec9", "#d9b6ff") + butterflyShape(165, 74, .7, "#c9a8ff", "#ffb8d8");
    }
    if (decorId === "gems") {
      return `<g opacity=".9">` +
        `<path d="M36 44l7 10-7 12-7-12z" fill="#a9d8ff"/><path d="M36 44l3 10-3 12-3-12z" fill="#fff" opacity=".55"/>` +
        `<path d="M168 142l6 9-6 11-6-11z" fill="#ffb8d8"/><path d="M168 142l3 9-3 11-3-11z" fill="#fff" opacity=".5"/>` +
        `<path d="M154 44l5 8-5 9-5-9z" fill="#ffe08f"/></g>`;
    }
    return "";
  }

  /* ---------- hair ---------- */
  function hairBack(style, h) {
    const base = (d, extra) => `<path d="${d}" fill="${h.dark}"/>${extra || ""}`;
    if (style === "bob") {
      return base("M57 104c-4-34 16-58 43-58s47 24 43 58c1 17 4 26 10 36-15-6-27-6-32 4H79c-5-10-17-10-32-4 6-10 9-19 10-36Z");
    }
    if (style === "buns") {
      return base("M58 106c-3-33 17-56 42-56s45 23 42 56c1 15 5 24 11 34-15-7-29-7-35 5H82c-6-12-20-12-35-5 6-10 11-19 11-34Z") +
        `<circle cx="63" cy="49" r="20" fill="${h.main}"/><circle cx="137" cy="49" r="20" fill="${h.main}"/>` +
        `<circle cx="63" cy="49" r="12" fill="${h.light}" opacity=".32"/><circle cx="137" cy="49" r="12" fill="${h.light}" opacity=".32"/>` +
        `<path d="M54 62c4 4 14 4 18 0M128 62c4 4 14 4 18 0" stroke="${h.dark}" stroke-width="2.2" fill="none" opacity=".7"/>`;
    }
    if (style === "twintails") {
      return base("M59 104c-3-32 17-55 41-55s44 23 41 55c2 16 6 26 12 36-15-7-27-7-33 4H80c-6-11-18-11-33-4 6-10 10-20 12-36Z") +
        `<path d="M59 88c-16 2-25 14-27 31-2 17 3 30 12 40 4-16 10-27 21-34Z" fill="${h.main}"/>` +
        `<path d="M141 88c16 2 25 14 27 31 2 17-3 30-12 40-4-16-10-27-21-34Z" fill="${h.main}"/>` +
        `<circle cx="49" cy="128" r="11" fill="${h.dark}" opacity=".55"/><circle cx="151" cy="128" r="11" fill="${h.dark}" opacity=".55"/>`;
    }
    if (style === "ponytail") {
      return base("M60 104c-3-32 17-55 40-55s43 23 40 55c1 14 4 23 10 33-14-7-27-7-33 4H83c-6-11-19-11-33-4 6-10 9-19 10-33Z") +
        `<path d="M137 66c15-19 32-13 36 1 5 17-2 32-11 44-6 8-11 14-15 24-6-10-3-23 4-34 8-13 7-23-2-27-5-2-9-3-12-8Z" fill="${h.main}"/>` +
        `<circle cx="148" cy="70" r="7" fill="${h.dark}" opacity=".6"/>`;
    }
    if (style === "curls") {
      let curls = "";
      const pts = [[52, 116], [49, 132], [53, 148], [61, 160], [147, 116], [151, 132], [147, 148], [139, 160]];
      pts.forEach(([x, y], i) => {
        curls += `<circle cx="${x}" cy="${y}" r="${12 - (i % 3)}" fill="${h.main}"/>`;
      });
      return base("M57 102c-3-33 17-56 43-56s46 23 43 56c1 14 4 23 10 33-15-7-28-7-34 5H81c-6-12-19-12-34-5 6-10 10-19 10-33Z") + curls;
    }
    // waves
    return base("M55 104c-3-35 18-59 45-59s48 24 45 59c1 18 4 29 10 39-16-8-28-8-34 4H79c-6-12-18-12-34-4 6-10 9-21 10-39Z") +
      `<path d="M56 118c-8 20-7 37 2 49 8-8 11-20 12-31 1-11-2-18-14-18Z" fill="${h.main}"/>` +
      `<path d="M144 118c8 20 7 37-2 49-8-8-11-20-12-31-1-11 2-18 14-18Z" fill="${h.main}"/>`;
  }

  function hairExtra(style, h) {
    if (style === "waves") {
      return `<path d="M64 84c-8 28-8 53 0 72 7-7 10-19 10-32 0-14-3-28-10-40Z" fill="${h.main}"/>` +
        `<path d="M136 84c8 28 8 53 0 72-7-7-10-19-10-32 0-14 3-28 10-40Z" fill="${h.main}"/>` +
        `<path d="M62 88c-4 20-4 38 0 54" stroke="${h.dark}" stroke-width="2" opacity=".35" fill="none"/>` +
        `<path d="M138 88c4 20 4 38 0 54" stroke="${h.dark}" stroke-width="2" opacity=".35" fill="none"/>`;
    }
    if (style === "curls") {
      return `<circle cx="63" cy="92" r="10" fill="${h.main}"/><circle cx="137" cy="92" r="10" fill="${h.main}"/>`;
    }
    if (style === "buns") {
      return `<circle cx="63" cy="49" r="11" fill="${h.light}" opacity=".35"/><circle cx="137" cy="49" r="11" fill="${h.light}" opacity=".35"/>`;
    }
    return "";
  }

  function bangs(style, h) {
    if (style === "bob") {
      return `<path d="M63 88c1-26 17-42 37-42s36 16 37 42c-6-10-12-13-19-13-6-7-12-10-18-10s-12 3-18 10c-7 0-13 3-19 13Z" fill="${h.main}"/>` +
        `<path d="M80 62c9-8 21-10 31-6" stroke="${h.light}" stroke-width="3.6" stroke-linecap="round" fill="none" opacity=".55"/>`;
    }
    return `<path d="M63 94c-1-29 16-48 37-48s38 19 37 48c-5-12-12-20-22-22-6-8-14-12-22-9-8 2-14 9-17 16-5 3-10 8-13 15Z" fill="${h.main}"/>` +
      `<path d="M77 62c8-7 18-8 26-4" stroke="${h.light}" stroke-width="3.8" stroke-linecap="round" fill="none" opacity=".6"/>` +
      `<path d="M71 79c4-6 9-10 15-12" stroke="${h.light}" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".45"/>`;
  }

  /* ---------- outfit ---------- */
  function outfitArt(outfit, fit) {
    const body = `<path d="M44 200c3-36 25-56 56-56s53 20 56 56Z" fill="${fit.main}"/>`;
    if (outfit === "hoodie") {
      return body +
        `<path d="M73 160c0-14 12-24 27-24s27 10 27 24c-7 9-16 13-27 13s-20-4-27-13Z" fill="${fit.accent}" opacity=".9"/>` +
        `<path d="M88 152v-10M112 152v-10" stroke="${fit.trim}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<circle cx="88" cy="141" r="2.6" fill="${fit.trim}"/><circle cx="112" cy="141" r="2.6" fill="${fit.trim}"/>` +
        `<path d="M78 176h44v12c0 4-3 7-7 7H85c-4 0-7-3-7-7Z" fill="#fff" opacity=".28"/>` +
        `<path d="M60 164c-6 4-9 10-10 17M140 164c6 4 9 10 10 17" stroke="${fit.accent}" stroke-width="2" opacity=".5" fill="none"/>`;
    }
    if (outfit === "tee") {
      return body +
        `<path d="M70 155c2 7 8 11 14 11M130 155c-2 7-8 11-14 11" stroke="${fit.trim}" stroke-width="5" stroke-linecap="round" fill="none"/>` +
        heart(100, 164, 2.4, fit.accent, .95) +
        `<path d="M84 156c5-3 11-3 16 0s11 3 16 0" stroke="${fit.accent}" stroke-width="2" fill="none" opacity=".5"/>`;
    }
    if (outfit === "overalls") {
      return `<path d="M44 200c3-36 25-56 56-56s53 20 56 56Z" fill="${fit.trim}"/>` +
        `<path d="M74 158c8-6 17-9 26-9s18 3 26 9l6 42H68Z" fill="${fit.main}"/>` +
        `<path d="M80 150l-4 14M120 150l4 14" stroke="${fit.main}" stroke-width="7" stroke-linecap="round"/>` +
        `<circle cx="80" cy="159" r="3" fill="${fit.accent}"/><circle cx="120" cy="159" r="3" fill="${fit.accent}"/>` +
        `<rect x="88" y="170" width="24" height="18" rx="6" fill="${fit.trim}" opacity=".75"/>` +
        heart(100, 176, .8, fit.accent, .9);
    }
    if (outfit === "sailor") {
      return body +
        `<path d="M76 148l24 20 24-20-7-5H83Z" fill="${fit.accent}"/>` +
        `<path d="M82 150l18 15 18-15" stroke="${fit.trim}" stroke-width="2.2" fill="none" opacity=".8"/>` +
        `<path d="M88 152h24" stroke="${fit.trim}" stroke-width="1.6" opacity=".7"/>` +
        `<path d="M66 160c-4 8-6 16-6 25M134 160c4 8 6 16 6 25" stroke="${fit.accent}" stroke-width="5" opacity=".75" fill="none"/>` +
        `<path d="M94 172c4-4 8-4 12 0-2 3-4 5-6 7-2-2-4-4-6-7Z" fill="${fit.accent}"/>` +
        `<path d="M100 179l-5 8M100 179l5 8" stroke="${fit.accent}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    if (outfit === "fairy") {
      return `<path d="M50 162c-12 4-18 14-18 26 10-4 17-6 24-4Z" fill="#fff" opacity=".5"/>` +
        `<path d="M150 162c12 4 18 14 18 26-10-4-17-6-24-4Z" fill="#fff" opacity=".5"/>` +
        body +
        `<path d="M58 184c10 6 20 8 42 8s32-2 42-8c-4 10-14 16-42 16s-38-6-42-16Z" fill="${fit.accent}" opacity=".45"/>` +
        `<path d="M66 172c12 6 22 8 34 8s22-2 34-8" stroke="${fit.trim}" stroke-width="2.4" fill="none" opacity=".9"/>` +
        sparkle(84, 168, .5, "#fff", .95) + sparkle(116, 176, .38, fit.accent, .95) +
        `<path d="M100 156l-6 10 6 8 6-8Z" fill="${fit.accent}" opacity=".8"/>`;
    }
    // dress
    return body +
      `<circle cx="64" cy="160" r="15" fill="${fit.main}"/><circle cx="136" cy="160" r="15" fill="${fit.main}"/>` +
      `<path d="M84 148c4 9 10 14 16 14s12-5 16-14c-5-3-10-5-16-5s-11 2-16 5Z" fill="${fit.trim}"/>` +
      `<path d="M76 184c10 6 38 6 48 0" stroke="${fit.trim}" stroke-width="3" fill="none" opacity=".7"/>` +
      `<path d="M92 170c3-4 5-4 8 0-2 2-3 4-4 6-1-2-2-4-4-6Z" fill="${fit.accent}"/>` +
      `<path d="M100 176l-4 8M100 176l4 8" stroke="${fit.accent}" stroke-width="2.6" stroke-linecap="round"/>` +
      sparkle(76, 176, .35, "#fff", .8) + sparkle(126, 170, .3, "#fff", .75);
  }

  /* ---------- avatar ---------- */
  function renderAvatar(av, opts) {
    const options = opts || {};
    const skin = SKINS[av.skin] || SKINS.porcelain;
    const h = HAIRS[av.hairColor] || HAIRS.honey;
    const fit = OUTFITS[av.outfit] || OUTFITS.dress;
    const uid = nextId("av");
    const style = av.hair || "waves";
    const acc = av.accessory || "none";
    const bgId = av.bg || "candy";
    const decor = av.decor || "sparkles";
    const label = options.label || "Your avatar";

    let accessoryArt = "";
    if (acc === "bow") {
      accessoryArt = `<g transform="translate(70 52) rotate(-12)">
        <path d="M0 0C-16-10-24 2-11 8-22 14-12 22 0 10Z" fill="#ff6fae"/>
        <path d="M0 0C16-10 24 2 11 8 22 14 12 22 0 10Z" fill="#ff8fc1"/>
        <circle cx="0" cy="8" r="5.5" fill="#ffd1e3"/>
        <path d="M-3 12l-4 14M3 12l4 14" stroke="#ff9ac9" stroke-width="3" stroke-linecap="round"/></g>`;
    } else if (acc === "crown") {
      accessoryArt = `<g transform="translate(100 44)">
        <path d="M-18 8 1-4 8 8 16-2 20 12H-20Z" fill="#ffd36e" stroke="#e9a92f" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="-10" cy="6" r="2" fill="#ff8ab5"/><circle cx="1" cy="3" r="2" fill="#9ad7ff"/><circle cx="12" cy="7" r="2" fill="#ffb8d8"/></g>`;
    } else if (acc === "glasses") {
      accessoryArt = `<g fill="none" stroke="#c2437f" stroke-width="2">
        <rect x="74" y="92" width="23" height="17" rx="8" fill="#ffd7e8" fill-opacity=".32"/>
        <rect x="103" y="92" width="23" height="17" rx="8" fill="#ffd7e8" fill-opacity=".32"/>
        <path d="M97 99h6M74 98l-9-2M126 98l9-2"/></g>` +
        `<path d="M83 96l3-2M112 96l3-2" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>`;
    } else if (acc === "flower") {
      accessoryArt = `<g transform="translate(132 58) scale(.9)">` +
        [`0 -10`, `9 -4`, `7 7`, `-7 7`, `-9 -4`].map((pair) => {
          const [px, py] = pair.split(" ").map(Number);
          return `<circle cx="${px}" cy="${py}" r="5" fill="#fff8fb"/>`;
        }).join("") +
        `<circle cx="0" cy="0" r="4" fill="#ffd36e"/></g>`;
    } else if (acc === "starclip") {
      accessoryArt = sparkle(72, 70, .95, "#ffd36e", 1) + sparkle(72, 70, .45, "#fff", .9);
    }

    return `<svg viewBox="0 0 200 200" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <clipPath id="${uid}clip"><circle cx="100" cy="100" r="100"/></clipPath>
        <radialGradient id="${uid}glow" cx=".5" cy=".25" r=".8">
          <stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${uid}skin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${skin.base}"/><stop offset="1" stop-color="${skin.shade}"/>
        </linearGradient>
      </defs>
      <g clip-path="url(#${uid}clip)">
        ${backgroundArt(bgId, uid)}
        <rect width="200" height="200" fill="url(#${uid}glow)"/>
        ${decorArt(decor)}
        ${hairBack(style, h)}
        ${outfitArt(av.outfit, fit)}
        <path d="M92 124h16v24c0 7-16 7-16 0Z" fill="${skin.shade}"/>
        <ellipse cx="100" cy="98" rx="35" ry="38" fill="url(#${uid}skin)"/>
        <ellipse cx="67" cy="105" rx="6" ry="9" fill="${skin.shade}" opacity=".85"/>
        <ellipse cx="133" cy="105" rx="6" ry="9" fill="${skin.shade}" opacity=".85"/>
        ${bangs(style, h)}
        ${hairExtra(style, h)}
        <!-- eyes -->
        <ellipse cx="86" cy="101" rx="4.6" ry="6" fill="#3b2338"/>
        <ellipse cx="114" cy="101" rx="4.6" ry="6" fill="#3b2338"/>
        <circle cx="84.6" cy="98.6" r="1.9" fill="#fff"/>
        <circle cx="112.6" cy="98.6" r="1.9" fill="#fff"/>
        <circle cx="87" cy="104" r="1" fill="${fit.accent}" opacity=".8"/>
        <circle cx="115" cy="104" r="1" fill="${fit.accent}" opacity=".8"/>
        <path d="M79 92c2-2 5-3 8-2M113 90c3-1 6 0 8 2" stroke="${h.dark}" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".65"/>
        <path d="M80 95.5 77.5 94M120 95.5 122.5 94" stroke="#3b2338" stroke-width="1.5" stroke-linecap="round"/>
        <ellipse cx="73" cy="113" rx="8" ry="4.2" fill="#ffa8c5" opacity=".55"/>
        <ellipse cx="127" cy="113" rx="8" ry="4.2" fill="#ffa8c5" opacity=".55"/>
        <path d="M97 111q3 2.6 6 0" stroke="#a4566e" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path d="M100 106.5q0 1.8 0 2.6" stroke="${skin.line}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>
        ${accessoryArt}
        ${heart(64, 116, .45, "#ffd36e", .95)}
      </g>
    </svg>`;
  }

  /* ---------- mascot ---------- */
  function mascotFace(expression) {
    switch (expression) {
      case "love":
        return `<g>
          <path d="M85 96c-8-8-16 1 0 12 16-11 8-20 0-12Z" fill="#ff5d9e"/>
          <path d="M129 96c-8-8-16 1 0 12 16-11 8-20 0-12Z" fill="#ff5d9e"/>
          <path d="M100 112q10 9 20 0" stroke="#a4566e" stroke-width="2.4" stroke-linecap="round" fill="none"/>
          <path d="M110 116q0 4 0 5" stroke="#a4566e" stroke-width="1.8" stroke-linecap="round"/>
        </g>`;
      case "cheer":
        return `<path d="M80 97q7-8 14 0M126 97q7-8 14 0" stroke="#3b2338" stroke-width="3.4" stroke-linecap="round" fill="none"/>
          <ellipse cx="110" cy="116" rx="9" ry="7" fill="#b34a6c"/>
          <ellipse cx="110" cy="119" rx="5.5" ry="3.6" fill="#ff9ab9"/>
          <ellipse cx="72" cy="111" rx="9" ry="4.6" fill="#ffa8c5" opacity=".6"/>
          <ellipse cx="148" cy="111" rx="9" ry="4.6" fill="#ffa8c5" opacity=".6"/>`;
      case "sad":
        return `<path d="M82 100q6 5 12 0M126 100q6 5 12 0" stroke="#3b2338" stroke-width="3.2" stroke-linecap="round" fill="none"/>
          <path d="M108 118q3-3 6 0" stroke="#a4566e" stroke-width="2.2" stroke-linecap="round" fill="none"/>
          <path d="M90 107c0 5-4 9-4 9s-4-4-4-9 8-5 8 0Z" fill="#9ad7ff" opacity=".9"/>
          <ellipse cx="72" cy="112" rx="8" ry="4" fill="#ffa8c5" opacity=".5"/>
          <ellipse cx="148" cy="112" rx="8" ry="4" fill="#ffa8c5" opacity=".5"/>`;
      case "think":
        return `<ellipse cx="88" cy="100" rx="5" ry="6.4" fill="#3b2338"/>
          <circle cx="86.6" cy="98" r="2" fill="#fff"/>
          <path d="M125 101q7-4 13 0" stroke="#3b2338" stroke-width="3.2" stroke-linecap="round" fill="none"/>
          <path d="M96 116q6 4 12 0" stroke="#a4566e" stroke-width="2.2" stroke-linecap="round" fill="none"/>
          <circle cx="64" cy="120" r="10" fill="#fff8f2"/>
          <path d="M66 114q9 3 12 9M74 126q0 10-6 16" stroke="#e9bfae" stroke-width="2" fill="none" opacity=".6"/>`;
      case "wink":
        return `<ellipse cx="88" cy="100" rx="5" ry="6.2" fill="#3b2338"/>
          <circle cx="86.6" cy="98" r="2" fill="#fff"/>
          <path d="M126 99q7-5 13 0" stroke="#3b2338" stroke-width="3.2" stroke-linecap="round" fill="none"/>
          <path d="M101 114q7 6 14 0" stroke="#a4566e" stroke-width="2.4" stroke-linecap="round" fill="none"/>
          <ellipse cx="72" cy="111" rx="8" ry="4" fill="#ffa8c5" opacity=".55"/>
          <ellipse cx="148" cy="111" rx="8" ry="4" fill="#ffa8c5" opacity=".55"/>`;
      case "sleepy":
        return `<path d="M81 100q7 5 14 0M125 100q7 5 14 0" stroke="#3b2338" stroke-width="3" stroke-linecap="round" fill="none"/>
          <path d="M104 116q6 3 12 0" stroke="#a4566e" stroke-width="2.2" stroke-linecap="round" fill="none"/>
          <text x="160" y="70" font-family="Baloo 2, sans-serif" font-size="14" fill="#a68cff" opacity=".9">z</text>
          <text x="172" y="55" font-family="Baloo 2, sans-serif" font-size="10" fill="#a68cff" opacity=".7">z</text>`;
      case "celebrate":
        return `<path d="M82 99l2.4 4.6 4.6 2.4-4.6 2.4L82 113l-2.4-4.6L75 106l4.6-2.4Z" fill="#ffb830"/>
          <path d="M132 99l2.4 4.6 4.6 2.4-4.6 2.4L132 113l-2.4-4.6L125 106l4.6-2.4Z" fill="#ffb830"/>
          <path d="M98 114q12 10 24 0" stroke="#a4566e" stroke-width="2.6" stroke-linecap="round" fill="none"/>
          <ellipse cx="71" cy="111" rx="9" ry="4.6" fill="#ffa8c5" opacity=".65"/>
          <ellipse cx="149" cy="111" rx="9" ry="4.6" fill="#ffa8c5" opacity=".65"/>`;
      default:
        return `<ellipse cx="88" cy="100" rx="5.4" ry="6.9" fill="#3b2338"/>
          <ellipse cx="132" cy="100" rx="5.4" ry="6.9" fill="#3b2338"/>
          <circle cx="86.2" cy="97.6" r="2.2" fill="#fff"/>
          <circle cx="130.2" cy="97.6" r="2.2" fill="#fff"/>
          <path d="M83 91q4-3 8-1M129 91q4-3 8-1" stroke="#c39b8d" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".7"/>
          <path d="M102 112q4 3 8 0" stroke="#a4566e" stroke-width="2.2" stroke-linecap="round" fill="none"/>
          <path d="M110 108q0 2 0 3" stroke="#c39b8d" stroke-width="1.8" stroke-linecap="round"/>
          <ellipse cx="72" cy="110" rx="9" ry="4.4" fill="#ffa8c5" opacity=".58"/>
          <ellipse cx="148" cy="110" rx="9" ry="4.4" fill="#ffa8c5" opacity=".58"/>`;
    }
  }

  function renderMascot(expression, accessory, opts) {
    const expr = expression || "happy";
    const acc = accessory || "bow";
    const options = opts || {};
    const uid = nextId("m");
    const droopy = expr === "sad" || expr === "sleepy";
    const earTilt = droopy ? 18 : 0;
    let accArt = "";
    if (acc === "bow") {
      accArt = `<g transform="translate(70 66) rotate(-14)">
        <path d="M0 0C-16-10-25 3-11 9-23 15-12 24 0 10Z" fill="#ff5d9e"/>
        <path d="M0 0C16-10 25 3 11 9 23 15 12 24 0 10Z" fill="#ff86b8"/>
        <circle cx="0" cy="9" r="5.6" fill="#ffd1e3"/></g>`;
    } else if (acc === "starclip") {
      accArt = sparkle(68, 72, 1.1, "#ffd36e", 1) + sparkle(68, 72, .5, "#fff", .9);
    } else if (acc === "flower") {
      accArt = `<g transform="translate(67 66) scale(.95)">` +
        [`0 -10`, `9 -4`, `7 7`, `-7 7`, `-9 -4`].map((pair) => {
          const [px, py] = pair.split(" ").map(Number);
          return `<circle cx="${px}" cy="${py}" r="5" fill="#fff8fb"/>`;
        }).join("") + `<circle cx="0" cy="0" r="4" fill="#ffd36e"/></g>`;
    } else if (acc === "crown") {
      accArt = `<g transform="translate(110 56)">
        <path d="M-22 10 0-4 9 10 18-2 22 14H-22Z" fill="#ffd36e" stroke="#e9a92f" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="-12" cy="7" r="2.2" fill="#ff8ab5"/><circle cx="1" cy="3" r="2.2" fill="#9ad7ff"/><circle cx="14" cy="8" r="2.2" fill="#ffb8d8"/></g>`;
    }

    const cheer = expr === "cheer" || expr === "celebrate";
    const armL = cheer
      ? `<ellipse cx="48" cy="150" rx="17" ry="24" fill="#fff6ef" transform="rotate(24 48 150)"/><ellipse cx="48" cy="150" rx="9" ry="12" fill="#ffd9e6" transform="rotate(24 48 150)" opacity=".7"/>`
      : `<ellipse cx="53" cy="182" rx="18" ry="14" fill="#fff6ef"/><ellipse cx="53" cy="182" rx="9" ry="7" fill="#ffd9e6" opacity=".55"/>`;
    const armR = cheer
      ? `<ellipse cx="172" cy="150" rx="17" ry="24" fill="#fff6ef" transform="rotate(-24 172 150)"/><ellipse cx="172" cy="150" rx="9" ry="12" fill="#ffd9e6" transform="rotate(-24 172 150)" opacity=".7"/>`
      : `<ellipse cx="167" cy="182" rx="18" ry="14" fill="#fff6ef"/><ellipse cx="167" cy="182" rx="9" ry="7" fill="#ffd9e6" opacity=".55"/>`;

    const extras = cheer
      ? sparkle(32, 98, .9, "#ffd36e", .95) + sparkle(188, 82, .7, "#ff9ec9", .9) + sparkle(186, 174, .55, "#c9a8ff", .8)
      : expr === "love"
        ? heart(28, 84, .8, "#ff8fbc", .8) + heart(198, 110, .6, "#ffb8d8", .7) + sparkle(190, 60, .6, "#ffd36e", .8)
        : expr === "sad"
          ? ""
          : sparkle(30, 72, .6, "#ffd36e", .8) + sparkle(192, 120, .45, "#ff9ec9", .7);

    return `<svg viewBox="0 0 220 220" role="img" aria-label="Bunni the mascot, ${expr}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${uid}fur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fffdf9"/><stop offset="1" stop-color="#fff0e6"/>
        </linearGradient>
        <linearGradient id="${uid}ear" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffd7e6"/><stop offset="1" stop-color="#ffb0cd"/>
        </linearGradient>
      </defs>
      ${extras}
      <ellipse cx="110" cy="204" rx="52" ry="10" fill="#d9a7bd" opacity=".18"/>
      <!-- ears -->
      <g transform="rotate(${-10 - earTilt} 82 72)">
        <ellipse cx="82" cy="52" rx="19" ry="46" fill="url(#${uid}fur)" stroke="#f6d9ca" stroke-width="1.5"/>
        <ellipse cx="82" cy="54" rx="10" ry="33" fill="url(#${uid}ear)"/>
      </g>
      <g transform="rotate(${10 + earTilt} 138 72)">
        <ellipse cx="138" cy="52" rx="19" ry="46" fill="url(#${uid}fur)" stroke="#f6d9ca" stroke-width="1.5"/>
        <ellipse cx="138" cy="54" rx="10" ry="33" fill="url(#${uid}ear)"/>
      </g>
      ${armL}${armR}
      <!-- body -->
      <ellipse cx="110" cy="174" rx="50" ry="42" fill="url(#${uid}fur)"/>
      <path d="M92 158c5 5 12 8 18 8s13-3 18-8" stroke="#ffcfe0" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M104 166l6 8 6-8" stroke="#ff9ec9" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- head -->
      <ellipse cx="110" cy="106" rx="61" ry="55" fill="url(#${uid}fur)" stroke="#f6d9ca" stroke-width="1.5"/>
      <ellipse cx="110" cy="122" rx="42" ry="28" fill="#fff" opacity=".35"/>
      <ellipse cx="84" cy="118" rx="16" ry="12" fill="#fff" opacity=".3"/>
      <!-- muzzle -->
      <ellipse cx="110" cy="115" rx="7" ry="5" fill="#ffabc9"/>
      <path d="M110 119v4M103 125q7 6 14 0" stroke="#a4566e" stroke-width="2.2" stroke-linecap="round" fill="none"/>
      ${mascotFace(expr)}
      <!-- whiskers -->
      <path d="M66 112c-6-2-12-2-17 0M66 118c-6 0-11 2-15 5M154 112c6-2 12-2 17 0M154 118c6 0 11 2 15 5" stroke="#e3bcab" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>
      ${accArt}
    </svg>`;
  }

  function bowSvg() {
    return `<svg viewBox="0 0 90 70" aria-hidden="true">
      <path d="M42 30C24 12 4 24 18 40-2 50 16 68 42 44Z" fill="#ff7fb6"/>
      <path d="M48 30C66 12 86 24 72 40 92 50 74 68 48 44Z" fill="#ff9ac6"/>
      <path d="M36 32C20 18 8 28 20 38 8 48 22 58 37 42Z" fill="#ffd3e6" opacity=".55"/>
      <path d="M54 32C70 18 82 28 70 38 82 48 68 58 53 42Z" fill="#ffe0ee" opacity=".5"/>
      <circle cx="45" cy="39" r="10" fill="#ffe6f1" stroke="#ffb8d6" stroke-width="1.5"/>
      <path d="M45 47l-6 18M45 47l7 17" stroke="#ff8fbd" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`;
  }

  window.XOW.Art = { renderAvatar, renderMascot, bowSvg, SKINS, HAIRS };
})();
