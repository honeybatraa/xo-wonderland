/* ============================================================
   XO WONDERLAND · Content & configuration
   ============================================================ */
(function () {
  "use strict";
  window.XOW = window.XOW || {};

  /* ---------- THEMES ---------- */
  const THEMES = [
    {
      id: "coquette", name: "Coquette Pink", emoji: "🎀", price: 0,
      desc: "Bows, blush and buttercream.",
      decor: ["🎀", "💗", "✨", "💕"], pair: "hearts-stars", tag: "Free"
    },
    {
      id: "strawberry", name: "Strawberry Dreams", emoji: "🍓", price: 90,
      desc: "Creamy pink with berry-sweet accents.",
      decor: ["🍓", "🌱", "✨", "💗"], pair: "berry-cherry", tag: "Sweet"
    },
    {
      id: "butterfly", name: "Butterfly Garden", emoji: "🦋", price: 120,
      desc: "Minty leaves and fluttery lilac wings.",
      decor: ["🦋", "🌼", "🍃", "✨"], pair: "bow-butterfly", tag: "Dreamy"
    },
    {
      id: "barbie", name: "Barbie Pink", emoji: "💖", price: 150,
      desc: "Bubblegum glam with a glossy finish.",
      decor: ["💖", "👛", "✨", "🩰"], pair: "hearts-stars", tag: "Glam"
    },
    {
      id: "lavender", name: "Lavender Clouds", emoji: "☁️", price: 100,
      desc: "Soft skies and sleepy violet fluff.",
      decor: ["☁️", "💜", "✦", "🌈"], pair: "hearts-stars", tag: "Cozy"
    },
    {
      id: "cherry", name: "Cherry Blossom", emoji: "🌸", price: 130,
      desc: "Petal-soft blush with a spring breeze.",
      decor: ["🌸", "🍒", "🎐", "✨"], pair: "berry-cherry", tag: "Bloomy"
    },
    {
      id: "rainbow", name: "Rainbow Wonderland", emoji: "🌈", price: 170,
      desc: "Every pastel at once. Maximum joy.",
      decor: ["🌈", "⭐", "☁️", "🎀"], pair: "bow-butterfly", tag: "Joyful"
    },
    {
      id: "galaxy", name: "Midnight Galaxy", emoji: "🌙", price: 180,
      desc: "Starry velvet for late-night legends.",
      decor: ["🌙", "⭐", "💫", "🪐"], pair: "hearts-stars", tag: "Cosmic"
    },
    {
      id: "floral", name: "Floral Paradise", emoji: "🌷", price: 150,
      desc: "A garden party in sage and rose.",
      decor: ["🌷", "🌿", "🪴", "🦋"], pair: "flower-hearts", tag: "Garden"
    },
    {
      id: "teddy", name: "Teddy Bear World", emoji: "🧸", price: 160,
      desc: "Honey-caramel hugs and tiny bows.",
      decor: ["🧸", "🎀", "🍯", "✨"], pair: "bunny-kitten", tag: "Cuddly"
    }
  ];

  /* ---------- SYMBOL PAIRS ---------- */
  const SYMBOL_PAIRS = [
    { id: "hearts-stars", name: "Hearts & Stars", a: "♥", b: "★", price: 0, desc: "The classic coquette duo.", kind: "glyph" },
    { id: "bunny-kitten", name: "Bunnies & Kittens", a: "🐰", b: "🐱", price: 70, desc: "A fluffle versus a purr.", kind: "emoji" },
    { id: "berry-cherry", name: "Strawberries & Cherries", a: "🍓", b: "🍒", price: 80, desc: "Fruity little rivals.", kind: "emoji" },
    { id: "bow-butterfly", name: "Bows & Butterflies", a: "🎀", b: "🦋", price: 60, desc: "Tied with love, free to flutter.", kind: "emoji" },
    { id: "flower-hearts", name: "Flowers & Hearts", a: "🌸", b: "💗", price: 90, desc: "Bloom and swoon.", kind: "emoji" }
  ];

  /* ---------- MOODS ---------- */
  const MOODS = [
    {
      id: "pretty", label: "Feeling Pretty", emoji: "🎀", short: "Coquette pink",
      desc: "Blush, bows and bubblegum.",
      gradient: "linear-gradient(140deg, #ffe0ec 0%, #ffc8e0 45%, #f2ddff 100%)",
      ink: "#4a2340", inkSoft: "#7c5172",
      swatches: ["#ffd6e8", "#ff9ec9", "#e8d6ff"]
    },
    {
      id: "dreamy", label: "Dreamy", emoji: "🦋", short: "Lavender & baby blue",
      desc: "Cloud nine, but pastel.",
      gradient: "linear-gradient(140deg, #e6dfff 0%, #d4e8ff 50%, #f4e3ff 100%)",
      ink: "#372852", inkSoft: "#655185",
      swatches: ["#d9ccff", "#bfe0ff", "#ffd7f0"]
    },
    {
      id: "sweet", label: "Sweet", emoji: "🍓", short: "Strawberry cream",
      desc: "Berry cute, extra creamy.",
      gradient: "linear-gradient(140deg, #ffe3e0 0%, #ffd4d9 45%, #fff0d6 100%)",
      ink: "#4b2430", inkSoft: "#805060",
      swatches: ["#ffd2d4", "#ffb7c1", "#ffe9c2"]
    },
    {
      id: "chill", label: "Chill", emoji: "🌙", short: "Midnight pastel",
      desc: "Starlight, low volume.",
      gradient: "linear-gradient(140deg, #2a2044 0%, #342452 55%, #263a58 100%)",
      ink: "#f8efff", inkSoft: "#cdbce7",
      swatches: ["#3b2d5c", "#ff9fcb", "#a99bff"]
    },
    {
      id: "blooming", label: "Blooming", emoji: "🌸", short: "Floral pastel",
      desc: "Fresh petals and morning light.",
      gradient: "linear-gradient(140deg, #ffe4ec 0%, #e6f5df 55%, #fff3d9 100%)",
      ink: "#40323d", inkSoft: "#6f5a68",
      swatches: ["#ffdbe6", "#c9ebd1", "#ffe9bd"]
    }
  ];

  /* ---------- AVATAR OPTIONS ---------- */
  const AVATAR_CATEGORIES = [
    { key: "skin", label: "Skin tone", icon: "🤍", note: "All free, always" },
    { key: "hair", label: "Hairstyle", icon: "💇‍♀️", note: "6 styles" },
    { key: "hairColor", label: "Hair colour", icon: "🎨", note: "7 shades" },
    { key: "outfit", label: "Outfit", icon: "👗", note: "6 looks" },
    { key: "accessory", label: "Accessory", icon: "👑", note: "6 pieces" },
    { key: "bg", label: "Backdrop", icon: "🌈", note: "7 scenes" },
    { key: "decor", label: "Profile decor", icon: "✨", note: "6 sparkles" }
  ];

  const AVATAR_ITEMS = {
    skin: [
      { id: "porcelain", name: "Porcelain" },
      { id: "rose", name: "Rose" },
      { id: "honey", name: "Honey" },
      { id: "cocoa", name: "Cocoa" },
      { id: "mocha", name: "Mocha" }
    ],
    hair: [
      { id: "waves", name: "Beach Waves" },
      { id: "buns", name: "Space Buns" },
      { id: "twintails", name: "Twin Tails", price: 60 },
      { id: "bob", name: "Cloud Bob", price: 50 },
      { id: "curls", name: "Sunday Curls", price: 70 },
      { id: "ponytail", name: "High Pony", price: 70 }
    ],
    hairColor: [
      { id: "honey", name: "Honey", swatch: "linear-gradient(145deg,#ffe6a8,#dba85a)" },
      { id: "bubblegum", name: "Bubblegum", swatch: "linear-gradient(145deg,#ffc7e1,#ef6fa9)" },
      { id: "lavender", name: "Lavender", swatch: "linear-gradient(145deg,#e6d5ff,#a980e0)" },
      { id: "cherry", name: "Cherry", swatch: "linear-gradient(145deg,#ff8d8d,#b32245)", price: 40 },
      { id: "mint", name: "Mint", swatch: "linear-gradient(145deg,#c8f6e4,#5bc3a5)", price: 45 },
      { id: "midnight", name: "Midnight", swatch: "linear-gradient(145deg,#6a5a92,#241c3f)", price: 50 },
      { id: "platinum", name: "Platinum", swatch: "linear-gradient(145deg,#ffffff,#cfc8dd)", price: 45 }
    ],
    outfit: [
      { id: "dress", name: "Bow Dress" },
      { id: "hoodie", name: "Cloud Hoodie" },
      { id: "tee", name: "Heart Tee", price: 45 },
      { id: "overalls", name: "Berry Overalls", price: 55 },
      { id: "sailor", name: "Sailor Dream", price: 65 },
      { id: "fairy", name: "Fairy Frills", price: 75 }
    ],
    accessory: [
      { id: "none", name: "No accessory" },
      { id: "bow", name: "Big Bow" },
      { id: "glasses", name: "Heart Glasses", price: 45 },
      { id: "flower", name: "Daisy Clip", price: 50 },
      { id: "starclip", name: "Star Clip", price: 40 },
      { id: "crown", name: "Tiny Crown", price: 90 }
    ],
    bg: [
      { id: "candy", name: "Candy Sky", swatch: "linear-gradient(145deg,#ffe0ed,#ffc8e2,#e7d2ff)" },
      { id: "sky", name: "Cloud Nine", swatch: "linear-gradient(145deg,#dff0ff,#c5e4ff,#e6fbf7)" },
      { id: "hearts", name: "Heartbeat", swatch: "linear-gradient(145deg,#ffe3f1,#ffb8d8)", price: 50 },
      { id: "clouds", name: "Dreamy Clouds", swatch: "linear-gradient(145deg,#f0e9ff,#d7e9ff)", price: 55 },
      { id: "stars", name: "Starry Nap", swatch: "linear-gradient(145deg,#2d2552,#5b4b8f)", price: 60 },
      { id: "garden", name: "Petal Garden", swatch: "linear-gradient(145deg,#ffe9ef,#e2f3d9)", price: 65 },
      { id: "galaxy", name: "Pastel Galaxy", swatch: "linear-gradient(145deg,#4b3a74,#b06fa8,#6b9fd8)", price: 75 }
    ],
    decor: [
      { id: "none", name: "Minimal" },
      { id: "sparkles", name: "Sparkles" },
      { id: "halo", name: "Star Halo", price: 45 },
      { id: "petals", name: "Petal Shower", price: 50 },
      { id: "butterflies", name: "Butterfly Friends", price: 60 },
      { id: "gems", name: "Crystal Gems", price: 70 }
    ]
  };

  /* ---------- WIN EFFECTS & MASCOT ACCESSORIES ---------- */
  const EFFECTS = [
    { id: "starburst", name: "Starburst", emoji: "✨", price: 0, desc: "The signature sparkle shower." },
    { id: "hearts", name: "Heart Shower", emoji: "💗", price: 50, desc: "A soft rain of candy hearts." },
    { id: "butterflies", name: "Butterfly Finale", emoji: "🦋", price: 65, desc: "Wings, petals and pastel confetti." },
    { id: "cherries", name: "Cherry Rain", emoji: "🍒", price: 60, desc: "Sweet little cherry confetti." },
    { id: "rainbow", name: "Rainbow Ribbons", emoji: "🌈", price: 75, desc: "Swirly ribbons in every pastel." }
  ];

  const MASCOT_ACCESSORIES = [
    { id: "bow", name: "Signature Bow", emoji: "🎀", price: 0, desc: "Bunni's classic pink bow." },
    { id: "starclip", name: "Star Clip", emoji: "⭐", price: 35, desc: "A tiny sparkle for Bunni's ear." },
    { id: "flower", name: "Daisy Chain", emoji: "🌼", price: 40, desc: "Fresh flower crown energy." },
    { id: "crown", name: "Bunni's Crown", emoji: "👑", price: 70, desc: "For the most royal of rabbits." }
  ];

  /* ---------- MODES ---------- */
  const MODES = [
    {
      id: "classic", title: "Classic XO", emoji: "💗",
      desc: "The original three-in-a-row, wrapped in ribbons. Pass and play with a friend.",
      tags: ["2 players", "same device"]
    },
    {
      id: "bestie", title: "Bestie Battle", emoji: "💞",
      desc: "Two names, two symbols, one legendary friendship test. Scoreboard included.",
      tags: ["2 players", "custom names"]
    },
    {
      id: "ai", title: "AI Bestie", emoji: "🐰",
      desc: "Play Bunni the bunny-bot. Easy is gentle, hard is genuinely clever.",
      tags: ["solo", "3 difficulties"]
    },
    {
      id: "speed", title: "Speed XO", emoji: "⏱️",
      desc: "Quick moves only! Beat the timer and your opponent before the clock melts.",
      tags: ["solo", "timer"]
    },
    {
      id: "mega", title: "Mega XO", emoji: "🌈",
      desc: "A roomy 5×5 board with your own winning rule. Go for three, four or five.",
      tags: ["5×5", "custom win"]
    },
    {
      id: "quest", title: "Challenge Mode", emoji: "🏆",
      desc: "Special quests with big rewards. Beat Bunni, race the clock, rule the mega board.",
      tags: ["quests", "rewards"]
    }
  ];

  /* ---------- DAILY QUESTS ---------- */
  const DAILY_POOL = [
    { id: "wins3", title: "Win 3 matches", desc: "Any mode, any board, any bestie.", metric: "wins", target: 3, reward: 30, icon: "👑" },
    { id: "ai2", title: "Outsmart Bunni twice", desc: "Beat the AI in any mode.", metric: "aiWins", target: 2, reward: 30, icon: "🐰" },
    { id: "speed1", title: "Win a Speed match", desc: "Beat the clock and your rival.", metric: "speedWins", target: 1, reward: 35, icon: "⏱️" },
    { id: "perfect1", title: "Sparkling victory", desc: "Win while your rival places 2 marks or fewer.", metric: "perfectWins", target: 1, reward: 40, icon: "✨" },
    { id: "play3", title: "Play 3 matches", desc: "Every game counts, win or lose.", metric: "games", target: 3, reward: 20, icon: "🎀" },
    { id: "mega1", title: "Win on the Mega board", desc: "Big board, big energy.", metric: "megaWins", target: 1, reward: 35, icon: "🌈" },
    { id: "quest1", title: "Complete a quest", desc: "Finish one Challenge Mode quest.", metric: "questWins", target: 1, reward: 35, icon: "🏅" },
    { id: "bestie1", title: "Win with a bestie", desc: "Win a Bestie Battle together.", metric: "bestieWins", target: 1, reward: 30, icon: "💞" }
  ];

  /* ---------- CHALLENGE MODE QUESTS ---------- */
  const QUESTS = [
    {
      id: "streak3", name: "Triple Ribbon", icon: "🎀", reward: 60, target: 3,
      desc: "Win three matches in a row against Bunni on Medium.",
      tag: "3 wins in a row",
      setup: { mode: "ai", difficulty: "medium" },
      type: "streak"
    },
    {
      id: "slayhard", name: "Giant Slayer", icon: "⚔️", reward: 75, target: 1,
      desc: "Beat Bunni on Hard — the bunny plays almost perfectly, with the occasional daydream.",
      tag: "Win vs Hard AI",
      setup: { mode: "ai", difficulty: "hard" },
      type: "wins"
    },
    {
      id: "flawless", name: "Flawless Bestie", icon: "💎", reward: 70, target: 2,
      desc: "Win two Bestie Battles in a row as Player 1. Losing a match starts the ribbon over.",
      tag: "2 bestie wins in a row",
      setup: { mode: "bestie" },
      type: "streak"
    },
    {
      id: "speed60", name: "Lightning Ribbon", icon: "⚡", reward: 60, target: 1,
      desc: "Win a Speed XO match in under 60 seconds.",
      tag: "Speed win under 60s",
      setup: { mode: "speed", difficulty: "medium", seconds: 10 },
      type: "speed"
    },
    {
      id: "mega4", name: "Mega Maven", icon: "🌈", reward: 70, target: 1,
      desc: "Win on the 5×5 Mega board with four-in-a-row.",
      tag: "Mega win · 4 in a row",
      setup: { mode: "mega", k: 4, opponent: "ai", difficulty: "medium" },
      type: "mega"
    },
    {
      id: "centerstar", name: "Center Stage", icon: "🩷", reward: 65, target: 1,
      desc: "Win a Classic match against a bestie by claiming the center first.",
      tag: "Classic · center claimed",
      setup: { mode: "classic" },
      type: "center"
    }
  ];

  /* ---------- ACHIEVEMENTS ---------- */
  const ACHIEVEMENTS = [
    { id: "first-sparkle", name: "First Sparkle", desc: "Win your very first match.", icon: "🌟", reward: 20, test: (s) => s.stats.wins >= 1 },
    { id: "hello-bestie", name: "Hello, Bestie!", desc: "Play 10 matches in total.", icon: "💌", reward: 25, test: (s) => s.stats.games >= 10 },
    { id: "ai-slayer", name: "AI Slayer", desc: "Beat Bunni on Hard mode.", icon: "⚔️", reward: 40, test: (s) => s.stats.hardWins >= 1 },
    { id: "speed-demon", name: "Speed Sparkle", desc: "Win a Speed XO match.", icon: "⚡", reward: 30, test: (s) => s.stats.speedWins >= 1 },
    { id: "mega-queen", name: "Mega Queen", desc: "Win a match on the Mega board.", icon: "🌈", reward: 30, test: (s) => s.stats.megaWins >= 1 },
    { id: "streak-3", name: "Ribbon Streak", desc: "Win 3 matches in a row.", icon: "🎀", reward: 35, test: (s) => s.stats.bestStreak >= 3 },
    { id: "perfect-poise", name: "Sparkling Sweep", desc: "Win while your rival places 2 marks or fewer.", icon: "✨", reward: 30, test: (s) => s.stats.perfectWins >= 1 },
    { id: "draw-sweet", name: "Sweet Stalemate", desc: "Finish 3 matches in a draw.", icon: "🫶", reward: 20, test: (s) => s.stats.draws >= 3 },
    { id: "quest-starter", name: "Quest Starter", desc: "Complete your first Challenge Mode quest.", icon: "🏅", reward: 25, test: (s) => s.stats.quests >= 1 },
    { id: "quest-hero", name: "Quest Hero", desc: "Complete 3 Challenge Mode quests.", icon: "🏆", reward: 45, test: (s) => s.stats.quests >= 3 },
    { id: "collector", name: "Board Collector", desc: "Own 5 board themes.", icon: "🖼️", reward: 50, test: (s, h) => h.ownedThemes() >= 5 },
    { id: "style-icon", name: "Style Icon", desc: "Own 10 extra style pieces.", icon: "👑", reward: 40, test: (s, h) => h.ownedStyle() >= 10 },
    { id: "daily-star", name: "Daily Darling", desc: "Claim 5 daily quest rewards.", icon: "📅", reward: 40, test: (s) => s.stats.dailyClaims >= 5 },
    { id: "shopaholic", name: "Sweet Shopper", desc: "Make 5 purchases in the rewards shop.", icon: "🛍️", reward: 30, test: (s) => s.stats.shopBuys >= 5 }
  ];

  /* ---------- MASCOT LINES ---------- */
  const MASCOT_LINES = {
    greet: [
      "Hi hi! I'm Bunni, your little luck charm. 🐰",
      "Welcome back, superstar! Ready to sparkle? ✨",
      "OMG, your bow looks amazing today. 🎀",
      "I saved you the comfiest seat on the board!",
      "Let's make something cute happen today. 💗"
    ],
    win: [
      "OMG! You're amazing! 🎀",
      "Another victory for the queen! 👑",
      "That was SO pretty. I'm obsessed! ✨",
      "You're getting better every single time!",
      "Ribbons for days! You earned every star. 🌟",
      "I knew it! Bestie instincts never lie. 💞"
    ],
    lose: [
      "Oopsie! Let's try again, okay? 💗",
      "Aww, close one! You still sparkle to me.",
      "Rival got lucky. Rematch energy? 🌸",
      "Every queen has a plot twist. Next round is yours!",
      "Tiny bump, big comeback. I believe in you!",
      "Sending you a hug and a fresh ribbon. 🎀"
    ],
    draw: [
      "A perfect tie! Great minds really do sparkle alike. ✨",
      "Nobody lost and everybody slayed. 🫶",
      "Draw! That was a whole ballet. 🩰",
      "Even stevens! The board is at peace. ☁️"
    ],
    aiThink: [
      "Hmm, let me think with my whiskers... 🐰",
      "Calculating maximum cuteness...",
      "Ooh, tricky move. One sec!",
      "My bunny brain is buzzing. 💭",
      "Plotting something adorable..."
    ],
    aiMove: [
      "Boop! My turn. 🐰",
      "Hehe, did you see that?",
      "I picked the sparkliest spot!",
      "Your move, bestie!",
      "Hop, hop, placed! ✨"
    ],
    aiWin: [
      "Bunny wins this round! Rematch? 🐰",
      "I got lucky — your turn next!",
      "Hehe, the carrot goes to me. 🥕",
      "That was close! You'll get me next time."
    ],
    aiLose: [
      "You beat me! Teach me your ways. 🙇‍♀️",
      "Okay WOW. Rematch immediately!",
      "My whiskers are shook. So good!",
      "I demand a rematch... politely. 🎀"
    ],
    hint: [
      "Psst — this spot looks extra sparkly! ✨",
      "My bunny senses say try this one! 🐰",
      "That's the move I'd pick. Trust me!",
      "Hint hint! This cell is calling your name."
    ],
    shop: [
      "Ooh, that one would look SO cute on you!",
      "Treat yourself, you've earned those stars. 🌟",
      "Everything here is adorable, honestly.",
      "Window shopping counts as self-care too. 🎀"
    ],
    quest: [
      "Quest mode! I'll cheer extra loud. 📣",
      "One step at a time, bestie. You've got this!",
      "Big rewards need big sparkle energy! ✨",
      "Let's collect all the ribbons together."
    ],
    streak: [
      "A streak! You're on fire. 🔥",
      "Three in a row? Iconic behavior.",
      "The ribbons are stacking up! 🎀"
    ],
    timeout: [
      "Time's up! I placed a move for you. 🐰",
      "The clock melted! Here's a little assist.",
      "Quick, quick! I helped you this time.",
      "Tick tock! No worries, I got you."
    ],
    undo: [
      "No take-backs? Okay, just this once!",
      "Rewinding time, very magical of you.",
      "Oops, let's redo that. ✨"
    ],
    hard: [
      "Hard mode? Brave. I'll be watching. 👀",
      "Bunni is extra sharp today. Good luck!",
      "Perfect play incoming... can you break it?"
    ],
    perfect: [
      "Clean sweep! Absolutely flawless. ✨",
      "Zero for the rival! Sparkle domination.",
      "You didn't let them breathe. Iconic."
    ],
    questDone: [
      "QUEST COMPLETE! I'm doing a little dance! 🎉",
      "You did it! Reward time, superstar. 🌟",
      "That was beautiful. Quest conquered! 🏆"
    ],
    idle: [
      "I wonder what theme you'll pick next. 🎀",
      "Did you know? You can undo a move when you play solo.",
      "Daily quests reset gently at midnight. No pressure!",
      "Try the Dreamy mood — it's like a cloud nap. ☁️",
      "Your avatar can wear a tiny crown. Just saying. 👑"
    ],
    welcomeName: [
      "What should I call you, bestie?"
    ]
  };

  window.XOW.Data = {
    THEMES, SYMBOL_PAIRS, MOODS, AVATAR_CATEGORIES, AVATAR_ITEMS,
    EFFECTS, MASCOT_ACCESSORIES, MODES, DAILY_POOL, QUESTS, ACHIEVEMENTS,
    MASCOT_LINES,
    theme(id) { return THEMES.find((t) => t.id === id) || THEMES[0]; },
    pair(id) { return SYMBOL_PAIRS.find((p) => p.id === id) || SYMBOL_PAIRS[0]; },
    mood(id) { return MOODS.find((m) => m.id === id) || MOODS[0]; },
    effect(id) { return EFFECTS.find((e) => e.id === id) || EFFECTS[0]; },
    mascotAcc(id) { return MASCOT_ACCESSORIES.find((m) => m.id === id) || MASCOT_ACCESSORIES[0]; },
    avatarItem(cat, id) {
      const list = AVATAR_ITEMS[cat] || [];
      return list.find((i) => i.id === id) || list[0];
    },
    mode(id) { return MODES.find((m) => m.id === id) || MODES[0]; },
    quest(id) { return QUESTS.find((q) => q.id === id) || null; },
    daily(id) { return DAILY_POOL.find((d) => d.id === id) || null; },
    achievement(id) { return ACHIEVEMENTS.find((a) => a.id === id) || null; },
    line(context) {
      const list = MASCOT_LINES[context] || MASCOT_LINES.idle;
      return list[Math.floor(Math.random() * list.length)];
    }
  };
})();
