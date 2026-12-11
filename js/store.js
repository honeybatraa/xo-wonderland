/* ============================================================
   XO WONDERLAND · Store & persistence
   Single source of truth. Everything stays on the device.
   ============================================================ */
(function () {
  "use strict";
  const D = window.XOW.Data;
  const KEY = "xo-wonderland.save.v1";

  const dateKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  function defaults() {
    return {
      version: 1,
      profile: {
        name: "Luna",
        avatar: {
          skin: "porcelain", hair: "waves", hairColor: "honey",
          outfit: "dress", accessory: "bow", bg: "candy", decor: "sparkles"
        },
        mascot: "bow"
      },
      stars: 180,
      look: { mood: "pretty", theme: "coquette", pair: "hearts-stars", effect: "starburst" },
      settings: { sfx: true, music: false, dark: false, motion: true, haptics: true },
      unlocks: {
        themes: ["coquette"],
        pairs: ["hearts-stars"],
        effects: ["starburst"],
        mascot: ["bow"],
        avatar: { hair: [], hairColor: [], outfit: [], accessory: [], bg: [], decor: [], skin: [] }
      },
      stats: {
        games: 0, wins: 0, losses: 0, draws: 0,
        aiWins: 0, hardWins: 0, speedWins: 0, speedGames: 0,
        megaWins: 0, bestieGames: 0, bestieWins: 0, perfectWins: 0,
        quests: 0, dailyClaims: 0, bestStreak: 0, streak: 0,
        moves: 0, shopBuys: 0, spent: 0, dailyStreak: 0
      },
      daily: { date: null, ids: [], metrics: {}, claimed: [] },
      challenges: {},
      challenge: null,
      achievements: {},
      history: []
    };
  }

  function deepMerge(base, patch) {
    if (!patch || typeof patch !== "object") return base;
    Object.keys(patch).forEach((k) => {
      const pv = patch[k];
      if (pv && typeof pv === "object" && !Array.isArray(pv) && base[k] && typeof base[k] === "object" && !Array.isArray(base[k])) {
        base[k] = deepMerge(base[k], pv);
      } else if (pv !== undefined) {
        base[k] = pv;
      }
    });
    return base;
  }

  function safeLoad() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;
      return parsed;
    } catch (err) {
      return null;
    }
  }

  const Store = {
    state: defaults(),

    load() {
      const base = defaults();
      const saved = safeLoad();
      if (saved) {
        deepMerge(base, saved);
        // validate optional/malformed fields
        if (!Array.isArray(base.history)) base.history = [];
        if (!Array.isArray(base.unlocks.themes)) base.unlocks.themes = ["coquette"];
        if (!Array.isArray(base.daily.claimed)) base.daily.claimed = [];
        if (!Array.isArray(base.daily.ids)) base.daily.ids = [];
        base.stars = Math.max(0, Number(base.stars) || 0);
        base.profile.name = this.sanitizeName(base.profile.name) || "Luna";
        if (!D.theme(base.look.theme)) base.look.theme = "coquette";
        if (!D.pair(base.look.pair)) base.look.pair = "hearts-stars";
        if (!D.mood(base.look.mood)) base.look.mood = "pretty";
        if (!D.effect(base.look.effect)) base.look.effect = "starburst";
      }
      this.state = base;
      this.ensureDaily();
      this.validateCosmetics();
      this.save();
      return this.state;
    },

    save() {
      try {
        localStorage.setItem(KEY, JSON.stringify(this.state));
      } catch (err) {
        /* storage may be full or blocked; the game still works in memory */
      }
    },

    sanitizeName(name) {
      return String(name || "").replace(/[<>&"']/g, "").replace(/\s+/g, " ").trim().slice(0, 16);
    },

    setName(name) {
      const clean = this.sanitizeName(name);
      this.state.profile.name = clean || "Luna";
      this.save();
      return this.state.profile.name;
    },

    validateCosmetics() {
      const s = this.state;
      // fall back gracefully if a save references an item that no longer exists
      if (!D.avatarItem("hair", s.profile.avatar.hair)) s.profile.avatar.hair = "waves";
      if (!D.avatarItem("hairColor", s.profile.avatar.hairColor)) s.profile.avatar.hairColor = "honey";
      if (!D.avatarItem("outfit", s.profile.avatar.outfit)) s.profile.avatar.outfit = "dress";
      if (!D.avatarItem("accessory", s.profile.avatar.accessory)) s.profile.avatar.accessory = "bow";
      if (!D.avatarItem("bg", s.profile.avatar.bg)) s.profile.avatar.bg = "candy";
      if (!D.avatarItem("decor", s.profile.avatar.decor)) s.profile.avatar.decor = "sparkles";
      if (!D.avatarItem("skin", s.profile.avatar.skin)) s.profile.avatar.skin = "porcelain";
      if (!D.mascotAcc(s.profile.mascot)) s.profile.mascot = "bow";
    },

    /* ---------- ownership ---------- */
    ownsTheme(id) {
      const t = D.theme(id);
      return t.price === 0 || this.state.unlocks.themes.includes(id);
    },
    ownsPair(id) {
      const p = D.pair(id);
      return p.price === 0 || this.state.unlocks.pairs.includes(id);
    },
    ownsEffect(id) {
      const e = D.effect(id);
      return e.price === 0 || this.state.unlocks.effects.includes(id);
    },
    ownsMascot(id) {
      const m = D.mascotAcc(id);
      return m.price === 0 || this.state.unlocks.mascot.includes(id);
    },
    ownsAvatar(cat, id) {
      const item = D.avatarItem(cat, id);
      if (!item) return false;
      if (!item.price) return true;
      const list = (this.state.unlocks.avatar && this.state.unlocks.avatar[cat]) || [];
      return list.includes(id);
    },
    ownedThemeCount() { return D.THEMES.filter((t) => this.ownsTheme(t.id)).length; },
    ownedStyleCount() {
      // Only paid extras count toward the Style Icon badge. Free starter
      // pieces are always available and should not unlock it for free.
      let n = 0;
      Object.keys(D.AVATAR_ITEMS).forEach((cat) => {
        D.AVATAR_ITEMS[cat].forEach((item) => {
          if (item.price > 0 && this.ownsAvatar(cat, item.id)) n++;
        });
      });
      return n + D.EFFECTS.filter((e) => e.price > 0 && this.ownsEffect(e.id)).length +
        D.MASCOT_ACCESSORIES.filter((m) => m.price > 0 && this.ownsMascot(m.id)).length;
    },

    priceOf(kind, id, cat) {
      if (kind === "theme") return D.theme(id).price || 0;
      if (kind === "pair") return D.pair(id).price || 0;
      if (kind === "effect") return D.effect(id).price || 0;
      if (kind === "mascot") return D.mascotAcc(id).price || 0;
      if (kind === "avatar") return (D.avatarItem(cat, id) || {}).price || 0;
      return 0;
    },

    isOwned(kind, id, cat) {
      if (kind === "theme") return this.ownsTheme(id);
      if (kind === "pair") return this.ownsPair(id);
      if (kind === "effect") return this.ownsEffect(id);
      if (kind === "mascot") return this.ownsMascot(id);
      if (kind === "avatar") return this.ownsAvatar(cat, id);
      return false;
    },

    /* ---------- purchasing ---------- */
    buy(kind, id, cat) {
      const price = this.priceOf(kind, id, cat);
      if (this.isOwned(kind, id, cat)) return { ok: false, reason: "owned" };
      if (price > 0 && this.state.stars < price) return { ok: false, reason: "stars" };
      this.state.stars = Math.max(0, this.state.stars - price);
      this.state.stats.spent += price;
      this.state.stats.shopBuys += 1;

      if (kind === "theme") {
        this.state.unlocks.themes.push(id);
        this.state.look.theme = id;
      } else if (kind === "pair") {
        this.state.unlocks.pairs.push(id);
        this.state.look.pair = id;
      } else if (kind === "effect") {
        this.state.unlocks.effects.push(id);
        this.state.look.effect = id;
      } else if (kind === "mascot") {
        this.state.unlocks.mascot.push(id);
        this.state.profile.mascot = id;
      } else if (kind === "avatar") {
        if (!this.state.unlocks.avatar[cat]) this.state.unlocks.avatar[cat] = [];
        this.state.unlocks.avatar[cat].push(id);
        this.state.profile.avatar[cat] = id;
      }
      const newAch = this.checkAchievements();
      this.save();
      return { ok: true, price, achievements: newAch };
    },

    equipTheme(id) {
      if (!this.ownsTheme(id)) return false;
      this.state.look.theme = id;
      this.save();
      return true;
    },
    equipPair(id) {
      if (!this.ownsPair(id)) return false;
      this.state.look.pair = id;
      this.save();
      return true;
    },
    equipEffect(id) {
      if (!this.ownsEffect(id)) return false;
      this.state.look.effect = id;
      this.save();
      return true;
    },
    equipMascot(id) {
      if (!this.ownsMascot(id)) return false;
      this.state.profile.mascot = id;
      this.save();
      return true;
    },
    equipAvatar(cat, id) {
      if (!this.ownsAvatar(cat, id)) return false;
      this.state.profile.avatar[cat] = id;
      this.save();
      return true;
    },
    setMood(id) {
      if (!D.mood(id)) return;
      this.state.look.mood = id;
      this.save();
    },

    /* ---------- stars ---------- */
    addStars(n, silent) {
      const amount = Math.max(0, Math.round(n));
      this.state.stars += amount;
      if (!silent) this.save();
      return amount;
    },

    /* ---------- daily quests ---------- */
    ensureDaily() {
      const s = this.state;
      const today = dateKey();
      if (s.daily.date === today && s.daily.ids.length) return false;
      // seeded pick, so everyone gets a stable set each day
      let seed = 0;
      for (let i = 0; i < today.length; i++) seed = (seed * 31 + today.charCodeAt(i)) >>> 0;
      const pool = D.DAILY_POOL.slice();
      for (let i = pool.length - 1; i > 0; i--) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const j = seed % (i + 1);
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      s.daily = {
        date: today,
        ids: pool.slice(0, 3).map((q) => q.id),
        metrics: {},
        claimed: []
      };
      this.save();
      return true;
    },

    dailyProgress(id) {
      const quest = D.daily(id);
      if (!quest) return { value: 0, target: 1, pct: 0, complete: false, claimed: false };
      const value = Math.min(quest.target, this.state.daily.metrics[quest.metric] || 0);
      return {
        value,
        target: quest.target,
        pct: Math.round((value / quest.target) * 100),
        complete: value >= quest.target,
        claimed: this.state.daily.claimed.includes(id)
      };
    },

    bumpDaily(metric, n) {
      this.state.daily.metrics[metric] = (this.state.daily.metrics[metric] || 0) + n;
    },

    claimDaily(id) {
      const quest = D.daily(id);
      if (!quest) return { ok: false };
      const p = this.dailyProgress(id);
      if (!p.complete || p.claimed) return { ok: false, reason: p.claimed ? "claimed" : "incomplete" };
      this.state.daily.claimed.push(id);
      this.state.stats.dailyClaims += 1;
      this.addStars(quest.reward, true);
      const newAch = this.checkAchievements();
      this.save();
      return { ok: true, reward: quest.reward, achievements: newAch };
    },

    dailyReadyCount() {
      return this.state.daily.ids.filter((id) => {
        const p = this.dailyProgress(id);
        return p.complete && !p.claimed;
      }).length;
    },

    /* ---------- results ---------- */
    recordMatch(report) {
      const s = this.state;
      this.ensureDaily();
      const r = report || {};
      const win = r.result === "win";
      const draw = r.result === "draw";

      s.stats.games += 1;
      if (win) {
        s.stats.wins += 1;
        s.stats.streak += 1;
        s.stats.bestStreak = Math.max(s.stats.bestStreak, s.stats.streak);
      } else if (draw) {
        s.stats.draws += 1;
        s.stats.streak = 0;
      } else {
        s.stats.losses += 1;
        s.stats.streak = 0;
      }
      if (r.ai) s.stats.aiWins += win ? 1 : 0;
      if (r.ai && r.difficulty === "hard" && win) s.stats.hardWins += 1;
      if (r.mode === "speed") { s.stats.speedGames += 1; if (win) s.stats.speedWins += 1; }
      if (r.mode === "mega" && win) s.stats.megaWins += 1;
      if (r.mode === "bestie") { s.stats.bestieGames += 1; if (win) s.stats.bestieWins += 1; }
      if (r.perfect && win) s.stats.perfectWins += 1;
      s.stats.moves += r.moves || 0;

      this.bumpDaily("games", 1);
      if (win) this.bumpDaily("wins", 1);
      if (r.ai && win) this.bumpDaily("aiWins", 1);
      if (r.mode === "speed" && win) this.bumpDaily("speedWins", 1);
      if (r.mode === "mega" && win) this.bumpDaily("megaWins", 1);
      if (r.mode === "bestie" && win) this.bumpDaily("bestieWins", 1);
      if (r.perfect && win) this.bumpDaily("perfectWins", 1);

      let stars = 3;
      if (win) stars = 12;
      if (draw) stars = 6;
      if (win && r.ai && r.difficulty === "hard") stars += 8;
      if (win && r.mode === "speed") stars += 4;
      if (win && r.mode === "mega") stars += 4;
      this.state.stars += stars;

      const entry = {
        id: `m${Date.now()}${Math.floor(Math.random() * 99)}`,
        mode: r.mode || "classic",
        result: r.result || "draw",
        opponent: r.opponent || "",
        score: r.score || "",
        stars,
        at: Date.now(),
        duration: Math.max(0, Math.round((r.duration || 0) / 1000))
      };
      s.history.unshift(entry);
      if (s.history.length > 30) s.history.length = 30;

      const newAch = this.checkAchievements();
      this.save();
      return { stars, achievements: newAch, entry, dailyReady: this.dailyReadyCount() };
    },

    /* ---------- challenge quests ---------- */
    startChallengeRun(id) {
      const quest = D.quest(id);
      if (!quest) return null;
      const existing = this.state.challenge;
      if (existing && existing.id === id && !this.state.challenges[id]) return existing;
      this.state.challenge = { id, current: 0, games: 0, wins: 0, losses: 0, startedAt: Date.now() };
      this.save();
      return this.state.challenge;
    },

    challengeProgress(id) {
      const quest = D.quest(id);
      const done = !!(this.state.challenges[id] && this.state.challenges[id].done);
      const active = this.state.challenge && this.state.challenge.id === id;
      let value = 0;
      if (done) value = quest ? quest.target : 1;
      else if (active) value = Math.min(quest.target, this.state.challenge.current);
      return { value, target: quest ? quest.target : 1, pct: quest ? Math.round((value / quest.target) * 100) : 0, done, active };
    },

    evaluateChallenge(report) {
      const s = this.state;
      const run = s.challenge;
      if (!run) return null;
      const quest = D.quest(run.id);
      if (!quest) return null;
      const win = report.result === "win";
      run.games += 1;
      let earned = false;

      if (quest.type === "streak") {
        run.current = win ? run.current + 1 : 0;
        if (win) run.wins += 1; else if (report.result === "loss") run.losses += 1;
        earned = run.current >= quest.target;
      } else if (quest.type === "wins") {
        if (win) { run.current += 1; run.wins += 1; }
        else if (report.result === "loss") run.losses += 1;
        earned = run.current >= quest.target;
      } else if (quest.type === "speed") {
        if (win && report.duration < 60000) { run.current = 1; earned = true; }
        else if (!win) run.current = 0;
      } else if (quest.type === "mega") {
        if (win && report.megaK === 4) { run.current = 1; earned = true; }
      } else if (quest.type === "center") {
        if (win && report.centerFirst) { run.current = 1; earned = true; }
      }

      let reward = 0;
      let alreadyDone = false;
      if (earned) {
        run.current = quest.target;
        if (s.challenges[run.id] && s.challenges[run.id].done) {
          alreadyDone = true;
        } else {
          s.challenges[run.id] = { done: true, at: Date.now() };
          reward = quest.reward;
          s.stars += reward;
          s.stats.quests += 1;
          this.bumpDaily("questWins", 1);
        }
      }
      const newAch = this.checkAchievements();
      this.save();
      return {
        quest, earned, alreadyDone, reward, achievements: newAch,
        progress: earned ? quest.target : run.current,
        target: quest.target,
        active: s.challenge && s.challenge.id === run.id
      };
    },

    /* ---------- achievements ---------- */
    checkAchievements() {
      const s = this.state;
      const helpers = {
        ownedThemes: () => this.ownedThemeCount(),
        ownedStyle: () => this.ownedStyleCount()
      };
      const newly = [];
      D.ACHIEVEMENTS.forEach((a) => {
        if (!s.achievements[a.id]) {
          let unlocked = false;
          try { unlocked = !!a.test(s, helpers); } catch (err) { unlocked = false; }
          if (unlocked) {
            s.achievements[a.id] = Date.now();
            s.stars += a.reward;
            newly.push(a);
          }
        }
      });
      if (newly.length) this.save();
      return newly;
    },

    achievementCount() {
      return Object.keys(this.state.achievements).length;
    },

    winRate() {
      if (!this.state.stats.games) return 0;
      return Math.round((this.state.stats.wins / this.state.stats.games) * 100);
    },

    rank() {
      const n = this.achievementCount();
      if (n >= 12) return { name: "Wonderland Royalty", emoji: "👑", next: null };
      if (n >= 8) return { name: "Sparkle Legend", emoji: "✨", next: 12 };
      if (n >= 5) return { name: "Ribbon Collector", emoji: "🎀", next: 8 };
      if (n >= 2) return { name: "Bestie Rising", emoji: "🌸", next: 5 };
      return { name: "Little Spark", emoji: "⭐", next: 2 };
    },

    reset() {
      this.state = defaults();
      this.ensureDaily();
      this.save();
      return this.state;
    }
  };

  window.XOW.Store = Store;
})();
