/* ============================================================
   XO WONDERLAND · Screens
   Every screen renders from real state; no decorative buttons.
   ============================================================ */
(function () {
  "use strict";
  const D = window.XOW.Data;
  const S = window.XOW.Store;
  const U = window.XOW.UI;
  const Art = window.XOW.Art;
  const esc = U.escapeHTML;

  const screens = {
    ui: { customTab: "boards", avatarTab: "look", shopTab: "themes", shopCat: "hair" }
  };

  /* ---------- small helpers ---------- */
  const starInline = (n) => `<span class="stars-inline"><span class="s" aria-hidden="true">★</span>${n}</span>`;

  function progressBar(pct, cls, label) {
    return `<div class="progress ${cls || ""}" role="progressbar" aria-label="${esc(label || "Progress")}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="--value:${pct}%"></span></div>`;
  }

  function pageHead(eyebrow, title, sub, actions) {
    return `<div class="page-head">
      <div class="page-head-copy">
        <span class="eyebrow">${eyebrow}</span>
        <h1>${title}</h1>
        ${sub ? `<p class="page-sub">${sub}</p>` : ""}
      </div>
      ${actions ? `<div class="page-head-actions">${actions}</div>` : ""}
    </div>`;
  }

  function playerIcon(p) {
    if (!p) return "";
    if (p.kind === "ai") return Art.renderMascot("happy", S.state.profile.mascot);
    return Art.renderAvatar(p.avatar || S.state.profile.avatar);
  }

  function pairPreview(pair) {
    return `<span aria-hidden="true" style="display:inline-flex;gap:6px;align-items:center"><span>${pair.a}</span><span style="font-size:.7em;opacity:.6">vs</span><span>${pair.b}</span></span>`;
  }

  function themeCard(theme, opts) {
    const o = opts || {};
    const owned = S.ownsTheme(theme.id);
    const active = S.state.look.theme === theme.id;
    const pair = D.pair(theme.pair);
    const marks = ["x", "", "o", "", "x", "", "o", "", "x"];
    const action = owned ? "theme:choose" : "theme:buy";
    return `<button type="button" class="theme-card ${o.compact ? "compact" : ""}" data-board="${theme.id}"
      data-action="${action}" data-theme="${theme.id}" aria-pressed="${active}">
      <span class="theme-preview" aria-hidden="true">
        <span class="preview-dot pd1">${theme.decor[0] || "✦"}</span>
        <span class="preview-dot pd2">${theme.decor[1] || "♥"}</span>
        <span class="preview-dot pd3">${theme.decor[2] || "✧"}</span>
        <span class="preview-dot pd4">${theme.decor[3] || "🎀"}</span>
        ${active ? `<span class="theme-active-flag">✓ applied</span>` : ""}
        ${owned ? "" : `<span class="theme-lock">🔒 ★${theme.price}</span>`}
        <span class="mini-board" aria-hidden="true">
          ${marks.map((m, i) => `<i class="${m === "x" ? "mx" : m === "o" ? "mo" : ""}">${m === "x" ? pair.a : m === "o" ? pair.b : ""}</i>`).join("")}
        </span>
      </span>
      <span class="theme-meta">
        <span class="theme-name">${esc(theme.name)}</span>
        <span class="theme-decor" aria-hidden="true">${theme.decor.slice(0, 2).join("")}</span>
      </span>
      ${o.compact ? "" : `<span class="theme-desc">${esc(theme.desc)}</span>`}
      <span class="sr-only">${owned ? (active ? "Currently applied." : "Tap to apply this board.") : `Locked. Unlock for ${theme.price} stars.`}</span>
    </button>`;
  }

  function moodPill(mood) {
    const active = S.state.look.mood === mood.id;
    return `<button type="button" class="mood-pill" data-action="mood:set" data-mood-id="${mood.id}" aria-pressed="${active}">
      <span class="mood-swatch" style="background:${mood.gradient}" aria-hidden="true">${mood.emoji}</span>
      <span><span class="mood-name">${esc(mood.label)}</span><span class="mood-desc" style="display:block">${esc(mood.short)}</span></span>
      <span class="mood-check" aria-hidden="true">✓</span>
    </button>`;
  }

  function dailyRow(id) {
    const q = D.daily(id);
    if (!q) return "";
    const p = S.dailyProgress(id);
    const action = p.claimed
      ? `<span class="daily-done">✓ claimed</span>`
      : p.complete
        ? `<button type="button" class="btn btn-primary btn-xs" data-action="daily:claim" data-id="${id}">Claim +${q.reward}</button>`
        : `<button type="button" class="btn btn-soft btn-xs" data-action="nav:play">Play</button>`;
    return `<div class="daily-item">
      <span class="daily-ico" aria-hidden="true">${q.icon}</span>
      <span class="daily-copy">
        <span class="daily-title">${esc(q.title)}</span>
        <span class="daily-desc">${esc(q.desc)}</span>
        <span class="daily-progress-row">${progressBar(p.pct, "", `${q.title} progress`)}<span class="daily-count">${p.value}/${p.target}</span></span>
      </span>
      <span class="daily-action">${action}</span>
    </div>`;
  }

  function matchRow(m) {
    const mode = D.mode(m.mode);
    const emoji = m.result === "win" ? "🏆" : m.result === "draw" ? "🫶" : "🌷";
    return `<div class="match-row">
      <span class="match-glyph ${esc(m.result)}" aria-hidden="true">${emoji}</span>
      <span class="match-copy"><strong>${esc(mode.title)}${m.opponent ? ` · ${esc(m.opponent)}` : ""}</strong><span>${esc(m.result)}${m.score ? ` · ${esc(m.score)}` : ""} · ${timeAgo(m.at)}</span></span>
      <span class="match-stars">+${m.stars} ★</span>
    </div>`;
  }

  function timeAgo(ts) {
    const diff = Date.now() - ts;
    const min = Math.floor(diff / 60000);
    if (min < 1) return "just now";
    if (min < 60) return `${min}m ago`;
    const hrs = Math.floor(min / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }

  function moodCard(mood) {
    const active = S.state.look.mood === mood.id;
    return `<button type="button" class="mood-card" data-action="mood:set" data-mood-id="${mood.id}" aria-pressed="${active}"
      style="--mood-gradient:${mood.gradient};--mc-ink:${mood.ink};--mc-ink-soft:${mood.inkSoft}">
      <span class="mc-emoji" aria-hidden="true">${mood.emoji}</span>
      ${active ? `<span class="mc-check">✓ current</span>` : ""}
      <span class="mc-preview" aria-hidden="true">${mood.swatches.map((c) => `<span style="background:${c}"></span>`).join("")}</span>
      <span class="mc-name">${esc(mood.label)}</span>
      <span class="mc-desc">${esc(mood.desc)}</span>
    </button>`;
  }

  function avatarOption(cat, item) {
    const active = S.state.profile.avatar[cat] === item.id;
    const owned = S.ownsAvatar(cat, item.id);
    const icons = {
      hair: { waves: "🌊", buns: "🍡", twintails: "🎀", bob: "☁️", curls: "🌀", ponytail: "✨" },
      outfit: { dress: "👗", hoodie: "🫧", tee: "👚", overalls: "👖", sailor: "⚓", fairy: "🧚" },
      accessory: { none: "🚫", bow: "🎀", crown: "👑", glasses: "👓", flower: "🌼", starclip: "⭐" },
      decor: { none: "○", sparkles: "✨", halo: "🌟", petals: "🌸", butterflies: "🦋", gems: "💎" },
      skin: {},
      hairColor: {},
      bg: {}
    };
    let swatchStyle = "";
    if (item.swatch) swatchStyle = `style="--swatch:${item.swatch}"`;
    else if (cat === "skin") {
      const sk = Art.SKINS[item.id] || Art.SKINS.porcelain;
      swatchStyle = `style="--swatch:linear-gradient(145deg,${sk.base},${sk.shade})"`;
    }
    const glyph = (icons[cat] && icons[cat][item.id]) || (cat === "hairColor" || cat === "bg" || cat === "skin" ? "" : "✦");
    return `<button type="button" class="option-chip ${!owned ? "locked" : ""}" data-action="avatar:pick" data-cat="${cat}" data-id="${item.id}"
      aria-pressed="${active}" title="${owned ? esc(item.name) : `Unlock for ${item.price} stars`}">
      ${swatchStyle ? `<span class="oc-swatch" ${swatchStyle} aria-hidden="true">${glyph}</span>` : `<span class="oc-swatch" aria-hidden="true">${glyph}</span>`}
      <span>${esc(item.name)}</span>
      ${owned ? "" : `<span class="oc-lock">🔒 ${item.price}</span>`}
      ${active ? `<span aria-hidden="true" style="color:var(--accent);font-size:.7rem">✓</span>` : ""}
    </button>`;
  }

  /* ============================================================
     HOME
     ============================================================ */
  screens.home = function home() {
    const st = S.state;
    const name = esc(st.profile.name);
    const dailyReady = S.dailyReadyCount();
    const rank = S.rank();
    const owned = D.THEMES.filter((t) => S.ownsTheme(t.id));
    const locked = D.THEMES.filter((t) => !S.ownsTheme(t.id)).sort((a, b) => a.price - b.price);
    const featured = [...owned, ...locked].slice(0, 4);
    if (!featured.find((t) => t.id === st.look.theme)) featured.unshift(D.theme(st.look.theme));

    const lockedAch = D.ACHIEVEMENTS.filter((a) => !st.achievements[a.id]).slice(0, 3);
    const recent = st.history.slice(0, 3);

    return `<div class="screen-section">
      <section class="hero" aria-labelledby="hero-title">
        <div class="hero-copy">
          <div class="hello-ribbon"><span class="hr-bow" aria-hidden="true">🎀</span> Welcome back, <strong>${name}</strong> ${rank.emoji}</div>
          <div class="brandmark">
            <div class="brandmark-top" aria-hidden="true">
              <span class="brandmark-x">X</span>
              <span class="brandmark-bow">${Art.bowSvg()}</span>
              <span class="brandmark-o">O</span>
            </div>
            <h1 id="hero-title">WONDERLAND</h1>
            <span class="brandmark-tag"><span class="spark">✦</span> where every move sparkles <span class="spark">✦</span></span>
          </div>
          <p class="hero-sub">The dreamiest tic-tac-toe universe. Play with a bestie, out-sparkle Bunni the bunny-bot, and collect ribbons, boards and little treasures along the way.</p>
          <div class="hero-actions">
            <button type="button" class="btn btn-primary btn-play" data-action="play-now">
              <span class="play-spark" aria-hidden="true"><span>✦</span><span>✦</span><span>✦</span></span>
              Play now <span class="btn-play-arrow" aria-hidden="true">→</span>
            </button>
            <button type="button" class="btn btn-soft btn-lg" data-action="nav:challenges">
              ${dailyReady ? `<span class="badge-dot" aria-hidden="true"></span>` : ""} Daily quests
            </button>
          </div>
          <div class="hero-stats" aria-label="Your quick stats">
            <span class="hero-stat"><b>${st.stats.games}</b><span>matches</span></span>
            <span class="hero-stat-div" aria-hidden="true"></span>
            <span class="hero-stat"><b>${st.stats.wins}</b><span>wins</span></span>
            <span class="hero-stat-div" aria-hidden="true"></span>
            <span class="hero-stat"><b>${S.achievementCount()}</b><span>badges</span></span>
          </div>
        </div>

        <div class="hero-mascot-wrap">
          <div class="mascot-bubble" data-mascot-bubble aria-live="polite">${esc(U.mascotLine())}</div>
          <div class="mascot-stage">
            <div class="mascot-halo" aria-hidden="true"></div>
            <div class="mascot-ring" aria-hidden="true"></div>
            <div class="mascot-art" data-mascot-art>${U.mascotSVG("happy")}</div>
            <div class="float-chip fc-1"><span class="fc-icon" aria-hidden="true">⭐</span> ${st.stars} stars</div>
            <div class="float-chip fc-2"><span class="fc-icon" aria-hidden="true">🎀</span> ${rank.name}</div>
            <div class="float-chip fc-3"><span class="fc-icon" aria-hidden="true">🦋</span> bestie Bunni</div>
            <div class="hero-hearts" aria-hidden="true"><span>♥</span><span>✦</span><span>♥</span><span>✦</span></div>
          </div>
        </div>
      </section>

      <div class="home-grid section">
        <section class="card card-pad daily-card" aria-labelledby="daily-heading">
          <div class="card-head">
            <h2 class="card-title" id="daily-heading"><span class="emoji" aria-hidden="true">📅</span> Today's little quests</h2>
            <button type="button" class="link-btn" data-action="nav:challenges">all quests →</button>
          </div>
          <div class="daily-list">
            ${st.daily.ids.map(dailyRow).join("") || `<div class="empty-note">Fresh quests are brewing ✨</div>`}
          </div>
          <p class="daily-note"><span aria-hidden="true">🌙</span> New quests at midnight — no streaks to stress about.</p>
        </section>

        <section class="card card-pad" aria-labelledby="mood-heading">
          <div class="card-head">
            <h2 class="card-title" id="mood-heading"><span class="emoji" aria-hidden="true">🦋</span> Your vibe today</h2>
            <button type="button" class="link-btn" data-action="nav:customize">more →</button>
          </div>
          <div class="mood-list">${D.MOODS.map(moodPill).join("")}</div>
        </section>
      </div>

      <section class="section" aria-labelledby="boards-heading">
        <div class="section-head">
          <div>
            <span class="eyebrow">board closet</span>
            <h2 class="section-title" id="boards-heading">A board for every mood</h2>
          </div>
          <button type="button" class="link-btn" data-action="custom:tab" data-tab="boards">open style studio →</button>
        </div>
        <div class="theme-strip">${featured.map((t) => themeCard(t, { compact: false })).join("")}</div>
      </section>

      <div class="home-grid two section">
        <section class="card card-pad" aria-labelledby="ach-heading">
          <div class="card-head">
            <h2 class="card-title" id="ach-heading"><span class="emoji" aria-hidden="true">🏅</span> Badge preview</h2>
            <span class="chip pink">${S.achievementCount()}/${D.ACHIEVEMENTS.length}</span>
          </div>
          <div class="preview-list">
            ${lockedAch.length
              ? lockedAch.map((a) => `<div class="preview-row locked">
                  <span class="preview-medal" aria-hidden="true">${a.icon}</span>
                  <span class="preview-copy"><strong>${esc(a.name)}</strong><span>${esc(a.desc)}</span></span>
                  <span class="preview-reward">+${a.reward} ★</span>
                </div>`).join("")
              : `<div class="empty-note">Every badge unlocked. Actual royalty. 👑</div>`}
          </div>
          <button type="button" class="btn btn-soft btn-sm btn-block" style="margin-top:12px" data-action="nav:profile">see all badges</button>
        </section>

        <section class="card card-pad" aria-labelledby="recent-heading">
          <div class="card-head">
            <h2 class="card-title" id="recent-heading"><span class="emoji" aria-hidden="true">💌</span> Recent sparkles</h2>
            <button type="button" class="link-btn" data-action="nav:profile">history →</button>
          </div>
          ${recent.length
            ? `<div class="preview-list">${recent.map((m) => matchRow(m)).join("")}</div>`
            : `<div class="empty-note">No matches yet. Your first sparkle is waiting! ✨</div>`}
        </section>
      </div>
    </div>`;
  };

  /* ============================================================
     PLAY
     ============================================================ */
  screens.play = function play() {
    const st = S.state;
    const theme = D.theme(st.look.theme);
    const pair = D.pair(st.look.pair);
    const mood = D.mood(st.look.mood);
    const dailyReady = S.dailyReadyCount();
    const activeChallenge = st.challenge && D.quest(st.challenge.id);
    return `<div class="screen-section">
      ${pageHead("pick your game", `Ready, set, <span class="grad-text">sparkle</span>!`, "Every mode is fully playable. Pick a vibe, grab a bestie, and make a little magic.", `<span class="chip gold">★ ${st.stars} stars</span>`)}
      ${dailyReady ? `<div class="quest-banner" style="margin-bottom:18px"><span class="qb-icon" aria-hidden="true">🎁</span><span><b>${dailyReady} daily ${dailyReady === 1 ? "quest is" : "quests are"} ready to claim!</b> A little gift is waiting.</span><button type="button" class="btn btn-pink-soft btn-xs" style="margin-left:auto" data-action="nav:challenges">Claim</button></div>` : ""}

      <div class="mode-grid">
        ${D.MODES.map((m) => {
          const isQuest = m.id === "quest";
          const action = isQuest ? "nav:challenges" : "mode:open";
          return `<button type="button" class="mode-card" data-mode="${m.id}" data-action="${action}" ${isQuest ? "" : `data-mode-id="${m.id}"`}>
            <span class="mode-icon" aria-hidden="true">${m.emoji}</span>
            <span class="mode-body">
              <h3>${esc(m.title)}</h3>
              <p>${esc(m.desc)}</p>
              <span class="mode-tags">${m.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</span>
              ${isQuest && activeChallenge ? `<span class="mode-progress-note"><span class="dot" aria-hidden="true"></span> in progress: ${esc(activeChallenge.name)}</span>` : ""}
            </span>
            <span class="mode-arrow" aria-hidden="true">→</span>
          </button>`;
        }).join("")}
      </div>

      <section class="section card card-pad" aria-labelledby="setup-summary-title">
        <div class="card-head">
          <h2 class="card-title" id="setup-summary-title"><span class="emoji" aria-hidden="true">🎀</span> Your current set</h2>
          <button type="button" class="link-btn" data-action="nav:customize">change it →</button>
        </div>
        <div class="setup-summary">
          <span class="ss-item"><span class="ss-swatch" data-board="${theme.id}" aria-hidden="true">${theme.decor[0]}</span> ${esc(theme.name)}</span>
          <span class="ss-item">${pairPreview(pair)} ${esc(pair.name)}</span>
          <span class="ss-item"><span class="ss-glyph" aria-hidden="true">${mood.emoji}</span> ${esc(mood.label)}</span>
          <span class="ss-item"><span style="width:10px;height:10px;border-radius:50%;background:var(--accent)"></span> Bunni is ready</span>
        </div>
        <p class="tiny muted" style="margin-top:10px">Tip: settings, themes and symbols can all be changed before or during a match.</p>
      </section>
    </div>`;
  };

  /* ============================================================
     GAME
     ============================================================ */
  screens.game = function game() {
    const s = window.XOW.Session && window.XOW.Session.active;
    if (!s) return `<div class="screen-section"><div class="empty-note">Your game is loading... 🎀</div></div>`;
    const theme = D.theme(s.theme);
    const pair = D.pair(s.pair);
    const st = S.state;
    const cells = [];
    for (let i = 0; i < s.n * s.n; i++) {
      const row = Math.floor(i / s.n) + 1;
      const col = (i % s.n) + 1;
      cells.push(`<button type="button" class="cell" role="gridcell" data-cell="${i}" tabindex="${i === 0 ? 0 : -1}" aria-label="Row ${row}, column ${col}, empty"></button>`);
    }
    const soundOn = st.settings.sfx;
    const quest = s.quest;
    const questProg = quest ? S.challengeProgress(quest.id) : null;

    return `<div class="screen-section game-screen">
      <div class="game-top">
        <button type="button" class="icon-btn sm" data-action="game:quit" aria-label="Leave game">←</button>
        <div class="game-top-copy">
          <h1>${esc(s.title)}</h1>
          <p class="game-sub">${esc(s.subtitle)}</p>
        </div>
        <span class="chip game-round-chip" data-round-chip>Round ${s.round}</span>
      </div>

      <div class="game-layout">
        <div class="game-stage">
          <div class="scoreboard" aria-label="Scoreboard">
            <div class="player-chip" data-player-chip="x">
              <span class="player-chip-icon">${playerIcon(s.players.x)}</span>
              <span class="player-chip-copy">
                <span class="player-chip-name">${esc(s.players.x.name)}</span>
                <span class="player-chip-score"><span class="player-chip-mark" aria-hidden="true">${pair.a}</span> <span data-score="x">${s.scores.x}</span> wins</span>
              </span>
            </div>
            <div class="score-middle">
              <span class="score-vs">round</span>
              <span class="score-nums"><span data-score-x>${s.scores.x}</span><span class="dash">–</span><span data-score-o>${s.scores.o}</span></span>
            </div>
            <div class="player-chip right" data-player-chip="o">
              <span class="player-chip-icon">${playerIcon(s.players.o)}</span>
              <span class="player-chip-copy">
                <span class="player-chip-name">${esc(s.players.o.name)}</span>
                <span class="player-chip-score"><span class="player-chip-mark" aria-hidden="true">${pair.b}</span> <span data-score="o">${s.scores.o}</span> wins</span>
              </span>
            </div>
          </div>

          <div class="turn-bar" data-turn-bar>
            <span class="turn-dot" aria-hidden="true"></span>
            <span data-turn-text><b>${esc(s.players[s.turn].name)}</b> starts. Make a lovely move.</span>
            ${s.mode === "speed" ? `<span class="timer" data-timer hidden><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="timer-track" cx="20" cy="20" r="15"/><circle class="timer-fill" cx="20" cy="20" r="15" stroke-dasharray="94.25" stroke-dashoffset="0"/></svg><span data-timer-count>${s.seconds}</span></span>` : ""}
          </div>

          <div class="board-shell ${s.n === 5 ? "n5" : ""}" data-board="${theme.id}" data-board-shell>
            <div class="board-decor" aria-hidden="true">${theme.decor.map((d) => `<span>${d}</span>`).join("")}</div>
            <div class="board" style="--n:${s.n}" role="grid" aria-label="${esc(s.title)} board, ${s.n} by ${s.n}" data-board-grid>
              ${cells.join("")}
            </div>
            <svg class="win-line" aria-hidden="true" data-win-line></svg>
          </div>

          <div class="game-controls">
            <button type="button" class="ctrl-btn" data-action="game:undo" data-ctrl="undo">↺ <span>Undo</span></button>
            <button type="button" class="ctrl-btn" data-action="game:hint" data-ctrl="hint">✨ <span>Hint</span></button>
            <button type="button" class="ctrl-btn" data-action="game:restart" data-ctrl="restart">🔄 <span>Restart</span></button>
            <button type="button" class="ctrl-btn" data-action="game:sound" aria-pressed="${soundOn}">${soundOn ? "🔊" : "🔇"} <span>Sound</span></button>
            <button type="button" class="ctrl-btn ctrl-quit" data-action="game:quit">Leave</button>
          </div>

          <div class="result-overlay hidden" data-result-overlay aria-live="polite"></div>
        </div>

        <aside class="game-side" aria-label="Game companion">
          <div class="card mascot-panel">
            <div class="mascot-panel-top">
              <div class="mascot-mini"><div class="mascot-art" data-mascot-art>${U.mascotSVG("happy")}</div></div>
              <div>
                <div class="mascot-name">Bunni <span class="chip pink" style="font-size:.55rem;padding:2px 7px">bestie</span></div>
                <div class="mascot-role">your pocket cheerleader</div>
              </div>
              <button type="button" class="icon-btn sm" data-action="mascot:talk" aria-label="Ask Bunni for a tip" style="margin-left:auto">💬</button>
            </div>
            <div class="mascot-say" data-mascot-bubble aria-live="polite">${esc(U.mascotLine())}</div>
          </div>

          <div class="card side-box">
            ${quest ? `<h3><span aria-hidden="true">${quest.icon}</span> Quest objective</h3>
              <div class="quest-objective">
                <span class="qo-label">${esc(quest.name)}</span>
                <p>${esc(quest.desc)}</p>
                <span class="qo-progress" data-quest-progress data-quest-target="${questProg.target}">${progressBar(questProg.pct, "", `${quest.name} progress`)}<span data-quest-progress-count>${questProg.value}/${questProg.target}</span></span>
              </div>` : `<h3><span aria-hidden="true">🎀</span> Bunni's tips</h3>
              <ul class="tips-list">
                <li>Claim the center early — it belongs to the main character.</li>
                <li>Undo is there when you need a little rewind.</li>
                <li>Need a nudge? Tap Hint and I'll glow the spot.</li>
                <li>Every match earns stars, win or lose.</li>
              </ul>`}
            <hr class="soft-divider" />
            <div class="mini-score"><span>Board</span><b>${esc(theme.name)}</b></div>
            <div class="mini-score"><span>Symbols</span><b>${pair.a} / ${pair.b}</b></div>
            <div class="mini-score"><span>This round</span><b data-round-label>1</b></div>
          </div>
        </aside>
      </div>
    </div>`;
  };

  /* ============================================================
     CHALLENGES
     ============================================================ */
  screens.challenges = function challenges() {
    const st = S.state;
    const doneCount = D.QUESTS.filter((q) => st.challenges[q.id] && st.challenges[q.id].done).length;
    return `<div class="screen-section">
      <section class="quest-hero" aria-labelledby="quest-title">
        <div>
          <span class="eyebrow">a little adventure</span>
          <h1 id="quest-title">Challenge <span class="grad-text">mode</span></h1>
          <p>Six special quests, one brave bestie. Collect ribbons, big star rewards and serious bragging rights. Quests are always optional and never expire.</p>
          <div class="q-hero-actions">
            <button type="button" class="btn btn-primary" data-action="nav:play">Free play 🎮</button>
            <button type="button" class="btn btn-soft" data-action="mascot:talk">Ask Bunni 💬</button>
            <span class="chip gold">${doneCount}/${D.QUESTS.length} quests done</span>
          </div>
        </div>
        <div style="display:grid;place-items:center">
          <div class="mascot-stage" style="width:min(190px,42vw);aspect-ratio:1">
            <div class="mascot-halo" aria-hidden="true"></div>
            <div class="mascot-art" data-mascot-art>${U.mascotSVG("cheer")}</div>
          </div>
        </div>
      </section>

      <section class="section daily-board">
        <div class="card card-pad daily-card">
          <div class="card-head">
            <h2 class="card-title"><span class="emoji" aria-hidden="true">🗓️</span> Today's quests</h2>
            <span class="chip pink">${st.daily.claimed.length}/3 claimed</span>
          </div>
          <div class="daily-list">${st.daily.ids.map(dailyRow).join("")}</div>
          <p class="daily-note"><span aria-hidden="true">🌙</span> Resets gently at midnight. No penalties, no pressure.</p>
        </div>
        <div class="card card-pad">
          <div class="card-head"><h2 class="card-title"><span class="emoji" aria-hidden="true">🌟</span> How challenges work</h2></div>
          <ul class="tips-list" style="gap:10px">
            <li>Complete a quest to earn its star reward once. Replays are just for fun.</li>
            <li>Streak quests keep your run going — losing one match starts the ribbon over.</li>
            <li>Daily quests are different every day and reset at local midnight.</li>
            <li>Nothing expires. You can leave and come back whenever.</li>
          </ul>
          <hr class="soft-divider" />
          <div class="mini-score"><span>Quests completed</span><b>${st.stats.quests}</b></div>
          <div class="mini-score"><span>Daily rewards claimed</span><b>${st.stats.dailyClaims}</b></div>
          <div class="mini-score"><span>Stars earned from quests</span><b>${doneCount ? "★ " + D.QUESTS.filter((q) => st.challenges[q.id] && st.challenges[q.id].done).reduce((n, q) => n + q.reward, 0) : "0"}</b></div>
          <button type="button" class="btn btn-soft btn-block btn-sm" style="margin-top:12px" data-action="nav:rewards">spend your stars →</button>
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <div><span class="eyebrow">the quest board</span><h2 class="section-title">Pick a ribbon to chase</h2></div>
          ${st.challenge && !st.challenges[st.challenge.id] ? `<span class="chip pink">run in progress</span>` : ""}
        </div>
        <div class="quest-grid">
          ${D.QUESTS.map((q) => {
            const p = S.challengeProgress(q.id);
            const active = p.active && !p.done;
            return `<article class="quest-card ${p.done ? "done" : ""}">
              <div class="quest-top">
                <span class="quest-emoji" aria-hidden="true">${q.icon}</span>
                <div class="quest-copy">
                  <h3>${esc(q.name)} ${p.done ? `<span class="chip mint" style="font-size:.55rem">complete</span>` : ""}</h3>
                  <p>${esc(q.desc)}</p>
                </div>
                <span class="quest-reward">★ ${q.reward}</span>
              </div>
              <div class="quest-progress-row">${progressBar(p.pct, "", `${q.name} progress`)}<span>${p.value}/${p.target}</span></div>
              <div class="quest-foot">
                <span class="quest-status">${esc(q.tag)}</span>
                ${active ? `<span class="quest-resume-note">resume run</span>` : ""}
                <button type="button" class="btn ${p.done ? "btn-soft" : "btn-primary"} btn-sm" data-action="quest:start" data-quest="${q.id}">
                  ${p.done ? "Replay" : active ? "Resume" : "Start quest"}
                </button>
              </div>
            </article>`;
          }).join("")}
        </div>
      </section>
    </div>`;
  };

  /* ============================================================
     CUSTOMIZE
     ============================================================ */
  screens.customize = function customize() {
    const st = S.state;
    const tab = screens.ui.customTab;
    let body = "";
    if (tab === "boards") {
      body = `<div class="theme-grid">${D.THEMES.map((t) => themeCard(t)).join("")}</div>
        <div class="vibes-note"><span aria-hidden="true">💡</span><span>Tap an owned board to apply it. Locked boards show their star price — unlock them here or in the rewards shop.</span></div>`;
    } else if (tab === "symbols") {
      body = `<div class="symbol-grid">${D.SYMBOL_PAIRS.map((p) => {
        const owned = S.ownsPair(p.id);
        const active = st.look.pair === p.id;
        return `<article class="symbol-card" aria-pressed="${active}">
          <div class="symbol-duo" aria-hidden="true"><span>${p.a}</span><span class="sd-vs">vs</span><span>${p.b}</span></div>
          <div class="sym-meta"><span class="sym-name">${esc(p.name)}</span><span class="sym-sub">${esc(p.desc)}</span></div>
          <div class="sym-foot">
            ${owned ? `<span class="owned-flag">${active ? "✓ in use" : "✓ owned"}</span>` : `<span class="chip gold">★ ${p.price}</span>`}
            <button type="button" class="btn btn-sm ${active ? "btn-soft" : owned ? "btn-primary" : "btn-pink-soft"}" data-action="${owned ? "pair:choose" : "pair:buy"}" data-pair="${p.id}" ${active ? "disabled" : ""}>
              ${active ? "Applied" : owned ? "Apply" : "Unlock"}
            </button>
          </div>
        </article>`;
      }).join("")}</div>`;
    } else if (tab === "avatar") {
      const at = screens.ui.avatarTab;
      const subTabs = [
        { id: "look", label: "Hair & face", icon: "💇‍♀️" },
        { id: "outfit", label: "Outfit & extras", icon: "👗" },
        { id: "scene", label: "Scene & sparkle", icon: "🌈" }
      ];
      const groups = at === "look"
        ? ["skin", "hair", "hairColor"]
        : at === "outfit"
          ? ["outfit", "accessory"]
          : ["bg", "decor"];
      body = `<div class="avatar-studio">
        <div class="card avatar-preview-card">
          <div class="avatar-large" aria-label="Your avatar preview">${Art.renderAvatar(st.profile.avatar, { label: `${st.profile.name}'s avatar` })}</div>
          <form data-form="name" class="name-input-wrap">
            <label class="sr-only" for="display-name">Your display name</label>
            <input class="input" id="display-name" name="name" maxlength="16" autocomplete="off" value="${esc(st.profile.name)}" placeholder="Your name" />
            <button class="btn btn-primary btn-sm" type="submit">Save</button>
          </form>
          <p class="tiny muted" style="margin:0">Your name is only saved on this device. Nothing is shared online.</p>
          <div class="glass-strip" style="justify-content:center">
            <span class="tiny strong">★ ${st.stars} stars</span>
            <span class="tiny muted">·</span>
            <span class="tiny muted">${S.ownedStyleCount()} extra style pieces owned</span>
          </div>
        </div>
        <div class="avatar-options">
          <div class="avatar-subtabs">
            ${subTabs.map((t) => `<button type="button" class="pref-pill" data-action="custom:avatartab" data-tab="${t.id}" aria-pressed="${at === t.id}"><span aria-hidden="true">${t.icon}</span> ${t.label}</button>`).join("")}
          </div>
          ${groups.map((cat) => {
            const meta = D.AVATAR_CATEGORIES.find((c) => c.key === cat);
            return `<section class="option-group">
              <div class="option-group-head">
                <span aria-hidden="true">${meta.icon}</span>
                <h3>${esc(meta.label)}</h3>
                <span class="og-note">${esc(meta.note)}</span>
              </div>
              <div class="option-chips">${D.AVATAR_ITEMS[cat].map((item) => avatarOption(cat, item)).join("")}</div>
            </section>`;
          }).join("")}
          <div class="vibes-note"><span aria-hidden="true">🎀</span><span>Locked pieces can be unlocked with stars you earn by playing. No purchases, no ads — just play.</span></div>
        </div>
      </div>`;
    } else {
      body = `<div class="mood-grid">${D.MOODS.map(moodCard).join("")}</div>
        <div class="vibes-note"><span aria-hidden="true">🦋</span><span>Moods repaint the whole wonderland — backgrounds, buttons, glows and little details. Your board theme stays exactly where you left it.</span></div>`;
    }

    return `<div class="screen-section">
      ${pageHead("style studio", `Make it <span class="grad-text">yours</span>`, "Boards, symbols, moods and a whole dress-up closet. Everything you unlock stays yours.", `<span class="chip gold">★ ${st.stars} stars</span>`)}
      <div class="tabbar" role="tablist" aria-label="Customization sections">
        ${[
          { id: "boards", label: "Boards", icon: "🖼️" },
          { id: "symbols", label: "Symbols", icon: "♥" },
          { id: "avatar", label: "Avatar", icon: "👩‍🎨" },
          { id: "vibes", label: "Moods", icon: "🦋" }
        ].map((t) => `<button type="button" class="tab-btn" role="tab" data-action="custom:tab" data-tab="${t.id}" aria-selected="${tab === t.id}"><span aria-hidden="true">${t.icon}</span> ${t.label}</button>`).join("")}
      </div>
      ${body}
    </div>`;
  };

  /* ============================================================
     REWARDS / SHOP
     ============================================================ */
  function shopItemCard(opts) {
    const o = opts;
    const attrs = o.attrs ? ` ${o.attrs}` : "";
    return `<article class="shop-card ${o.owned ? "owned" : ""}">
      ${o.owned ? `<span class="shop-owned-ribbon">✓ owned</span>` : ""}
      <div class="shop-visual" style="${o.visualBg ? `--sv-bg:${o.visualBg}` : ""}">${o.visual}</div>
      <div class="shop-copy">
        <span class="shop-name">${esc(o.name)}</span>
        <span class="shop-desc">${esc(o.desc || "")}</span>
      </div>
      <div class="shop-foot">
        ${o.owned ? `<span class="owned-flag">${o.equipped ? "✓ in use" : "owned"}</span>` : `<span class="shop-price">★ ${o.price}</span>`}
        ${o.owned
          ? `<button type="button" class="btn btn-soft btn-xs" data-action="${o.equipAction}"${attrs} ${o.equipped ? "disabled" : ""}>${o.equipped ? "Applied" : "Apply"}</button>`
          : `<button type="button" class="btn btn-primary btn-xs" data-action="${o.buyAction}"${attrs}>${o.price > S.state.stars ? "Need stars" : "Unlock"}</button>`}
      </div>
    </article>`;
  }

  screens.rewards = function rewards() {
    const st = S.state;
    const tab = screens.ui.shopTab;
    const cats = [
      { id: "themes", label: "Boards", icon: "🖼️" },
      { id: "symbols", label: "Symbols", icon: "♥" },
      { id: "avatars", label: "Dress-up", icon: "👗" },
      { id: "finishing", label: "Finishing touches", icon: "✨" }
    ];
    let body = "";

    if (tab === "themes") {
      body = `<div class="shop-grid">${D.THEMES.map((t) => {
        const owned = S.ownsTheme(t.id);
        const active = st.look.theme === t.id;
        return shopItemCard({
          name: t.name, desc: t.desc, price: t.price, owned, equipped: active,
          visual: `<span class="shop-mini-board" data-board="${t.id}" aria-hidden="true">${Array.from({ length: 9 }).map((_, i) => `<i class="${i % 2 ? "" : "mx"}" data-board="${t.id}">${i === 4 ? "♥" : ""}</i>`).join("")}</span>`,
          equipAction: "theme:choose", buyAction: "theme:buy",
          attrs: `data-theme="${t.id}"`
        });
      }).join("")}</div>`;
    } else if (tab === "symbols") {
      body = `<div class="shop-grid">${D.SYMBOL_PAIRS.map((p) => {
        const owned = S.ownsPair(p.id);
        const active = st.look.pair === p.id;
        return shopItemCard({
          name: p.name, desc: p.desc, price: p.price, owned, equipped: active,
          visual: `<span class="shop-symbols" aria-hidden="true"><span class="x">${p.a}</span><span style="font-size:.7rem;color:var(--ink-mute)">vs</span><span class="o">${p.b}</span></span>`,
          equipAction: "pair:choose", buyAction: "pair:buy",
          attrs: `data-pair="${p.id}"`,
          visualBg: `radial-gradient(circle at 30% 30%, ${p.id === "hearts-stars" ? "#ffe3ef" : "#efe6ff"}, transparent 70%), var(--card-2)`
        });
      }).join("")}</div>`;
    } else if (tab === "avatars") {
      const cat = screens.ui.shopCat;
      const catMeta = D.AVATAR_CATEGORIES.find((c) => c.key === cat) || D.AVATAR_CATEGORIES[1];
      const items = D.AVATAR_ITEMS[cat].filter((i) => i.price > 0);
      body = `<div class="preview-pick" style="margin-bottom:14px">
        ${D.AVATAR_CATEGORIES.filter((c) => c.key !== "skin").map((c) => `<button type="button" class="pick" data-action="shop:cat" data-cat="${c.key}" aria-pressed="${cat === c.key}" style="${cat === c.key ? "border-color:var(--accent);color:var(--accent);background:var(--accent-softer)" : ""}">${c.icon} ${c.label}</button>`).join("")}
      </div>
      <p class="shop-tabs-note">${esc(catMeta.label)} pieces · try them on instantly when you unlock them.</p>
      ${items.length ? `<div class="shop-grid">${items.map((item) => {
        const owned = S.ownsAvatar(cat, item.id);
        const active = st.profile.avatar[cat] === item.id;
        const previewAvatar = Object.assign({}, st.profile.avatar, { [cat]: item.id });
        const visual = (cat === "hairColor" || cat === "bg")
          ? `<span class="oc-swatch" style="${item.swatch ? `background:${item.swatch}` : ""};width:58px;height:58px;border-radius:18px" aria-hidden="true"></span>`
          : `<span class="shop-avatar" aria-hidden="true">${Art.renderAvatar(previewAvatar)}</span>`;
        return shopItemCard({
          name: item.name, desc: catMeta.label, price: item.price || 0, owned, equipped: active,
          visual,
          equipAction: "avatar:equip", buyAction: "avatar:buy",
          attrs: `data-id="${item.id}" data-cat="${cat}"`
        });
      }).join("")}</div>` : `<div class="empty-note">Everything in this category is free and already yours. 🎀</div>`}`;
    } else {
      body = `<h3 class="card-title" style="margin:6px 0 10px"><span aria-hidden="true">🎆</span> Winning animations</h3>
        <div class="shop-grid">${D.EFFECTS.map((e) => {
          const owned = S.ownsEffect(e.id);
          const active = st.look.effect === e.id;
          return shopItemCard({
            name: e.name, desc: e.desc, price: e.price, owned, equipped: active,
            visual: `<span style="font-size:2.4rem;filter:drop-shadow(0 8px 12px rgba(160,80,130,.2))">${e.emoji}</span>`,
            equipAction: "effect:equip", buyAction: "effect:buy",
            attrs: `data-id="${e.id}"`,
            visualBg: "linear-gradient(145deg, var(--accent-softer), var(--card-2))"
          });
        }).join("")}</div>
        <h3 class="card-title" style="margin:24px 0 10px"><span aria-hidden="true">🐰</span> Bunni accessories</h3>
        <div class="shop-grid">${D.MASCOT_ACCESSORIES.map((m) => {
          const owned = S.ownsMascot(m.id);
          const active = st.profile.mascot === m.id;
          return shopItemCard({
            name: m.name, desc: m.desc, price: m.price, owned, equipped: active,
            visual: `<span class="shop-avatar" aria-hidden="true">${Art.renderMascot("happy", m.id)}</span>`,
            equipAction: "mascot:equip", buyAction: "mascot:buy",
            attrs: `data-id="${m.id}"`,
            visualBg: "linear-gradient(145deg, #fff5fa, #ffe7f2)"
          });
        }).join("")}</div>`;
    }

    return `<div class="screen-section">
      <section class="shop-hero">
        <div>
          <span class="eyebrow">the little boutique</span>
          <h1>Rewards <span class="grad-text">boutique</span></h1>
          <p>Spend the stars you earn by playing. No real money, no ads, no pay-to-win — every single thing here is unlockable through play.</p>
          <div class="hero-actions">
            <button type="button" class="btn btn-primary" data-action="nav:play">Earn more stars 🎮</button>
            <button type="button" class="btn btn-soft" data-action="nav:challenges">Do a quest</button>
          </div>
        </div>
        <div class="shop-balance" aria-label="Your star balance">
          <span class="sb-star" aria-hidden="true">★</span>
          <span class="sb-copy"><b>${st.stars}</b><span>your sparkle stars</span></span>
        </div>
      </section>

      <div class="tabbar" role="tablist" aria-label="Shop categories">
        ${cats.map((c) => `<button type="button" class="tab-btn" role="tab" data-action="shop:tab" data-tab="${c.id}" aria-selected="${tab === c.id}"><span aria-hidden="true">${c.icon}</span> ${c.label}</button>`).join("")}
      </div>
      ${body}
    </div>`;
  };

  /* ============================================================
     PROFILE
     ============================================================ */
  screens.profile = function profile() {
    const st = S.state;
    const rank = S.rank();
    const stt = st.stats;
    return `<div class="screen-section">
      ${pageHead("your little corner", `Hi, <span class="grad-text">${esc(st.profile.name)}</span>`, "Your stats, badges and every sparkle you've collected so far.", `<button type="button" class="btn btn-soft" data-action="custom:tab" data-tab="avatar">Edit avatar 🎀</button><button type="button" class="btn btn-primary" data-action="nav:play">New game</button>`)}
      <section class="profile-hero">
        <div class="profile-avatar">${Art.renderAvatar(st.profile.avatar, { label: `${st.profile.name}'s avatar` })}</div>
        <div class="profile-copy">
          <h1>${esc(st.profile.name)} <span aria-hidden="true">${rank.emoji}</span></h1>
          <span class="profile-rank">${rank.name}${rank.next ? ` · next rank at ${rank.next} badges` : " · top rank"}</span>
          <span class="profile-note">${esc(D.mood(st.look.mood).label)} mood · ${esc(D.theme(st.look.theme).name)} board · ${esc(D.pair(st.look.pair).name)}</span>
          <span class="profile-star-line">
            <span class="chip gold">★ ${st.stars} stars</span>
            <span>${S.achievementCount()}/${D.ACHIEVEMENTS.length} badges</span>
            <span>${stt.bestStreak} best streak</span>
          </span>
          <div class="profile-actions">
            <button type="button" class="btn btn-soft btn-sm" data-action="nav:rewards">Spend stars 🛍️</button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="nav:settings">Settings ⚙️</button>
          </div>
        </div>
        <div class="hero-hearts" aria-hidden="true" style="position:relative;width:120px;height:120px">
          <div class="mascot-stage" style="width:120px;aspect-ratio:1">
            <div class="mascot-halo" aria-hidden="true"></div>
            <div class="mascot-art" data-mascot-art>${U.mascotSVG("love")}</div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><div><span class="eyebrow">the numbers</span><h2 class="section-title">Your sparkle stats</h2></div></div>
        <div class="stats-grid">
          <div class="stat-card"><span class="stat-label">🎮 Matches</span><span class="stat-value">${stt.games}</span><span class="stat-sub">all modes</span></div>
          <div class="stat-card"><span class="stat-label">🏆 Wins</span><span class="stat-value">${stt.wins}</span><span class="stat-sub">${S.winRate()}% win rate</span></div>
          <div class="stat-card"><span class="stat-label">🎀 Best streak</span><span class="stat-value">${stt.bestStreak}</span><span class="stat-sub">consecutive wins</span></div>
          <div class="stat-card"><span class="stat-label">🐰 AI wins</span><span class="stat-value">${stt.aiWins}</span><span class="stat-sub">${stt.hardWins} vs hard Bunni</span></div>
          <div class="stat-card"><span class="stat-label">🏅 Quests</span><span class="stat-value">${stt.quests}</span><span class="stat-sub">${stt.dailyClaims} daily claims</span></div>
          <div class="stat-card"><span class="stat-label">⭐ Stars spent</span><span class="stat-value">${stt.spent}</span><span class="stat-sub">${stt.shopBuys} purchases</span></div>
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <div><span class="eyebrow">badge book</span><h2 class="section-title">Achievements</h2></div>
          <span class="chip pink">${S.achievementCount()} of ${D.ACHIEVEMENTS.length}</span>
        </div>
        <div class="ach-grid">
          ${D.ACHIEVEMENTS.map((a) => {
            const unlocked = !!st.achievements[a.id];
            return `<div class="ach-card ${unlocked ? "unlocked" : "locked"}">
              <span class="ach-medal" aria-hidden="true">${unlocked ? a.icon : "🔒"}</span>
              <span class="ach-copy">
                <strong>${esc(a.name)}</strong>
                <span>${esc(a.desc)}</span>
                <span class="ach-reward">+${a.reward} ★</span>
              </span>
              ${unlocked ? `<span class="ach-check" aria-label="Unlocked">✓</span>` : ""}
            </div>`;
          }).join("")}
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <div><span class="eyebrow">memory lane</span><h2 class="section-title">Match history</h2></div>
          <span class="chip">${st.history.length} recent</span>
        </div>
        ${st.history.length
          ? `<div class="card card-pad history-list">${st.history.map((m) => `<div class="history-row">
              <span class="h-icon" aria-hidden="true">${D.mode(m.mode).emoji}</span>
              <span class="h-copy"><strong>${esc(D.mode(m.mode).title)}${m.opponent ? ` · ${esc(m.opponent)}` : ""}</strong><span>${m.score ? esc(m.score) + " · " : ""}${timeAgo(m.at)} · ${m.duration}s</span></span>
              <span class="h-result ${esc(m.result)}">${esc(m.result)}</span>
              <span class="h-stars">+${m.stars} ★</span>
            </div>`).join("")}</div>`
          : `<div class="empty-note">No history yet — go make some sparkly memories! ✨</div>`}
      </section>

      <div class="privacy-note section">
        <span class="pn-icon" aria-hidden="true">🔐</span>
        <span><strong>Private by design.</strong> XO Wonderland has no accounts, no chat, no ads and no location tracking. Your name, scores and unlocks are saved only in this browser, on this device. Clearing site data resets everything.</span>
      </div>
    </div>`;
  };

  /* ============================================================
     SETTINGS
     ============================================================ */
  screens.settings = function settings() {
    const st = S.state;
    const set = st.settings;
    const toggle = (key, icon, title, desc) => `<div class="switch-row">
      <div class="switch-copy"><span class="switch-icon" aria-hidden="true">${icon}</span><div><strong>${title}</strong><small>${desc}</small></div></div>
      <button type="button" class="switch" role="switch" aria-checked="${!!set[key]}" aria-label="${esc(title)}" data-action="setting:toggle" data-key="${key}"></button>
    </div>`;

    return `<div class="screen-section">
      ${pageHead("make yourself comfy", `Settings & <span class="grad-text">comfort</span>`, "Sound, sparkle and safety switches. All changes save automatically on this device.", `<span class="chip">Saved locally</span>`)}
      <div class="settings-grid">
        <div class="settings-stack">
          <section class="card settings-card">
            <h2><span aria-hidden="true">🔊</span> Audio & feel</h2>
            <p class="settings-sub">Gentle chimes and soft tunes only.</p>
            ${toggle("sfx", "🔔", "Sound effects", "Little chimes for moves, wins and rewards.")}
            ${toggle("music", "🎵", "Background music", "A dreamy, quiet melody. Starts after your first tap.")}
            ${toggle("haptics", "📳", "Gentle vibration", "A tiny buzz on supported phones. Optional and subtle.")}
          </section>

          <section class="card settings-card">
            <h2><span aria-hidden="true">🎀</span> Appearance</h2>
            <p class="settings-sub">Pick a mood — the whole wonderland repaints.</p>
            <div class="mini-pref-row">
              ${D.MOODS.map((m) => `<button type="button" class="pref-pill" data-action="mood:set" data-mood-id="${m.id}" aria-pressed="${st.look.mood === m.id}"><span aria-hidden="true">${m.emoji}</span> ${esc(m.label)}</button>`).join("")}
            </div>
            <hr class="soft-divider" />
            ${toggle("dark", "🌙", "Dark mode", "A softer, deeper wonderland for night owls.")}
            ${toggle("motion", "✨", "Motion effects", "Confetti, floating hearts and bouncy bits.")}
            <p class="tiny faint" style="margin-top:8px">Motion automatically reduces if your device asks for less animation. <button type="button" class="link-btn" style="font-size:.72rem" data-action="custom:tab" data-tab="vibes">More mood previews →</button></p>
          </section>

          <section class="card settings-card">
            <h2><span aria-hidden="true">👤</span> Your player</h2>
            <p class="settings-sub">A display name and a look that's all yours.</p>
            <form data-form="name" class="field" style="gap:10px">
              <label for="settings-name">Display name</label>
              <div style="display:flex;gap:8px">
                <input class="input" id="settings-name" name="name" maxlength="16" autocomplete="off" value="${esc(st.profile.name)}" />
                <button class="btn btn-primary" type="submit">Save</button>
              </div>
            </form>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
              <button type="button" class="btn btn-soft btn-sm" data-action="custom:tab" data-tab="avatar">Edit avatar</button>
              <button type="button" class="btn btn-soft btn-sm" data-action="nav:profile">View profile</button>
            </div>
          </section>
        </div>

        <div class="settings-stack">
          <section class="card settings-card">
            <h2><span aria-hidden="true">🧸</span> Saved progress</h2>
            <p class="settings-sub">Everything lives in this browser, just for you.</p>
            <div class="mini-score"><span>Stars</span><b>★ ${st.stars}</b></div>
            <div class="mini-score"><span>Matches played</span><b>${st.stats.games}</b></div>
            <div class="mini-score"><span>Badges unlocked</span><b>${S.achievementCount()}/${D.ACHIEVEMENTS.length}</b></div>
            <div class="mini-score"><span>Themes owned</span><b>${S.ownedThemeCount()}/${D.THEMES.length}</b></div>
            <button type="button" class="btn btn-soft btn-block btn-sm" style="margin-top:14px" data-action="nav:rewards">Open rewards boutique 🛍️</button>
          </section>

          <section class="card settings-card danger-zone">
            <h2><span aria-hidden="true">🧼</span> Start fresh</h2>
            <p>This clears your name, stars, unlocks, badges and history on this device. There's no undo, but there is a brand-new beginning.</p>
            <button type="button" class="btn btn-danger btn-block btn-sm" data-action="progress:reset">Reset my wonderland</button>
          </section>

          <section class="card settings-card">
            <h2><span aria-hidden="true">💌</span> About</h2>
            <div class="about-lines">
              <div><span>Game</span><span>XO Wonderland</span></div>
              <div><span>Version</span><span>1.0 · sparkle edition</span></div>
              <div><span>Made with</span><span>♡, CSS &amp; JavaScript</span></div>
              <div><span>Ads / tracking</span><span>None, ever</span></div>
              <div><span>Online chat</span><span>Not included</span></div>
            </div>
            <p class="tiny faint" style="margin-top:10px;line-height:1.6">A cozy single-player experience for kids and kids-at-heart. All artwork is original and coded from simple shapes. No accounts, no personal data leaves your device.</p>
            <button type="button" class="btn btn-soft btn-block btn-sm" style="margin-top:12px" data-action="mascot:talk">Say hi to Bunni 🐰</button>
          </section>
        </div>
      </div>
    </div>`;
  };

  window.XOW.Screens = screens;
})();
