/* ============================================================
   XO WONDERLAND · App controller
   Routing, setup dialogs, purchases, settings, wiring.
   ============================================================ */
(function () {
  "use strict";
  const D = window.XOW.Data;
  const S = window.XOW.Store;
  const U = window.XOW.UI;
  const Screens = window.XOW.Screens;
  const Session = window.XOW.Session;

  const SCREEN_NAMES = ["home", "play", "challenges", "customize", "rewards", "profile", "settings"];
  const screenEl = document.getElementById("screen");
  let current = "home";
  let suppressHash = false;

  const App = {
    go(name, options) {
      const opts = options || {};
      if (name === "game" && !Session.active) name = "play";
      if (name !== "game" && !SCREEN_NAMES.includes(name)) name = "home";

      if (current === "game" && name !== "game" && Session.active) {
        Session.leave();
      }
      const dailyRolled = S.ensureDaily();
      const changed = name !== current;
      current = name;
      renderScreen(name, changed);

      if (opts.push !== false && changed) {
        suppressHash = true;
        try {
          history.pushState({ screen: name }, "", `#/${name}`);
        } catch (err) { /* file:// may restrict history in some browsers */ }
        suppressHash = false;
      }
      if (opts.scroll !== false) {
        window.scrollTo({ top: 0, behavior: U.isMotion() ? "smooth" : "auto" });
      }
      if (dailyRolled && (name === "home" || name === "challenges")) {
        setTimeout(() => {
          U.toast({ icon: "🗓️", title: "Fresh daily quests!", msg: "Three new little quests are ready. No streaks, no pressure.", duration: 4400 });
        }, 550);
      }
    },

    refresh(keepScroll) {
      const y = keepScroll ? window.scrollY : 0;
      renderScreen(current, false);
      if (keepScroll) window.scrollTo({ top: y, behavior: "auto" });
    },

    startGame(config, questId) {
      Session.start(config, questId);
      U.refreshChrome("game");
    },

    current() { return current; }
  };

  function applyLook() {
    const st = S.state;
    document.documentElement.dataset.mood = st.look.mood;
    document.documentElement.dataset.dark = String(!!st.settings.dark);
    document.documentElement.dataset.motion = st.settings.motion ? "on" : "off";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const mood = D.mood(st.look.mood);
      meta.setAttribute("content", st.settings.dark ? "#141020" : (mood.swatches[0] || "#ffe8f3"));
    }
  }

  function renderScreen(name, animate) {
    const fn = Screens[name];
    let html = "";
    try {
      html = typeof fn === "function" ? fn() : "";
    } catch (err) {
      console.error("Screen render failed:", name, err);
      html = `<div class="screen-section"><div class="empty-note">Bunni tripped over a ribbon. Please refresh and try again. 🎀</div></div>`;
    }
    screenEl.innerHTML = html;
    screenEl.setAttribute("aria-label", `${name} screen`);
    U.renderNav(name);
    U.refreshStars(false);
    U.refreshAvatarChrome();
    document.title = `${prettyName(name)} · XO Wonderland 🎀`;
    if (animate !== false) {
      const section = screenEl.querySelector(".screen-section");
      if (section) section.classList.add("screen-section");
    }
    try { screenEl.focus({ preventScroll: true }); } catch (err) { screenEl.focus(); }
    U.announce(`${prettyName(name)} screen`);
  }

  function prettyName(name) {
    return { home: "Home", play: "Play", challenges: "Challenges", customize: "Style Studio", rewards: "Rewards", profile: "Profile", settings: "Settings", game: "Game" }[name] || "XO Wonderland";
  }

  /* ---------- helpers for setup ---------- */
  function ownedThemes() { return D.THEMES.filter((t) => S.ownsTheme(t.id)); }
  function ownedPairs() { return D.SYMBOL_PAIRS.filter((p) => S.ownsPair(p.id)); }

  function themeSelect(selected) {
    return `<select class="select" name="theme" id="setup-theme">
      ${ownedThemes().map((t) => `<option value="${t.id}" ${t.id === selected ? "selected" : ""}>${U.escapeHTML(t.name)} ${t.decor[0]}</option>`).join("")}
    </select>`;
  }

  function pairSelect(selected) {
    return `<select class="select" name="pair" id="setup-pair">
      ${ownedPairs().map((p) => `<option value="${p.id}" ${p.id === selected ? "selected" : ""}>${p.a} ${U.escapeHTML(p.name)} ${p.b}</option>`).join("")}
    </select>`;
  }

  function radioPick(name, value, label, sub, checked, emoji) {
    return `<label class="pick">
      <input type="radio" name="${name}" value="${value}" ${checked ? "checked" : ""}>
      <span>${emoji ? `<span class="pick-emoji" aria-hidden="true">${emoji}</span> ` : ""}${label}</span>
      ${sub ? `<span class="pick-sub">${sub}</span>` : ""}
    </label>`;
  }

  function openSetup(modeId) {
    const mode = D.mode(modeId);
    if (!mode || modeId === "quest") { App.go("challenges"); return; }
    const st = S.state;
    const name = U.escapeHTML(st.profile.name);
    let groups = "";

    if (modeId === "bestie") {
      groups += `<div class="setup-group span-2">
        <span class="field-label">Who's playing?</span>
        <div class="name-fields">
          <div class="field"><label for="bestie-p1">Player 1</label><input class="input" id="bestie-p1" name="p1" maxlength="16" autocomplete="off" value="${name}" /></div>
          <span class="vs-mini" aria-hidden="true">vs</span>
          <div class="field"><label for="bestie-p2">Player 2</label><input class="input" id="bestie-p2" name="p2" maxlength="16" autocomplete="off" value="Bestie" /></div>
        </div>
      </div>`;
    }

    if (modeId === "classic") {
      groups += `<div class="setup-group span-2">
        <span class="field-label">How it works</span>
        <p class="small muted" style="margin:0;line-height:1.5">Take turns on the same device. Fill a row, column or diagonal with three of your symbol. The scoreboard keeps count for this session, and you can rematch instantly.</p>
      </div>`;
    }

    if (modeId === "ai") {
      groups += `<div class="setup-group span-2">
        <span class="field-label">Bunni's difficulty</span>
        <div class="pick-row">
          ${radioPick("difficulty", "easy", "Easy", "soft & sweet", false, "🌸")}
          ${radioPick("difficulty", "medium", "Medium", "a fair match", true, "🎀")}
          ${radioPick("difficulty", "hard", "Hard", "a rare daydream", false, "⚔️")}
        </div>
      </div>
      <div class="setup-group span-2">
        <span class="field-label">Who goes first?</span>
        <div class="pick-row">
          ${radioPick("side", "x", "I start", "you play X", true, "💗")}
          ${radioPick("side", "o", "Bunni starts", "you play O", false, "🐰")}
        </div>
      </div>`;
    }

    if (modeId === "speed") {
      groups += `<div class="setup-group span-2">
        <span class="field-label">Bunni's speed</span>
        <div class="pick-row">
          ${radioPick("difficulty", "easy", "Easy", "very gentle", false, "🌸")}
          ${radioPick("difficulty", "medium", "Medium", "keep up!", true, "🎀")}
        </div>
      </div>
      <div class="setup-group span-2">
        <span class="field-label">Seconds per move</span>
        <div class="pick-row">
          ${radioPick("seconds", "8", "8 sec", "turbo", false, "⚡")}
          ${radioPick("seconds", "10", "10 sec", "just right", true, "⏱️")}
          ${radioPick("seconds", "15", "15 sec", "chill speed", false, "☁️")}
        </div>
      </div>`;
    }

    if (modeId === "mega") {
      groups += `<div class="setup-group span-2">
        <span class="field-label">Winning condition</span>
        <div class="pick-row">
          ${radioPick("k", "3", "3 in a row", "quick & sneaky", false, "✦")}
          ${radioPick("k", "4", "4 in a row", "the sweet spot", true, "🌈")}
          ${radioPick("k", "5", "5 in a row", "legendary", false, "👑")}
        </div>
      </div>
      <div class="setup-group span-2">
        <span class="field-label">Who are you playing?</span>
        <div class="pick-row">
          ${radioPick("opponent", "two", "A bestie", "same device", true, "💞")}
          ${radioPick("opponent", "easy", "Bunni · easy", "soft & sweet", false, "🐰")}
          ${radioPick("opponent", "medium", "Bunni · medium", "clever bunny", false, "✨")}
        </div>
      </div>`;
    }

    const body = `<form data-form="start-game" data-mode="${modeId}">
      <div class="setup-grid">
        ${groups}
        <div class="setup-group">
          <label class="field-label" for="setup-theme">Board theme</label>
          ${themeSelect(st.look.theme)}
        </div>
        <div class="setup-group">
          <label class="field-label" for="setup-pair">Symbols</label>
          ${pairSelect(st.look.pair)}
        </div>
      </div>
      <div class="setup-foot">
        <button type="submit" class="btn btn-primary btn-start" data-autofocus>Start game ✨</button>
        <button type="button" class="btn btn-soft" data-action="modal:close">Cancel</button>
      </div>
      <p class="tiny faint centered" style="margin-top:10px">Stars are earned by playing — never required to start.</p>
    </form>`;

    U.modal({
      title: mode.title,
      sub: mode.desc,
      icon: mode.emoji,
      wide: true,
      body
    });
  }

  /* ---------- purchase flow ---------- */
  function itemInfo(kind, id, cat) {
    if (kind === "theme") { const t = D.theme(id); return { name: t.name, price: t.price, emoji: t.decor[0] || "🖼️" }; }
    if (kind === "pair") { const p = D.pair(id); return { name: p.name, price: p.price, emoji: p.a }; }
    if (kind === "effect") { const e = D.effect(id); return { name: e.name, price: e.price, emoji: e.emoji }; }
    if (kind === "mascot") { const m = D.mascotAcc(id); return { name: m.name, price: m.price, emoji: m.emoji }; }
    if (kind === "avatar") { const a = D.avatarItem(cat, id); return { name: a.name, price: a.price, emoji: "🎀" }; }
    return { name: "Treasure", price: 0, emoji: "🎁" };
  }

  function equipFor(kind, id, cat) {
    if (kind === "theme") return S.equipTheme(id);
    if (kind === "pair") return S.equipPair(id);
    if (kind === "effect") return S.equipEffect(id);
    if (kind === "mascot") return S.equipMascot(id);
    if (kind === "avatar") return S.equipAvatar(cat, id);
    return false;
  }

  function showAchievementToasts(list, startDelay) {
    (list || []).forEach((a, i) => {
      setTimeout(() => {
        U.SFX.unlock();
        U.toast({ icon: a.icon, title: `Badge unlocked: ${a.name}`, msg: `+${a.reward} stars · ${a.desc}`, gold: true, duration: 5200 });
        U.refreshStars(true);
      }, (startDelay || 0) + i * 380);
    });
  }

  function purchase(kind, id, cat) {
    const info = itemInfo(kind, id, cat);
    if (S.isOwned(kind, id, cat)) {
      equipFor(kind, id, cat);
      U.SFX.tap();
      U.toast({ icon: "✓", title: `${info.name} applied`, msg: "Looking absolutely adorable.", duration: 2400 });
      App.refresh(true);
      return;
    }
    if (S.state.stars < info.price) {
      U.SFX.error();
      U.toast({ icon: "⭐", title: "Not quite enough stars", msg: `This little treasure costs ${info.price} stars. You have ${S.state.stars}. Play a match or do a quest!`, duration: 4200 });
      return;
    }
    U.confirm({
      title: `Unlock ${info.name}?`,
      sub: `${info.price} stars`,
      icon: info.emoji,
      body: `You have ${S.state.stars} stars. This unlocks ${info.name} forever on this device and puts it on right away.`,
      confirmLabel: `Unlock for ★ ${info.price}`,
      cancelLabel: "Maybe later"
    }).then((yes) => {
      if (!yes) return;
      const res = S.buy(kind, id, cat);
      if (!res.ok) {
        U.SFX.error();
        U.toast({ icon: "⭐", title: "That didn't quite work", msg: res.reason === "stars" ? "Not enough stars yet." : "You already own it.", duration: 3200 });
        return;
      }
      U.SFX.unlock();
      U.launchConfetti("hearts", 50);
      U.toast({ icon: info.emoji, title: `${info.name} unlocked!`, msg: `-${info.price} stars · apply it and sparkle.`, gold: true, duration: 3600 });
      U.refreshStars(true);
      showAchievementToasts(res.achievements, 300);
      App.refresh(true);
    });
  }

  /* ---------- daily & quests ---------- */
  function claimDaily(id) {
    const res = S.claimDaily(id);
    if (!res.ok) {
      U.SFX.error();
      U.toast({ icon: "🌸", title: "Not ready just yet", msg: "Finish the quest first — you're close!", duration: 2600 });
      return;
    }
    U.SFX.coin();
    U.launchConfetti("hearts", 55);
    U.toast({ icon: "🎁", title: `+${res.reward} stars!`, msg: "Daily quest complete. A little treat for you.", gold: true, duration: 3800 });
    U.refreshStars(true);
    showAchievementToasts(res.achievements, 400);
    App.refresh(true);
  }

  function startQuest(id) {
    const quest = D.quest(id);
    if (!quest) return;
    const active = S.state.challenge;
    if (active && active.id !== id && active.current > 0 && !S.state.challenges[active.id]) {
      U.confirm({
        title: "Start a new quest?",
        sub: "Your current run will reset",
        icon: "🎀",
        body: `You're partway through ${D.quest(active.id) ? D.quest(active.id).name : "another quest"}. Starting ${quest.name} will reset that progress. Completed quests and rewards are kept.`,
        confirmLabel: "Start new quest",
        cancelLabel: "Keep my run"
      }).then((yes) => {
        if (!yes) return;
        App.startGame({}, id);
      });
      return;
    }
    App.startGame({}, id);
  }

  /* ---------- action handling ---------- */
  function handleAction(action, el) {
    const dataset = el.dataset;

    if (action.startsWith("nav:")) {
      U.SFX.tap();
      const target = action.slice(4);
      App.go(target);
      return;
    }

    switch (action) {
      case "play-now":
        U.SFX.tap();
        App.go("play");
        break;
      case "mode:open":
        U.SFX.tap();
        openSetup(dataset.modeId || dataset.mode);
        break;
      case "theme:choose":
        if (S.equipTheme(dataset.theme)) {
          U.SFX.tap();
          U.toast({ icon: D.theme(dataset.theme).decor[0] || "🎀", title: "Board applied", msg: `${D.theme(dataset.theme).name} is ready for your next match.`, duration: 2600 });
          App.refresh(true);
        }
        break;
      case "theme:buy":
        purchase("theme", dataset.theme);
        break;
      case "pair:choose":
        if (S.equipPair(dataset.pair)) {
          U.SFX.tap();
          U.toast({ icon: "♥", title: "Symbols applied", msg: `${D.pair(dataset.pair).name} — cute choice.`, duration: 2400 });
          App.refresh(true);
        }
        break;
      case "pair:buy":
        purchase("pair", dataset.pair);
        break;
      case "mood:set": {
        const mood = D.mood(dataset.moodId);
        S.setMood(mood.id);
        applyLook();
        U.SFX.tap();
        U.toast({ icon: mood.emoji, title: `Mood: ${mood.label}`, msg: mood.desc, duration: 2200 });
        App.refresh(true);
        break;
      }
      case "daily:claim":
        claimDaily(dataset.id);
        break;
      case "custom:tab":
        Screens.ui.customTab = dataset.tab;
        if (App.current() !== "customize") App.go("customize");
        else App.refresh(true);
        break;
      case "custom:avatartab":
        Screens.ui.avatarTab = dataset.tab;
        App.refresh(true);
        break;
      case "avatar:pick":
        if (S.ownsAvatar(dataset.cat, dataset.id)) {
          S.equipAvatar(dataset.cat, dataset.id);
          U.SFX.tap();
          App.refresh(true);
        } else {
          purchase("avatar", dataset.id, dataset.cat);
        }
        break;
      case "avatar:equip":
        if (S.equipAvatar(dataset.cat || Screens.ui.shopCat, dataset.id)) {
          U.SFX.tap();
          App.refresh(true);
        }
        break;
      case "avatar:buy":
        purchase("avatar", dataset.id, dataset.cat || Screens.ui.shopCat);
        break;
      case "effect:equip":
        if (S.equipEffect(dataset.id)) { U.SFX.tap(); App.refresh(true); }
        break;
      case "effect:buy":
        purchase("effect", dataset.id);
        break;
      case "mascot:equip":
        if (S.equipMascot(dataset.id)) {
          U.SFX.tap();
          U.toast({ icon: "🐰", title: "Bunni is dressed up!", msg: "They feel very fancy.", duration: 2400 });
          App.refresh(true);
        }
        break;
      case "mascot:buy":
        purchase("mascot", dataset.id);
        break;
      case "shop:tab":
        Screens.ui.shopTab = dataset.tab;
        U.SFX.tap();
        App.refresh(true);
        break;
      case "shop:cat":
        Screens.ui.shopCat = dataset.cat;
        U.SFX.tap();
        App.refresh(true);
        break;
      case "quest:start":
        U.SFX.tap();
        startQuest(dataset.quest);
        break;
      case "setting:toggle": {
        const key = dataset.key;
        const st = S.state.settings;
        if (!(key in st)) break;
        st[key] = !st[key];
        S.save();
        if (key === "music") {
          if (st.music) U.startMusic(); else U.stopMusic();
        }
        if (key === "dark" || key === "motion") applyLook();
        el.setAttribute("aria-checked", String(st[key]));
        U.SFX.tap();
        U.announce(`${key} ${st[key] ? "on" : "off"}`);
        break;
      }
      case "progress:reset":
        U.confirm({
          title: "Reset your wonderland?",
          sub: "This clears all local progress",
          icon: "🧼",
          danger: true,
          body: "Your name, stars, badges, unlocks, quests and match history will be cleared from this device. This cannot be undone.",
          confirmLabel: "Yes, start fresh",
          cancelLabel: "Keep my progress"
        }).then((yes) => {
          if (!yes) return;
          U.stopMusic();
          S.reset();
          applyLook();
          U.SFX.swoosh();
          U.toast({ icon: "🌷", title: "A fresh little beginning", msg: "Your wonderland is brand new. Welcome back, Luna!", duration: 4200 });
          U.refreshChrome("home");
          App.go("home");
        });
        break;
      case "mascot:talk": {
        let context = "idle";
        if (App.current() === "challenges") context = "quest";
        else if (App.current() === "rewards") context = "shop";
        else if (App.current() === "game" && Session.active && Session.active.aiThinking) context = "aiThink";
        const line = D.line(context);
        U.SFX.tap();
        if (document.querySelector("[data-mascot-bubble]")) {
          U.say(line, context === "shop" ? "love" : "wink", { holdMs: 4200 });
        } else {
          U.toast({ icon: "🐰", title: "Bunni says", msg: line, duration: 4200 });
        }
        break;
      }
      case "game:undo":
        if (Session.active) Session.undo();
        break;
      case "game:hint":
        if (Session.active) Session.hint();
        break;
      case "game:restart":
        if (Session.active) Session.restart();
        break;
      case "game:rematch":
        if (Session.active) Session.rematch();
        break;
      case "game:close-result":
        if (Session.active) Session.hideResult();
        break;
      case "game:quit": {
        const hadProgress = Session.active && Session.active.status === "playing" && Session.active.moves.length > 0;
        App.go("play");
        if (hadProgress) U.toast({ icon: "🌷", title: "Left the match", msg: "No worries — your stats and unlocks are safe.", duration: 2800 });
        break;
      }
      case "game:sound": {
        const st = S.state.settings;
        st.sfx = !st.sfx;
        S.save();
        const on = st.sfx;
        el.setAttribute("aria-pressed", String(on));
        el.innerHTML = `${on ? "🔊" : "🔇"} <span>Sound</span>`;
        if (on) U.SFX.tap();
        U.announce(`Sound ${on ? "on" : "off"}`);
        break;
      }
      case "modal:close":
        U.closeModal();
        break;
      default:
        break;
    }
  }

  /* ---------- events ---------- */
  document.addEventListener("click", (e) => {
    const target = e.target.closest("[data-action]");
    if (!target) return;
    if (target.tagName === "BUTTON" && target.disabled) return;
    if (target.getAttribute("aria-disabled") === "true") return;
    handleAction(target.dataset.action, target);
  });

  document.addEventListener("submit", (e) => {
    const form = e.target;
    if (!(form instanceof HTMLFormElement)) return;
    const kind = form.dataset.form;
    if (!kind) return;
    e.preventDefault();
    if (kind === "name") {
      const fd = new FormData(form);
      const name = S.setName(fd.get("name"));
      U.refreshAvatarChrome();
      U.SFX.unlock();
      U.toast({ icon: "🎀", title: `Saved — hi, ${name}!`, msg: "That's your new display name.", duration: 2600 });
      U.say(`Lovely to meet you, ${name}! 🎀`, "love", { holdMs: 3800 });
      App.refresh(true);
      U.refreshChrome(current);
      return;
    }
    if (kind === "start-game") {
      const mode = form.dataset.mode;
      const fd = new FormData(form);
      const theme = String(fd.get("theme") || S.state.look.theme);
      const pair = String(fd.get("pair") || S.state.look.pair);
      if (S.ownsTheme(theme)) S.equipTheme(theme);
      if (S.ownsPair(pair)) S.equipPair(pair);
      const config = { mode };
      if (mode === "bestie") {
        config.p1 = S.sanitizeName(fd.get("p1")) || "Player 1";
        config.p2 = S.sanitizeName(fd.get("p2")) || "Bestie";
      }
      if (mode === "ai") {
        config.difficulty = String(fd.get("difficulty") || "medium");
        config.playerSide = String(fd.get("side") || "x");
      }
      if (mode === "speed") {
        config.difficulty = String(fd.get("difficulty") || "medium");
        config.seconds = Number(fd.get("seconds") || 10);
      }
      if (mode === "mega") {
        config.k = Number(fd.get("k") || 4);
        const opp = String(fd.get("opponent") || "two");
        config.opponent = opp === "two" ? "two" : "ai";
        config.difficulty = opp === "easy" ? "easy" : "medium";
      }
      U.closeModal();
      U.SFX.swoosh();
      App.startGame(config);
    }
  });

  window.addEventListener("hashchange", () => {
    if (suppressHash) return;
    let name = location.hash.replace(/^#\/?/, "") || "home";
    if (!SCREEN_NAMES.includes(name) && name !== "game") name = "home";
    if (name === "game") {
      if (!Session.active) {
        try { history.replaceState({ screen: "play" }, "", "#/play"); } catch (err) { /* noop */ }
        if (current !== "play") App.go("play", { push: false });
        return;
      }
    }
    if (name !== current) App.go(name, { push: false });
  });

  window.addEventListener("beforeunload", () => {
    try { S.save(); } catch (err) { /* noop */ }
  });

  /* ---------- boot ---------- */
  function boot() {
    S.load();
    applyLook();
    U.initFloaties();
    U.initAudioUnlock();
    U.refreshChrome("home");

    let initial = location.hash.replace(/^#\/?/, "") || "home";
    if (!SCREEN_NAMES.includes(initial)) initial = "home";
    try { history.replaceState({ screen: initial }, "", `#/${initial}`); } catch (err) { /* noop */ }
    App.go(initial, { push: false });

    // gentle intro line after a beat (keeps the home screen alive)
    setTimeout(() => {
      if (current === "home") U.say(D.line("greet"), "happy");
    }, 650);
  }

  window.XOW.App = App;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
