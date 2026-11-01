(() => {
  const PI = Math.PI;
  const TAU = PI * 2;
  const ALPHABET = "abcdefghijklmnopqrstuvwxyz".split("");
  const FONT_NAME = '"Helvetica Neue", Helvetica, Arial, sans-serif';
  const INK = "#ffffff";
  const CANVAS_COLOR = "#010101";
  const AUDIO_BASE = "assets/audio/";
  const LOOP_VOLUME = 0.45;
  const HINT_MUSIC_RATE = 0.5;
  const BOOST_MUSIC_RATE = 2;

  const WIN_LINES = [
    "Well spoken, wordsmith! The snake hath found its glory.",
    "Thy quill hath conquered, a victory worthy of the bard himself!",
    "Huzzah! Not a letter wasted, not a word unearned.",
    "The alphabet bows before thee, o master of verse!",
    "A triumph most eloquent, thy wit hath no equal this eve.",
    "Thou hast spoken true, and fortune smiles upon thy snake.",
    "Snakespeare himself would weep with pride, good player.",
    "Victory! Thy words shall echo through the ages.",
  ];
  const NEAR_MISS = [
    "Fear not, thy tale is but half told.",
    "A worthy fall, good bard. E'en the greatest scribes did blot their pages first.",
    "Thou hast stumbled, not failed — rise, and spell anew!",
    "Alas, poor snake! Yet fortune favors those who play again.",
  ];
  const FAR_MISS = [
    "Alack, thy vocabulary hath the depth of a puddle.",
    "Thy snake did perish in shame, as did thine dignity.",
    "Even the village fool doth know more words than thee.",
    "The letters themselves did flee, fearing thy incompetence.",
  ];

  const MODE = {
    dailyWord: {
      cruise: 185,
      wordGoal: 1,
      winPoints: 0,
      minLen: 0,
      maxLen: 12,
      duration: null,
    },
    classic: {
      cruise: 220,
      wordGoal: 0,
      winPoints: 50,
      minLen: 0,
      maxLen: 12,
      duration: null,
    },
    timeAttack: {
      cruise: 170,
      wordGoal: 3,
      winPoints: 20,
      minLen: 3,
      maxLen: 12,
      duration: 60,
      pointsPerWord: 10,
    },
  };

  function hypot(x, y) {
    return Math.hypot(x, y);
  }
  function clamp(v, a, b) {
    return Math.min(b, Math.max(a, v));
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function rand(a, b) {
    return a + Math.random() * (b - a);
  }
  function pick(arr) {
    return arr[(Math.random() * arr.length) | 0];
  }
  function normAngle(a) {
    return Math.atan2(Math.sin(a), Math.cos(a));
  }
  function lerpAngle(a, b, t) {
    return a + normAngle(b - a) * t;
  }
  function easeOut(t) {
    const x = clamp(t, 0, 1);
    return 1 - (1 - x) * (1 - x) * (1 - x);
  }
  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  class Lexicon {
    constructor(words) {
      this.words = new Set(words);
      this.prefixes = new Set([""]);
      this.next = new Map([["", new Set()]]);
      for (const word of words) {
        for (let i = 0; i <= word.length; i++) {
          const prefix = word.slice(0, i);
          this.prefixes.add(prefix);
          if (i < word.length) {
            if (!this.next.has(prefix)) this.next.set(prefix, new Set());
            this.next.get(prefix).add(word[i]);
          }
        }
      }
    }
    isPlayable(word, minLen, maxLen) {
      return word.length >= minLen && word.length <= maxLen && this.words.has(word);
    }
    canReach(prefix, minLen, maxLen) {
      if (prefix.length > maxLen) return false;
      if (!this.prefixes.has(prefix)) return false;
      if (prefix.length >= minLen && this.words.has(prefix)) return true;
      return prefix.length < maxLen && (this.next.get(prefix) || new Set()).size > 0;
    }
    nextLetters(prefix) {
      return [...(this.next.get(prefix) || [])];
    }
    decoys(prefix, excluding) {
      return this.nextLetters(prefix).filter((ch) => ch !== excluding);
    }
  }

  class WordBank {
    constructor(puzzles) {
      this.puzzles = puzzles.filter((p) => p.word && p.hints);
      this.cursor = 0;
      this.order = shuffle(this.puzzles);
    }
    daily() {
      const day = Math.floor(Date.now() / 86400000);
      return this.puzzles[day % this.puzzles.length];
    }
    next(avoid) {
      if (!this.order.length) this.order = shuffle(this.puzzles);
      let puzzle = this.order.pop();
      if (avoid && puzzle.word === avoid && this.order.length) {
        const other = this.order.pop();
        this.order.push(puzzle);
        puzzle = other;
      }
      return puzzle;
    }
    hints(word) {
      const found = this.puzzles.find((p) => p.word === word);
      return found ? found.hints : [];
    }
  }

  class Measure {
    constructor() {
      this.canvas = document.createElement("canvas");
      this.ctx = this.canvas.getContext("2d");
      this.cache = new Map();
    }
    width(ch, size) {
      const key = ch + ":" + size;
      if (this.cache.has(key)) return this.cache.get(key);
      this.ctx.font = `700 ${size}px ${FONT_NAME}`;
      const w = this.ctx.measureText(ch).width;
      this.cache.set(key, w);
      return w;
    }
  }

  class Engine {
    constructor(lexicon, measure) {
      this.lexicon = lexicon;
      this.measure = measure;
      this.fontSize = 48;
      this.turnRadius = 46;
      this.maxTurnRate = 7.5;
      this.boostDuration = 2;
      this.boostCooldown = 4;
      this.brakeDuration = 2;
      this.brakeCooldown = 4;
      this.brakeSpeedFactor = 0.2;
      this.acceleration = 1800;
      this.trailSampleSpacing = 4;
      this.edgeInset = 8;
      this.tracking = -1;
      this.bendExtraTracking = 8;
      this.bendHeadingWindow = 24;
      this.headingCacheStep = 4;
      this.worldSize = 6000;
      this.dailyFloaterCount = 520;
      this.timeAttackFloaterCount = 640;
      this.classicLetterGoal = 80;
      this.floaterMinSize = 30;
      this.floaterMaxSize = 60;
      this.floaterGapDaily = 10;
      this.floaterGapTA = 22;
      this.mouthReach = 4;
      this.ingestDuration = 0.1;
      this.swallowBulge = 0.26;
      this.swallowBulgeDuration = 0.19;
      this.swallowScaleDownHandoff = 0.75;
      this.emergenceDuration = 0.06;
      this.purgeBulgeDuration = 0.09;
      this.purgeSpitSpeed = 160;
      this.purgeSwallowGrace = 1;
      this.timeAttackPurgeGrace = 0.45;
      this.opacityHoldDuration = 0.08;
      this.opacityFadeDuration = 0.12;
      this.departureDuration = 0.22;
      this.departureSlide = 48;
      this.spitSpeed = 90;
      this.floaterDriftSpeed = 46;
      this.floaterDriftSpin = 0.35;
      this.floaterMinTilt = (25 * PI) / 180;
      this.floaterMaxTilt = (40 * PI) / 180;
      this.floaterDrag = 1.4;
      this.floaterRestitution = 0.92;
      this.maxSeparationPerFrame = 6;
      this.floaterActiveMargin = 500;
      this.wordGlowDuration = 0.55;
      this.baselineMixCorrectShare = 0.1;
      this.timeAttackMixCorrectShare = 0.8;
      this.baselineMixDecoyShare = 0.45;
      this.timeAttackSlotCeiling = 10000;
      this.openingEdgeBand = 96;
      this.openingPathClearance = 56;
      this.dailyOpeningViewSpacing = 179;
      this.timeAttackOpeningViewSpacing = 142.4;
      this.classicOpeningViewSpacing = 220;
      this.viewport = { w: 0, h: 0 };
      this.resetEmpty();
    }

    get worldCenter() {
      return { x: this.worldSize / 2, y: this.worldSize / 2 };
    }
    get worldRadius() {
      return this.worldSize / 2;
    }
    get boostSpeed() {
      return this.cruiseSpeed * 2;
    }
    get floaterGap() {
      return this.mode === "timeAttack" ? this.floaterGapTA : this.floaterGapDaily;
    }
    get liveGlyphScale() {
      return this.victoryParadeActive ? 1.55 : 1;
    }

    resetEmpty() {
      this.mode = "dailyWord";
      this.word = [];
      this.hints = [];
      this.body = [];
      this.swallowing = [];
      this.glyphs = [];
      this.floaters = [];
      this.trail = [];
      this.trailHeadings = [];
      this.headingCache = [];
      this.revealedSlots = new Set();
      this.wordsScored = [];
      this.chainLetters = [];
      this.fireworkCubes = [];
      this.activeFloaters = [];
      this.isDead = false;
      this.hasWon = false;
      this.isTimeUp = false;
      this.epitaph = "";
      this.desiredHeading = null;
      this.canPurge = false;
      this.canBoost = true;
      this.canBrake = true;
      this.timeScale = 1;
      this.classicLettersRemaining = 0;
      this.classicLetterQuota = 0;
      this.timeRemainingSeconds = 0;
      this.timeAttackElapsed = 0;
      this.timeAttackDuration = 60;
      this.timeAttackCommittedCount = 0;
      this.timeAttackIntendedLetters = [];
      this.lastMixPrefix = null;
      this.mixGeneration = 0;
      this.pendingTimeAttackWordLength = null;
      this.pendingClassicClearGlow = false;
      this.pendingTimeAttackPurge = false;
      this.purgeWaveIndex = null;
      this.victoryParadeActive = false;
      this.spawnProtect = 0;
      this.letterHintsUsed = 0;
      this.hintsUsed = 0;
      this.onLetterSwallowed = null;
      this.onWordScored = null;
      this.onLetterEaten = null;
      this.onFireworkBurst = null;
    }

    radius(size) {
      return size * 0.42;
    }
    widthOf(ch) {
      return this.measure.width(ch, this.fontSize);
    }

    configure(w, h, mode, puzzle) {
      this.viewport = { w, h };
      this.reset(mode, puzzle);
    }

    reset(mode, puzzle) {
      this.mode = mode;
      this.cruiseSpeed = MODE[mode].cruise;
      this.isDead = false;
      this.hasWon = false;
      this.isTimeUp = false;
      this.epitaph = "";
      this.victoryParadeActive = false;
      this.desiredHeading = null;
      this.lastTimestamp = null;
      this.boostUntil = 0;
      this.boostReadyAt = 0;
      this.brakeUntil = 0;
      this.brakeReadyAt = 0;
      this.canBoost = true;
      this.canBrake = true;
      this.timeScale = 1;
      this.speed = this.cruiseSpeed;
      this.heading = PI;
      this.fireworkCubes = [];
      this.nextFireworkAt = 0;
      this.fireworkLetterIndex = 0;
      this.purgeWaveIndex = null;
      this.pendingTimeAttackPurge = false;
      this.pendingTimeAttackWordLength = null;
      this.pendingClassicClearGlow = false;
      this.letterHintsUsed = 0;
      this.hintsUsed = 0;
      this.wordsScored = [];
      this.timeAttackCommittedCount = 0;
      this.mixGeneration = 0;
      this.lastMixPrefix = null;
      this.timeAttackElapsed = 0;
      this.swallowing = [];
      this.resetProgress(puzzle);
      this.head = { ...this.worldCenter };
      this.spawnProtect = 0.55;
      this.fillTrailBehindHead();
      this.updateCamera();
      this.layoutGlyphs();
      if (mode === "timeAttack") this.spawnTimeAttackOpeningField();
      else if (mode === "classic") this.spawnClassicField();
      else {
        this.spawnFloaters();
        this.populateOpeningView();
      }
      if (mode !== "classic") this.refreshNearbyFloaterLetters(true);
    }

    resetProgress(puzzle) {
      if (this.mode === "dailyWord") {
        this.word = puzzle.word.split("");
        this.hints = puzzle.hints || [];
        this.revealedSlots = new Set([0]);
        this.body = [
          this.makeBodyLetter(this.word[0], 0, 1, 1, 1),
        ];
      } else {
        this.word = [];
        this.hints = [];
        this.revealedSlots = new Set();
        const seed =
          this.mode === "timeAttack"
            ? this.timeAttackSeedLetter()
            : pick(ALPHABET);
        this.body = [this.makeBodyLetter(seed, 0, 1, 1, 1)];
        if (this.mode === "timeAttack") {
          this.timeAttackDuration = MODE.timeAttack.duration;
          this.timeRemainingSeconds = this.timeAttackDuration;
        }
        if (this.mode === "classic") {
          this.classicLettersRemaining = this.classicLetterGoal;
          this.classicLetterQuota = this.classicLetterGoal;
        }
      }
      this.rebuildBody();
      this.spaceLetters();
      this.refreshCanPurge();
      this.refreshDisplayedChain();
    }

    makeBodyLetter(character, slot, bulge, emergence, opacity) {
      return {
        character,
        slot,
        width: this.widthOf(character),
        offset: 0,
        bulge,
        emergence,
        opacity,
        opacityHold: 0,
        departure: null,
        isPurging: false,
        purgePulse: 1,
        wordGlow: 0,
      };
    }

    timeAttackSeedLetter() {
      const next = this.lexicon.nextLetters("");
      return next.length ? pick(next) : pick(ALPHABET);
    }

    fieldLetterCount() {
      if (this.mode === "timeAttack") return this.timeAttackFloaterCount;
      if (this.mode === "classic") return this.classicLetterGoal;
      return this.dailyFloaterCount;
    }

    packedFloaterSpacing() {
      const limit = this.worldRadius - 80;
      const area = PI * limit * limit;
      return Math.sqrt((2 * area) / (this.fieldLetterCount() * Math.sqrt(3)));
    }

    updateCamera() {
      this.camera = {
        x: this.head.x - this.viewport.w / 2,
        y: this.head.y - this.viewport.h / 2,
      };
    }

    advance(timestamp) {
      if (!this.viewport.w) return;
      if (this.lastTimestamp == null) {
        this.lastTimestamp = timestamp;
        return;
      }
      const step = Math.min(Math.max(timestamp - this.lastTimestamp, 0), 1 / 30) * Math.max(this.timeScale, 0);
      this.lastTimestamp = timestamp;
      if (step <= 0) return;

      this.spawnProtect = Math.max(0, this.spawnProtect - step);
      this.updateFloaters(step);
      if (this.mode === "timeAttack" && !this.hasWon) this.fillTimeAttackFieldIfNeeded();
      if (this.isDead) {
        this.advanceFireworks(step, timestamp);
        return;
      }

      if (this.mode === "timeAttack" && !this.hasWon) {
        const clockStep = timestamp < this.brakeUntil ? step * this.brakeSpeedFactor : step;
        this.tickTimeAttack(clockStep);
      }

      if (this.victoryParadeActive) this.advanceVictoryParade(step);
      else if (!this.hasWon && !this.isTimeUp) {
        if (this.desiredHeading != null) {
          const turnLimit = Math.min(this.maxTurnRate, Math.max(this.speed, this.cruiseSpeed) / this.turnRadius) * step;
          const difference = normAngle(this.desiredHeading - this.heading);
          this.heading += clamp(difference, -turnLimit, turnLimit);
          if (Math.abs(normAngle(this.desiredHeading - this.heading)) < 0.02) this.desiredHeading = null;
        }
        this.refreshSpeedButtons(timestamp);
        let target = this.cruiseSpeed;
        if (timestamp < this.brakeUntil) target = this.cruiseSpeed * this.brakeSpeedFactor;
        else if (timestamp < this.boostUntil) target = this.boostSpeed;
        const speedStep = this.acceleration * step;
        this.speed += clamp(target - this.speed, -speedStep, speedStep);
        this.speed = Math.max(this.speed, Math.min(target, this.cruiseSpeed * 0.85));
        this.head.x += Math.cos(this.heading) * this.speed * step;
        this.head.y += Math.sin(this.heading) * this.speed * step;
        this.updateCamera();
        if (this.isOutOfWorld(this.head)) {
          this.die();
          return;
        }
        this.updateTrail(this.head);
      }

      if (this.hasWon) this.advanceFireworks(step, timestamp);
      this.rebuildHeadingCache();
      this.advanceChain(step);
      this.layoutGlyphs();
      if (this.mode === "classic") this.maintainClassicLocalField();

      if (this.mode === "dailyWord" && !this.hasWon && this.stayingCount() >= this.word.length) {
        this.die();
        return;
      }
      if (this.mode === "classic" && !this.hasWon && this.headHitsBody()) {
        this.die();
        return;
      }
      this.advanceIngests(step);
    }

    tickTimeAttack(step) {
      this.timeAttackElapsed = Math.min(this.timeAttackElapsed + step, this.timeAttackDuration);
      const remaining = Math.max(this.timeAttackDuration - this.timeAttackElapsed, 0);
      this.timeRemainingSeconds = Math.max(0, Math.ceil(remaining - 0.0001));
      if (remaining <= 0 && !this.hasWon) {
        this.die(
          this.wordsScored.length
            ? `Time's up. ${this.wordsScored.length} word${this.wordsScored.length === 1 ? "" : "s"}, spoken against the clock.`
            : "The clock hath run out, and not a word to thy name.",
          false,
          true
        );
      }
    }

    tryBoost() {
      if (this.isDead || this.hasWon || this.isTimeUp) return false;
      const now = this.lastTimestamp || 0;
      if (now < this.boostReadyAt) return false;
      this.brakeUntil = 0;
      this.boostUntil = now + this.boostDuration;
      this.boostReadyAt = this.boostUntil + this.boostCooldown;
      this.refreshSpeedButtons(now);
      return true;
    }

    tryBrake() {
      if (this.isDead || this.hasWon || this.isTimeUp) return false;
      const now = this.lastTimestamp || 0;
      if (now < this.brakeReadyAt) return false;
      this.boostUntil = 0;
      this.brakeUntil = now + this.brakeDuration;
      this.brakeReadyAt = this.brakeUntil + this.brakeCooldown;
      this.refreshSpeedButtons(now);
      return true;
    }

    refreshSpeedButtons(now) {
      this.canBoost = !this.isDead && !this.hasWon && !this.isTimeUp && now >= this.boostReadyAt;
      this.canBrake = !this.isDead && !this.hasWon && !this.isTimeUp && now >= this.brakeReadyAt;
    }

    die(epitaph, shatter = true, timedOut = false) {
      if (!epitaph) {
        const snakeLetters = this.body.filter((l) => l.departure == null).length + this.swallowing.length;
        const remaining =
          this.mode === "classic"
            ? this.floaters.filter((f) => !f.isDebris && !f.isCollected).length
            : this.word.length - this.revealedSlots.size;
        epitaph = this.deathLine(snakeLetters, Math.max(0, snakeLetters - 1), remaining);
      }
      this.epitaph = epitaph;
      this.isDead = true;
      this.isTimeUp = timedOut;
      this.desiredHeading = null;
      this.cancelIngests();
      this.timeScale = 0.2;
      this.canPurge = false;
      this.canBoost = false;
      this.canBrake = false;
      this.speed = 0;
      if (shatter) {
        this.breakApart();
        this.glyphs = [];
        this.trail = [];
        this.trailHeadings = [];
      }
    }

    deathLine(snakeLetters, collectedBeyondSeed, remaining) {
      if (snakeLetters <= 1) return "A single letter? And thou callest that a word?";
      if (collectedBeyondSeed <= 1) {
        return snakeLetters === 2
          ? "Two letters, good sir? A jester spelleth better drunk."
          : "Three letters, good sir? A jester spelleth better drunk.";
      }
      if (remaining <= 2) return pick(NEAR_MISS);
      return pick(FAR_MISS);
    }

    breakApart() {
      const impact = Math.max(this.speed, this.cruiseSpeed);
      const last = Math.max(this.glyphs.length - 1, 1);
      this.glyphs.forEach((glyph, index) => {
        const share = index / last;
        const travel = glyph.angle - PI;
        const launch = impact * (0.3 + 0.55 * share);
        const sideways = rand(-0.4, 0.4) * impact;
        const debris = this.makeFloater(glyph.position, glyph.character, this.fontSize);
        debris.velocity = {
          x: Math.cos(travel) * launch - Math.sin(travel) * sideways,
          y: Math.sin(travel) * launch + Math.cos(travel) * sideways,
        };
        debris.isDebris = true;
        this.bounceOffRim(debris);
        this.floaters.push(debris);
      });
    }

    isOutOfWorld(point) {
      return hypot(point.x - this.worldCenter.x, point.y - this.worldCenter.y) > this.worldRadius - this.edgeInset;
    }

    stayingCount() {
      return this.body.filter((l) => l.departure == null && !l.isPurging).length;
    }

    claimableSlot(character) {
      for (let i = 0; i < this.word.length; i++) {
        if (this.word[i] === character && !this.revealedSlots.has(i)) return i;
      }
      return null;
    }

    sequentialPrefixLength() {
      if (this.mode === "timeAttack") return this.timeAttackPrefix().length;
      let length = 0;
      while (length < this.word.length && this.revealedSlots.has(length)) length += 1;
      return length;
    }

    timeAttackSequence() {
      return this.body.filter((l) => l.departure == null && !l.isPurging).map((l) => l.character);
    }

    timeAttackUnscored() {
      return this.timeAttackSequence().slice(this.timeAttackCommittedCount);
    }

    timeAttackWalkPrefix(letters) {
      const minLen = MODE.timeAttack.minLen;
      const maxLen = MODE.timeAttack.maxLen;
      let prefix = [];
      for (const ch of letters) {
        const next = prefix.concat(ch);
        if (!this.lexicon.canReach(next.join(""), minLen, maxLen)) break;
        prefix = next;
      }
      return prefix;
    }

    timeAttackPrefix() {
      return this.timeAttackWalkPrefix(this.timeAttackUnscored());
    }

    swallow(character) {
      if (this.hasWon || this.isDead || this.isTimeUp) return;
      if (this.mode === "timeAttack") {
        this.swallowTimeAttack(character);
        return;
      }
      if (this.mode === "classic") {
        this.swallowing.push({ character, slot: this.body.length + this.swallowing.length, travel: 0, passed: 0 });
        this.classicLettersRemaining = Math.max(this.classicLettersRemaining - 1, 0);
        this.refreshCanPurge();
        if (this.classicLettersRemaining === 0) this.winClassic();
        return;
      }
      const slot = this.claimableSlot(character);
      if (slot == null && this.stayingCount() + this.swallowing.length + 1 >= this.word.length) {
        if (this.onLetterSwallowed) this.onLetterSwallowed(false);
        this.die();
        return;
      }
      if (this.onLetterSwallowed) this.onLetterSwallowed(slot != null);
      if (slot != null) this.revealedSlots.add(slot);
      this.swallowing.push({ character, slot, travel: 0, passed: 0 });
      this.refreshCanPurge();
      if (this.revealedSlots.size === this.word.length) this.win(pick(WIN_LINES));
    }

    swallowTimeAttack(character) {
      const minLen = MODE.timeAttack.minLen;
      const maxLen = MODE.timeAttack.maxLen;
      const continued = this.lexicon.canReach(this.timeAttackPrefix().concat(character).join(""), minLen, maxLen);
      if (this.onLetterSwallowed) this.onLetterSwallowed(continued);
      this.swallowing.push({
        character,
        slot: this.timeAttackCommittedCount + this.timeAttackUnscored().length + this.swallowing.length,
        travel: 0,
        passed: 0,
      });
      this.refreshCanPurge();
    }

    win(line) {
      this.hasWon = true;
      this.desiredHeading = null;
      this.canBoost = false;
      this.canBrake = false;
      this.boostUntil = 0;
      this.brakeUntil = 0;
      this.epitaph = line;
      this.beginFireworks(this.lastTimestamp || 0);
      this.beginVictoryParade();
    }

    winClassic() {
      if (this.hasWon || this.isDead) return;
      this.pendingClassicClearGlow = true;
      this.body.forEach((letter) => {
        if (letter.departure == null && !letter.isPurging) letter.wordGlow = 0.001;
      });
      this.win("The field is thine! Not a letter left unclaimed.");
    }

    winTimeAttack() {
      if (this.hasWon || this.isDead) return;
      this.win(pick(WIN_LINES));
    }

    beginVictoryParade() {
      this.victoryParadeActive = true;
      this.timeScale = 1;
      this.speed = this.cruiseSpeed;
      this.victoryTravel = 0;
      this.victoryBaseHeading = this.heading;
      this.rebuildBody();
      this.spaceLetters();
    }

    beginFireworks(now) {
      this.fireworkCubes = [];
      this.fireworkLetterIndex = 0;
      this.spawnFireworkBurst();
      this.nextFireworkAt = now + 1;
    }

    advanceFireworks(step, now) {
      if (now >= this.nextFireworkAt) {
        this.spawnFireworkBurst();
        this.nextFireworkAt = now + 1;
      }
      const drag = Math.max(0, 1 - 0.9 * step);
      const gravity = 160 * step;
      for (const cube of this.fireworkCubes) {
        cube.age += step;
        cube.position.x += cube.velocity.x * step;
        cube.position.y += cube.velocity.y * step;
        cube.velocity.x *= drag;
        cube.velocity.y = cube.velocity.y * drag + gravity;
        cube.angle += cube.spin * step;
      }
      this.fireworkCubes = this.fireworkCubes.filter((c) => c.age < c.life);
    }

    spawnFireworkBurst() {
      const letters = this.body.filter((l) => l.departure == null).map((l) => l.character);
      const source = letters.length ? letters : this.word.length ? this.word : (this.wordsScored.at(-1) || "s").split("");
      const letter = source[this.fireworkLetterIndex % source.length];
      this.fireworkLetterIndex += 1;
      const origin = {
        x: this.camera.x + rand(28, this.viewport.w - 28),
        y: this.camera.y + rand(64, this.viewport.h - 64),
      };
      const count = 8 + ((Math.random() * 5) | 0);
      for (let i = 0; i < count; i++) {
        const theta = rand(0, TAU);
        const speed = rand(70, 150);
        this.fireworkCubes.push({
          character: letter,
          position: { ...origin },
          velocity: { x: Math.cos(theta) * speed, y: Math.sin(theta) * speed },
          angle: rand(-0.35, 0.35),
          spin: rand(-4, 4),
          size: rand(16, 22),
          age: 0,
          life: 1,
        });
      }
      if (this.onFireworkBurst) this.onFireworkBurst();
    }

    advanceVictoryParade(step) {
      const wavelength = 420;
      const swing = 0.55;
      this.victoryTravel += this.speed * step;
      this.heading = this.victoryBaseHeading + swing * Math.sin((TAU * this.victoryTravel) / wavelength);
      const dx = this.head.x - this.worldCenter.x;
      const dy = this.head.y - this.worldCenter.y;
      const dist = hypot(dx, dy);
      const limit = this.worldRadius - 180;
      if (dist > limit) this.heading = Math.atan2(-dy, -dx);
      this.head.x += Math.cos(this.heading) * this.speed * step;
      this.head.y += Math.sin(this.heading) * this.speed * step;
      this.updateCamera();
      this.updateTrail(this.head);
    }

    rebuildBody() {
      this.bodyLength = this.body.reduce((sum, letter) => sum + letter.width + this.tracking, 0) * this.liveGlyphScale;
    }

    drawnScale(letter) {
      const swallow = Math.sin(PI * letter.bulge);
      const purge = Math.sin(PI * letter.purgePulse);
      const celebrate = Math.sin(PI * letter.wordGlow);
      const swell = 1 + this.swallowBulge * Math.max(swallow, purge, celebrate * 0.55);
      return swell * easeOut(letter.emergence) * this.liveGlyphScale;
    }

    extraTrackingAtBend(offset) {
      const half = this.bendHeadingWindow / 2;
      const behind = this.headingAt(Math.max(0, offset - half));
      const ahead = this.headingAt(offset + half);
      if (behind == null || ahead == null) return 0;
      const turn = Math.abs(normAngle(ahead - behind));
      const amount = Math.min(turn / (PI / 2), 1);
      return this.bendExtraTracking * amount * amount;
    }

    spaceLetters() {
      if (!this.body.length) return;
      this.body[0].offset = this.body[0].width / 2;
      let edge = this.body[0].offset + (this.body[0].width * this.drawnScale(this.body[0])) / 2;
      for (let i = 1; i < this.body.length; i++) {
        const half = (this.body[i].width * this.drawnScale(this.body[i])) / 2;
        const place = edge + this.tracking + this.extraTrackingAtBend(edge) + half;
        edge = place + half;
        const shove = this.body[i].departure != null ? this.departureSlide * easeOut(this.body[i].departure) : 0;
        this.body[i].offset = place + shove;
      }
    }

    sortKey(letter) {
      if (letter.slot == null) {
        return this.mode === "timeAttack" || this.mode === "classic"
          ? this.timeAttackCommittedCount + this.timeAttackSlotCeiling
          : this.word.length;
      }
      return letter.slot;
    }

    restingPlace(swallowed) {
      if (this.mode === "timeAttack" || this.mode === "classic") return Math.max(this.body.length, 1);
      const key = swallowed.slot == null ? this.word.length : swallowed.slot;
      const place = this.body.findIndex((letter) => this.sortKey(letter) >= key);
      return Math.max(place === -1 ? this.body.length : place, 1);
    }

    matchOf(index) {
      if (this.mode === "timeAttack" || this.mode === "classic") return 1;
      const slot = this.body[index].slot;
      if (slot == null) return 0.3;
      const placesAhead = this.body.filter((letter) => this.sortKey(letter) < slot).length;
      return slot === placesAhead ? 1 : 0.7;
    }

    advanceChain(step) {
      if (!this.body.length) return;
      this.performPendingTimeAttackPurge();
      for (const letter of this.body) {
        letter.bulge = Math.min(1, letter.bulge + step / this.swallowBulgeDuration);
        letter.emergence = Math.min(1, letter.emergence + step / this.emergenceDuration);
        letter.purgePulse = Math.min(1, letter.purgePulse + step / this.purgeBulgeDuration);
      }
      this.advanceSwallows(step);
      this.releaseDepartures(step);
      this.advancePurge();
      this.fadeLetters(step);
      this.advanceWordGlow(step);
      this.spaceLetters();
      this.refreshCanPurge();
      this.refreshDisplayedChain();
    }

    advanceSwallows(step) {
      if (!this.swallowing.length) return;
      const handoff = 0.5 + this.swallowScaleDownHandoff * 0.5;
      let didArrive = false;
      let i = 0;
      while (i < this.swallowing.length) {
        const place = this.restingPlace(this.swallowing[i]);
        if (this.swallowing[i].passed === 0 && this.body.length) {
          this.body[0].bulge = 0;
          this.swallowing[i].passed = 1;
        }
        while (this.swallowing[i].passed < place) {
          const passed = this.swallowing[i].passed;
          if (passed < 1 || passed >= this.body.length) break;
          if (this.body[passed - 1].bulge < handoff) break;
          this.body[passed].bulge = 0;
          this.swallowing[i].passed += 1;
        }
        this.swallowing[i].travel = this.swallowing[i].passed;
        const last = place - 1;
        const previousReady = last < 0 || this.body[last].bulge >= handoff;
        if (this.swallowing[i].passed >= place && previousReady) {
          this.settle(this.swallowing.splice(i, 1)[0], place);
          didArrive = true;
        } else i += 1;
      }
      if (didArrive) {
        this.rebuildBody();
        if (this.mode === "timeAttack" && !this.swallowing.length) this.scanTimeAttackWords();
      }
    }

    settle(letter, place) {
      if (place < 1 || place > this.body.length) return;
      this.body.splice(place, 0, {
        character: letter.character,
        slot: letter.slot,
        width: this.widthOf(letter.character),
        offset: this.body[place - 1].offset,
        bulge: 0,
        emergence: 0,
        opacity: 1,
        opacityHold: this.opacityHoldDuration,
        departure: null,
        isPurging: false,
        purgePulse: 1,
        wordGlow: 0,
      });
      for (const swallowed of this.swallowing) {
        if (swallowed.passed >= place) {
          swallowed.passed += 1;
          swallowed.travel += 1;
        }
      }
      if (this.purgeWaveIndex != null && place <= this.purgeWaveIndex) this.purgeWaveIndex += 1;
      if (letter.slot != null && this.mode === "dailyWord") this.shoveOutJunk();
    }

    shoveOutJunk() {
      for (let i = this.body.length - 1; i >= 0; i--) {
        if (this.body[i].slot == null && this.body[i].departure == null && !this.body[i].isPurging) {
          this.body[i].departure = 0;
          return;
        }
      }
    }

    releaseDepartures(step) {
      let didLeave = false;
      for (let i = this.body.length - 1; i >= 0; i--) {
        if (this.body[i].departure == null) continue;
        const moved = this.body[i].departure + step / this.departureDuration;
        if (moved < 1) {
          this.body[i].departure = moved;
          continue;
        }
        this.spit(this.body[i], i);
        this.body.splice(i, 1);
        didLeave = true;
      }
      if (!didLeave) return;
      for (const swallowed of this.swallowing) {
        swallowed.passed = Math.min(swallowed.passed, this.body.length);
        swallowed.travel = swallowed.passed;
      }
      this.rebuildBody();
    }

    spit(letter, index) {
      const exit = this.glyphs[index] || this.glyphs.at(-1);
      if (!exit) return;
      this.floaters.push(this.makePurgedFloater(letter.character, exit, this.spitSpeed));
    }

    firstPurgeableIndex() {
      if (this.mode === "timeAttack") return this.timeAttackBodyPurgeIndex();
      for (let i = this.body.length - 1; i >= 0; i--) {
        if (this.body[i].slot == null && this.body[i].departure == null && !this.body[i].isPurging) return i;
      }
      return null;
    }

    timeAttackBodyPurgeIndex() {
      const staying = [];
      this.body.forEach((letter, i) => {
        if (letter.departure == null && !letter.isPurging) staying.push(i);
      });
      if (staying.length <= this.timeAttackCommittedCount + 1) return null;
      return staying.at(-1);
    }

    canPurgeTimeAttackMistake() {
      if (this.timeAttackBodyPurgeIndex() != null) return true;
      if (!this.swallowing.length) return false;
      return this.timeAttackSequence().length + this.swallowing.length > this.timeAttackCommittedCount + 1;
    }

    tryPurge() {
      if (this.mode === "classic") return false;
      if (this.isDead || this.hasWon || this.isTimeUp) return false;
      if (this.purgeWaveIndex != null) return false;
      if (this.mode === "timeAttack") {
        if (this.pendingTimeAttackPurge || !this.canPurgeTimeAttackMistake()) return false;
        this.pendingTimeAttackPurge = true;
        this.refreshCanPurge();
        return true;
      }
      const target = this.firstPurgeableIndex();
      if (target == null) return false;
      this.body[target].isPurging = true;
      const start = Math.min((this.body.length / 2) | 0, target);
      this.body[start].purgePulse = 0;
      this.purgeWaveIndex = start;
      this.refreshCanPurge();
      return true;
    }

    performPendingTimeAttackPurge() {
      if (!this.pendingTimeAttackPurge) return;
      this.pendingTimeAttackPurge = false;
      const target = this.timeAttackBodyPurgeIndex();
      if (target != null && target > this.timeAttackCommittedCount) {
        this.finishPurge(target);
        return;
      }
      if (this.swallowing.length && this.canPurgeTimeAttackMistake()) {
        const removed = this.swallowing.pop();
        if (this.body.length) this.body[0].bulge = 1;
        this.rebuildBody();
        const exit = this.glyphs.at(-1) || this.glyphs[0];
        if (exit) this.floaters.push(this.makePurgedFloater(removed.character, exit));
        this.refreshCanPurge();
        this.retargetTimeAttackBranches();
        this.refreshNearbyFloaterLetters();
        this.refreshDisplayedChain();
      } else this.refreshCanPurge();
    }

    advancePurge() {
      if (this.purgeWaveIndex == null) return;
      let target = -1;
      for (let i = this.body.length - 1; i >= 0; i--) if (this.body[i].isPurging) { target = i; break; }
      if (target < 0) {
        this.purgeWaveIndex = null;
        this.refreshCanPurge();
        return;
      }
      let wave = clamp(this.purgeWaveIndex, 0, target);
      const handoff = 0.5 + this.swallowScaleDownHandoff * 0.5;
      while (wave < target) {
        if (this.body[wave].purgePulse < handoff) break;
        wave += 1;
        this.body[wave].purgePulse = 0;
      }
      this.purgeWaveIndex = wave;
      if (wave >= target && this.body[target].purgePulse >= 0.95) this.finishPurge(target);
    }

    finishPurge(index) {
      const letter = this.body[index];
      const exit = this.glyphs[index] || this.glyphs.at(-1);
      if (exit) this.floaters.push(this.makePurgedFloater(letter.character, exit));
      this.body.splice(index, 1);
      for (const swallowed of this.swallowing) {
        swallowed.passed = Math.min(swallowed.passed, this.body.length);
        swallowed.travel = swallowed.passed;
      }
      this.rebuildBody();
      this.purgeWaveIndex = null;
      this.refreshCanPurge();
      if (this.mode === "timeAttack") {
        this.retargetTimeAttackBranches();
        this.refreshNearbyFloaterLetters();
        this.refreshDisplayedChain();
      }
    }

    makePurgedFloater(character, exit, speed) {
      const spit = speed ?? this.purgeSpitSpeed;
      const grace = this.mode === "timeAttack" ? this.timeAttackPurgeGrace : this.purgeSwallowGrace;
      const floater = this.makeFloater(exit.position, character, this.fontSize);
      floater.velocity = { x: Math.cos(exit.angle) * spit, y: Math.sin(exit.angle) * spit };
      floater.swallowGrace = grace;
      floater.opacity = this.mode === "dailyWord" ? 0.3 : 0.7;
      this.bounceOffRim(floater);
      return floater;
    }

    refreshCanPurge() {
      let purgeable = false;
      if (this.mode === "timeAttack") purgeable = this.canPurgeTimeAttackMistake();
      else if (this.mode === "dailyWord") purgeable = this.firstPurgeableIndex() != null;
      this.canPurge =
        !this.isDead &&
        !this.hasWon &&
        !this.isTimeUp &&
        purgeable &&
        this.purgeWaveIndex == null &&
        !this.pendingTimeAttackPurge;
    }

    fadeLetters(step) {
      const most = step / this.opacityFadeDuration;
      for (let index = 0; index < this.body.length; index++) {
        const letter = this.body[index];
        if (letter.emergence < 1) continue;
        if (letter.opacityHold > 0) {
          letter.opacityHold = Math.max(0, letter.opacityHold - step);
          continue;
        }
        const target = letter.departure == null ? this.matchOf(index) : 1;
        letter.opacity += clamp(target - letter.opacity, -most, most);
      }
    }

    advanceWordGlow(step) {
      if (this.pendingTimeAttackWordLength == null && !this.pendingClassicClearGlow) return;
      let still = false;
      for (const letter of this.body) {
        if (letter.wordGlow > 0 && letter.wordGlow < 1) {
          letter.wordGlow = Math.min(1, letter.wordGlow + step / this.wordGlowDuration);
          if (letter.wordGlow < 1) still = true;
        }
      }
      if (still) return;
      if (this.pendingClassicClearGlow) {
        this.pendingClassicClearGlow = false;
        this.body.forEach((l) => {
          if (l.wordGlow >= 1) l.wordGlow = 0;
        });
        return;
      }
      if (this.pendingTimeAttackWordLength != null) {
        this.pendingTimeAttackWordLength = null;
        this.body.forEach((l) => {
          if (l.wordGlow >= 1) l.wordGlow = 0;
        });
        this.scanTimeAttackWords();
      }
    }

    refreshDisplayedChain() {
      if (this.mode === "timeAttack") this.chainLetters = this.timeAttackSequence();
    }

    revealNextLetterFromHint() {
      if (this.mode !== "dailyWord" || this.isDead || this.hasWon) return null;
      const slot = this.word.findIndex((_, i) => !this.revealedSlots.has(i));
      if (slot < 0) return null;
      this.letterHintsUsed += 1;
      const character = this.word[slot];
      this.swallow(character);
      return character;
    }

    scanTimeAttackWords() {
      if (this.mode !== "timeAttack" || this.swallowing.length || this.isDead || this.hasWon || this.isTimeUp) return;
      if (this.pendingTimeAttackWordLength != null) return;
      const letters = this.timeAttackUnscored();
      const minLen = MODE.timeAttack.minLen;
      if (letters.length < minLen) {
        this.retargetTimeAttackBranches();
        return;
      }
      for (let start = 0; start <= letters.length - minLen; start++) {
        const slice = letters.slice(start);
        const maxLen = Math.min(MODE.timeAttack.maxLen, slice.length);
        for (let length = minLen; length <= maxLen; length++) {
          const text = slice.slice(0, length).join("");
          if (this.lexicon.isPlayable(text, minLen, MODE.timeAttack.maxLen)) {
            this.lockTimeAttackWord(length, start, text);
            return;
          }
        }
      }
      this.retargetTimeAttackBranches();
    }

    lockTimeAttackWord(length, startOffset, text) {
      let skipped = 0;
      let marked = 0;
      const glowFrom = this.timeAttackCommittedCount + startOffset;
      for (const letter of this.body) {
        if (letter.departure != null || letter.isPurging) continue;
        if (skipped < glowFrom) {
          skipped += 1;
          continue;
        }
        letter.wordGlow = 0.001;
        marked += 1;
        if (marked === length) break;
      }
      this.pendingTimeAttackWordLength = length;
      this.timeAttackCommittedCount += startOffset + length - 1;
      this.wordsScored.push(text);
      if (this.onWordScored) this.onWordScored(text);
      this.refreshCanPurge();
      this.retargetTimeAttackBranches();
      this.refreshNearbyFloaterLetters();
      this.refreshDisplayedChain();
      if (this.wordsScored.length >= MODE.timeAttack.wordGoal) this.winTimeAttack();
    }

    retargetTimeAttackBranches() {
      if (this.mode !== "timeAttack") return;
      const prefix = this.timeAttackPrefix().join("");
      if (prefix === this.lastMixPrefix) return;
      this.lastMixPrefix = prefix;
      this.timeAttackIntendedLetters = this.lexicon.nextLetters(prefix);
      if (!this.timeAttackIntendedLetters.length) this.timeAttackIntendedLetters = this.lexicon.nextLetters("");
      this.mixGeneration += 1;
    }

    randomWorldPoint() {
      const limit = this.worldRadius - 80;
      const bearing = rand(0, TAU);
      const distance = Math.sqrt(Math.random()) * limit;
      return {
        x: this.worldCenter.x + Math.cos(bearing) * distance,
        y: this.worldCenter.y + Math.sin(bearing) * distance,
      };
    }

    randomDrift() {
      const bearing = rand(0, TAU);
      const speed = rand(16, 52);
      return { x: Math.cos(bearing) * speed, y: Math.sin(bearing) * speed };
    }

    randomFloaterTilt() {
      const magnitude = rand(this.floaterMinTilt, this.floaterMaxTilt);
      return Math.random() < 0.5 ? magnitude : -magnitude;
    }

    makeFloater(position, character, fontSize) {
      const size = fontSize ?? rand(this.floaterMinSize, this.floaterMaxSize);
      return {
        character: character ?? pick(ALPHABET),
        position: { x: position.x, y: position.y },
        velocity: this.randomDrift(),
        angle: this.randomFloaterTilt(),
        spin: rand(-this.floaterDriftSpin, this.floaterDriftSpin),
        fontSize: size,
        radius: this.radius(size),
        isDebris: false,
        isCollected: false,
        swallowGrace: 0,
        opacity: 1,
        ingest: 0,
        ingestOrigin: { x: 0, y: 0 },
        visualScale: 1,
        mixedForPrefixLength: null,
        mixedGeneration: null,
        seenByCamera: false,
        life: Infinity,
      };
    }

    hexSites(bounds, spacing, jitter) {
      const sites = [];
      const rowHeight = spacing * Math.sqrt(3) / 2;
      const rows = Math.ceil(bounds.h / rowHeight) + 2;
      const cols = Math.ceil(bounds.w / spacing) + 2;
      for (let row = 0; row <= rows; row++) {
        const y = bounds.y + row * rowHeight;
        const xShift = row % 2 ? spacing / 2 : 0;
        for (let col = 0; col <= cols; col++) {
          sites.push({
            x: bounds.x + col * spacing + xShift + rand(-jitter, jitter),
            y: y + rand(-jitter, jitter),
          });
        }
      }
      return sites;
    }

    openingKeepout(point) {
      const limit = this.radius(this.fontSize) + this.radius(this.floaterMaxSize) + this.floaterGap + this.openingPathClearance;
      const points = this.glyphs.length ? this.glyphs.map((g) => g.position) : [this.head];
      const reach = hypot(this.viewport.w, this.viewport.h);
      const segments = [];
      for (let i = 0; i < points.length - 1; i++) segments.push([points[i], points[i + 1]]);
      segments.push([
        this.head,
        { x: this.head.x + Math.cos(this.heading) * reach, y: this.head.y + Math.sin(this.heading) * reach },
      ]);
      return segments.some(([a, b]) => this.distToSegment(point, a, b) < limit);
    }

    distToSegment(p, a, b) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len2 = dx * dx + dy * dy;
      const t = len2 ? clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / len2, 0, 1) : 0;
      return hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
    }

    spawnFloaters() {
      const limit = this.worldRadius - 80;
      const spacing = this.packedFloaterSpacing() * 0.98;
      const sites = this.hexSites(
        { x: this.worldCenter.x - limit, y: this.worldCenter.y - limit, w: limit * 2, h: limit * 2 },
        spacing,
        spacing * 0.2
      ).filter((p) => hypot(p.x - this.worldCenter.x, p.y - this.worldCenter.y) <= limit);
      const picked = shuffle(sites).slice(0, this.fieldLetterCount());
      this.floaters = picked.map((p) => this.makeFloater(p));
    }

    populateOpeningView() {
      const view = { x: this.camera.x, y: this.camera.y, w: this.viewport.w, h: this.viewport.h };
      const spacing = this.dailyOpeningViewSpacing;
      const sites = this.hexSites(
        { x: view.x + 28, y: view.y + 28, w: view.w - 56, h: view.h - 56 },
        spacing,
        spacing * 0.16
      ).filter((site) => {
        if (this.openingKeepout(site)) return false;
        const toEdge = Math.min(site.x - view.x, view.x + view.w - site.x, site.y - view.y, view.y + view.h - site.y);
        return toEdge <= this.openingEdgeBand;
      });
      let donor = 0;
      for (const site of sites) {
        while (donor < this.floaters.length && this.inView(this.floaters[donor].position, 80)) donor += 1;
        if (donor >= this.floaters.length) {
          this.floaters.push(this.makeFloater(site));
        } else {
          this.floaters[donor].position = { ...site };
          donor += 1;
        }
      }
    }

    spawnTimeAttackOpeningField() {
      const view = { x: this.camera.x, y: this.camera.y, w: this.viewport.w, h: this.viewport.h };
      const spacing = this.timeAttackOpeningViewSpacing;
      const sites = this.hexSites(
        { x: view.x + 28, y: view.y + 28, w: view.w - 56, h: view.h - 56 },
        spacing,
        spacing * 0.16
      ).filter((site) => {
        if (this.openingKeepout(site)) return false;
        const toEdge = Math.min(site.x - view.x, view.x + view.w - site.x, site.y - view.y, view.y + view.h - site.y);
        return toEdge <= this.openingEdgeBand;
      });
      this.floaters = sites.map((p) => this.makeFloater(p));
      this.retargetTimeAttackBranches();
    }

    spawnClassicField() {
      const spacing = this.classicOpeningViewSpacing;
      let radius = Math.max(hypot(this.viewport.w, this.viewport.h), 420);
      let sites = [];
      for (let i = 0; i < 6; i++) {
        sites = this.hexSites(
          { x: this.worldCenter.x - radius, y: this.worldCenter.y - radius, w: radius * 2, h: radius * 2 },
          spacing,
          spacing * 0.1
        ).filter(
          (site) =>
            hypot(site.x - this.worldCenter.x, site.y - this.worldCenter.y) <= radius - 80 &&
            !this.openingKeepout(site)
        );
        if (sites.length >= this.classicLetterGoal) break;
        radius *= 1.12;
      }
      sites.sort(
        (a, b) =>
          hypot(a.x - this.worldCenter.x, a.y - this.worldCenter.y) -
          hypot(b.x - this.worldCenter.x, b.y - this.worldCenter.y)
      );
      this.floaters = sites.slice(0, this.classicLetterGoal).map((p) => this.makeFloater(p));
      this.classicLetterQuota = this.floaters.length;
      this.classicLettersRemaining = this.classicLetterQuota;
    }

    maintainClassicLocalField() {
      // leftover letters stay where they are; the finite pool is the point of Classic
    }

    fillTimeAttackFieldIfNeeded() {
      if (this.floaters.length >= this.timeAttackFloaterCount) return;
      const add = Math.min(80, this.timeAttackFloaterCount - this.floaters.length);
      let added = 0;
      let attempts = 0;
      while (added < add && attempts < add * 10) {
        attempts += 1;
        const point = this.randomWorldPoint();
        if (this.inView(point, this.floaterMaxSize)) continue;
        this.floaters.push(this.makeFloater(point));
        added += 1;
      }
    }

    inView(point, pad = 0) {
      return (
        point.x >= this.camera.x - pad &&
        point.y >= this.camera.y - pad &&
        point.x <= this.camera.x + this.viewport.w + pad &&
        point.y <= this.camera.y + this.viewport.h + pad
      );
    }

    clampFloaterTilt(floater) {
      const sign = floater.angle >= 0 ? 1 : -1;
      let magnitude = Math.abs(floater.angle);
      if (magnitude > this.floaterMaxTilt) {
        magnitude = this.floaterMaxTilt;
        if (floater.spin * sign > 0) floater.spin = -floater.spin;
      } else if (magnitude < this.floaterMinTilt) {
        magnitude = this.floaterMinTilt;
        if (floater.spin * sign < 0) floater.spin = -floater.spin;
      }
      floater.angle = sign * magnitude;
    }

    bounceOffRim(floater) {
      const limit = this.worldRadius - this.edgeInset - floater.radius;
      const dx = floater.position.x - this.worldCenter.x;
      const dy = floater.position.y - this.worldCenter.y;
      const distance = hypot(dx, dy);
      if (distance <= limit || distance < 0.0001) return;
      const nx = dx / distance;
      const ny = dy / distance;
      floater.position.x = this.worldCenter.x + nx * limit;
      floater.position.y = this.worldCenter.y + ny * limit;
      const along = floater.velocity.x * nx + floater.velocity.y * ny;
      if (along > 0) {
        floater.velocity.x -= (1 + this.floaterRestitution) * along * nx;
        floater.velocity.y -= (1 + this.floaterRestitution) * along * ny;
      }
    }

    refreshActiveFloaters() {
      this.activeFloaters = [];
      for (let i = 0; i < this.floaters.length; i++) {
        const floater = this.floaters[i];
        if (floater.isCollected) continue;
        if (!this.inView(floater.position, this.floaterActiveMargin)) continue;
        this.activeFloaters.push(i);
      }
    }

    updateFloaters(step) {
      for (const floater of this.floaters) {
        if (floater.swallowGrace > 0) {
          floater.swallowGrace = Math.max(0, floater.swallowGrace - step);
          if (this.mode === "dailyWord") {
            const recovered = 1 - floater.swallowGrace / this.purgeSwallowGrace;
            floater.opacity = 0.3 + 0.7 * clamp(recovered, 0, 1);
          }
        }
      }
      this.refreshActiveFloaters();
      const decay = Math.exp(-this.floaterDrag * step);
      for (const index of this.activeFloaters) {
        const floater = this.floaters[index];
        if (floater.ingest > 0) continue;
        floater.position.x += floater.velocity.x * step;
        floater.position.y += floater.velocity.y * step;
        floater.angle += floater.spin * step;
        this.clampFloaterTilt(floater);
        const speed = hypot(floater.velocity.x, floater.velocity.y);
        if (speed > this.floaterDriftSpeed) {
          const scale = (this.floaterDriftSpeed + (speed - this.floaterDriftSpeed) * decay) / speed;
          floater.velocity.x *= scale;
          floater.velocity.y *= scale;
        }
        this.bounceOffRim(floater);
        if (this.inView(floater.position)) floater.seenByCamera = true;
      }
      if (this.victoryParadeActive) return;
      this.swallowFloaters();
      this.shoulderFloatersAside();
      this.resolveFloaterCollisions();
      this.refreshNearbyFloaterLetters();
    }

    swallowFloaters() {
      if (this.spawnProtect > 0 || this.isDead || this.hasWon || this.isTimeUp) return;
      const mouth = this.glyphs[0] ? this.glyphs[0].position : this.head;
      const mouthRadius = this.radius(this.fontSize) + this.floaterGap + this.mouthReach;
      const capacity = this.mode === "dailyWord" ? this.word.length : this.timeAttackSlotCeiling;
      const eaten = [];
      for (const index of this.activeFloaters) {
        const floater = this.floaters[index];
        if (floater.isDebris || floater.isCollected || floater.ingest > 0 || floater.swallowGrace > 0) continue;
        const dx = floater.position.x - mouth.x;
        const dy = floater.position.y - mouth.y;
        const minimum = mouthRadius + floater.radius;
        const squared = dx * dx + dy * dy;
        if (squared < minimum * minimum) eaten.push({ index, squared });
      }
      eaten.sort((a, b) => a.squared - b.squared);
      let reserved = this.floaters.filter((f) => f.ingest > 0).length;
      for (const morsel of eaten) {
        if (this.hasWon || this.isDead) break;
        if (this.body.length + this.swallowing.length + reserved >= capacity) break;
        const floater = this.floaters[morsel.index];
        floater.ingest = 0.0001;
        floater.ingestOrigin = { ...floater.position };
        floater.velocity = { x: 0, y: 0 };
        reserved += 1;
        if (this.onLetterEaten) this.onLetterEaten();
      }
    }

    advanceIngests(step) {
      const mouth = this.glyphs[0] ? this.glyphs[0].position : this.head;
      const finished = [];
      for (const index of this.activeFloaters) {
        const floater = this.floaters[index];
        if (!(floater.ingest > 0)) continue;
        floater.ingest = Math.min(1, floater.ingest + step / this.ingestDuration);
        const pull = floater.ingest * floater.ingest * floater.ingest;
        floater.position.x = floater.ingestOrigin.x + (mouth.x - floater.ingestOrigin.x) * pull;
        floater.position.y = floater.ingestOrigin.y + (mouth.y - floater.ingestOrigin.y) * pull;
        floater.visualScale = 1 - 0.92 * pull;
        if (floater.ingest >= 1) finished.push(index);
      }
      for (const index of finished) this.finishIngest(index);
    }

    finishIngest(index) {
      const floater = this.floaters[index];
      this.swallow(floater.character);
      if (this.isDead) return;
      if (this.mode === "classic") {
        floater.isCollected = true;
        floater.ingest = 0;
        floater.visualScale = 1;
      } else this.recycle(index);
    }

    cancelIngests() {
      for (const floater of this.floaters) {
        if (floater.ingest > 0) {
          floater.ingest = 0;
          floater.visualScale = 1;
          if (!floater.velocity.x && !floater.velocity.y) floater.velocity = this.randomDrift();
        }
      }
    }

    recycle(index) {
      const floater = this.floaters[index];
      if (floater.isDebris) return;
      let best = null;
      let bestClearance = -1;
      for (let i = 0; i < 24; i++) {
        const candidate = this.randomWorldPoint();
        if (this.inView(candidate, this.floaterActiveMargin)) continue;
        best = candidate;
        bestClearance = 1;
        break;
      }
      floater.position = best || this.randomWorldPoint();
      floater.velocity = this.randomDrift();
      floater.character = pick(ALPHABET);
      floater.mixedForPrefixLength = null;
      floater.mixedGeneration = null;
      floater.swallowGrace = 0;
      floater.opacity = 1;
      floater.ingest = 0;
      floater.visualScale = 1;
      floater.seenByCamera = false;
      floater.isCollected = false;
    }

    shoulderFloatersAside() {
      if (this.glyphs.length < 2) return;
      const bodyRadius = this.radius(this.fontSize);
      for (const index of this.activeFloaters) {
        const floater = this.floaters[index];
        if (floater.swallowGrace > 0 || floater.isCollected || floater.ingest > 0) continue;
        for (let g = 1; g < this.glyphs.length; g++) {
          const glyph = this.glyphs[g];
          const dx = floater.position.x - glyph.position.x;
          const dy = floater.position.y - glyph.position.y;
          const minimum = bodyRadius + floater.radius + this.floaterGap;
          const squared = dx * dx + dy * dy;
          if (squared >= minimum * minimum) continue;
          const distance = Math.max(Math.sqrt(squared), 0.0001);
          const nx = dx / distance;
          const ny = dy / distance;
          const push = Math.min(minimum - distance, this.maxSeparationPerFrame);
          floater.position.x += nx * push;
          floater.position.y += ny * push;
        }
        this.bounceOffRim(floater);
      }
    }

    resolveFloaterCollisions() {
      const list = this.activeFloaters;
      for (let a = 0; a < list.length; a++) {
        for (let b = a + 1; b < list.length; b++) {
          const fa = this.floaters[list[a]];
          const fb = this.floaters[list[b]];
          if (fa.ingest > 0 || fb.ingest > 0) continue;
          const dx = fb.position.x - fa.position.x;
          const dy = fb.position.y - fa.position.y;
          const minimum = fa.radius + fb.radius + this.floaterGap;
          const squared = dx * dx + dy * dy;
          if (squared >= minimum * minimum || squared < 0.0001) continue;
          const distance = Math.sqrt(squared);
          const nx = dx / distance;
          const ny = dy / distance;
          const push = Math.min((minimum - distance) / 2, this.maxSeparationPerFrame);
          fa.position.x -= nx * push;
          fa.position.y -= ny * push;
          fb.position.x += nx * push;
          fb.position.y += ny * push;
        }
      }
    }

    refreshNearbyFloaterLetters(includingOnScreen = false) {
      if (this.mode === "classic") return;
      const prefixLength = this.sequentialPrefixLength();
      for (const index of this.activeFloaters) {
        const floater = this.floaters[index];
        if (floater.isDebris || floater.swallowGrace > 0 || floater.ingest > 0) continue;
        if (!includingOnScreen && (floater.seenByCamera || this.inView(floater.position, this.floaterMaxSize))) continue;
        this.stampFloaterMix(index, prefixLength);
      }
    }

    stampFloaterMix(index, prefixLength) {
      const floater = this.floaters[index];
      const needs =
        this.mode === "timeAttack"
          ? floater.mixedGeneration !== this.mixGeneration
          : floater.mixedForPrefixLength !== prefixLength;
      if (!needs) return;
      let intended = [];
      let decoys = [];
      if (this.mode === "timeAttack") intended = this.timeAttackIntendedLetters;
      else {
        const correct = prefixLength < this.word.length ? this.word[prefixLength] : null;
        intended = correct ? [correct] : [];
        decoys = this.lexicon.decoys(this.word.slice(0, prefixLength).join(""), correct);
      }
      floater.character = this.mixCharacter(intended, decoys);
      floater.mixedForPrefixLength = prefixLength;
      floater.mixedGeneration = this.mixGeneration;
    }

    mixCharacter(intended, decoys) {
      const roll = Math.random();
      const correctShare = this.mode === "timeAttack" ? this.timeAttackMixCorrectShare : this.baselineMixCorrectShare;
      const decoyShare = this.mode === "timeAttack" ? 0 : this.baselineMixDecoyShare;
      if (intended.length && roll < correctShare) return pick(intended);
      if (roll < correctShare + decoyShare && decoys.length) return pick(decoys);
      const blocked = new Set([...intended, ...decoys]);
      const noise = ALPHABET.filter((ch) => !blocked.has(ch));
      return pick(noise.length ? noise : ALPHABET);
    }

    headHitsBody() {
      if (this.glyphs.length <= 4) return false;
      const mouth = this.glyphs[0];
      const limit = this.radius(this.fontSize) * 1.55;
      const limit2 = limit * limit;
      for (let i = 4; i < this.glyphs.length; i++) {
        const dx = mouth.position.x - this.glyphs[i].position.x;
        const dy = mouth.position.y - this.glyphs[i].position.y;
        if (dx * dx + dy * dy < limit2) return true;
      }
      return false;
    }

    fillTrailBehindHead() {
      this.rebuildBody();
      const length = this.bodyLength + 40;
      const wavelength = 280;
      const swing = 0.9;
      const points = [{ ...this.head }];
      const headings = [this.heading];
      let point = { ...this.head };
      let travelled = 0;
      while (travelled < length) {
        travelled += this.trailSampleSpacing;
        const angle = this.heading + swing * Math.sin((TAU * travelled) / wavelength);
        point = {
          x: point.x - Math.cos(angle) * this.trailSampleSpacing,
          y: point.y - Math.sin(angle) * this.trailSampleSpacing,
        };
        points.push(point);
        headings.push(angle);
      }
      this.trail = points.reverse();
      this.trailHeadings = headings.reverse();
      this.headingCache = [];
    }

    updateTrail(point) {
      if (!this.trail.length) {
        this.trail = [{ ...point }];
        this.trailHeadings = [this.heading];
        return;
      }
      const tip = this.trail.length - 1;
      if (tip === 0) {
        if (hypot(point.x - this.trail[0].x, point.y - this.trail[0].y) < this.trailSampleSpacing) {
          this.trail[0] = { ...point };
          this.trailHeadings[0] = this.heading;
        } else {
          this.trail.push({ ...point });
          this.trailHeadings.push(this.heading);
        }
        return;
      }
      const prev = this.trail[tip - 1];
      const committed = hypot(this.trail[tip].x - prev.x, this.trail[tip].y - prev.y);
      if (committed < this.trailSampleSpacing) {
        this.trail[tip] = { ...point };
        this.trailHeadings[tip] = this.heading;
      } else {
        this.trail.push({ ...point });
        this.trailHeadings.push(this.heading);
      }
      this.trimTrail();
    }

    trimTrail() {
      const keep = this.bodyLength + this.swallowing.length * (this.fontSize + this.tracking) + 120;
      let length = 0;
      let cut = 0;
      for (let i = this.trail.length - 1; i > 0; i--) {
        length += hypot(this.trail[i].x - this.trail[i - 1].x, this.trail[i].y - this.trail[i - 1].y);
        if (length > keep) {
          cut = i - 1;
          break;
        }
      }
      if (cut > 0) {
        this.trail.splice(0, cut);
        this.trailHeadings.splice(0, cut);
      }
    }

    rebuildHeadingCache() {
      this.headingCache = [];
      if (this.trail.length < 2) return;
      let nextSample = 0;
      let walked = 0;
      for (let i = this.trail.length - 1; i > 0; i--) {
        const near = this.trail[i];
        const far = this.trail[i - 1];
        const dx = near.x - far.x;
        const dy = near.y - far.y;
        const segment = hypot(dx, dy);
        if (segment <= 0.0001) continue;
        while (nextSample <= walked + segment) {
          const t = (nextSample - walked) / segment;
          this.headingCache.push(lerpAngle(this.trailHeadings[i], this.trailHeadings[i - 1], t));
          nextSample += this.headingCacheStep;
        }
        walked += segment;
      }
      if (!this.headingCache.length && this.trailHeadings.length) this.headingCache.push(this.trailHeadings.at(-1));
    }

    headingAt(offset) {
      if (!this.headingCache.length) this.rebuildHeadingCache();
      if (!this.headingCache.length) return null;
      const i = clamp((offset / this.headingCacheStep) | 0, 0, this.headingCache.length - 1);
      return this.headingCache[i];
    }

    layoutGlyphs() {
      if (this.trail.length < 2 || !this.body.length) return;
      const order = this.body.map((_, i) => i).sort((a, b) => this.body[a].offset - this.body[b].offset || a - b);
      const result = [];
      let index = this.trail.length - 1;
      let walked = 0;
      let cursor = 0;
      let forward = { x: Math.cos(this.heading), y: Math.sin(this.heading) };
      while (cursor < order.length && index > 0) {
        const near = this.trail[index];
        const far = this.trail[index - 1];
        const dx = near.x - far.x;
        const dy = near.y - far.y;
        const segment = hypot(dx, dy);
        if (segment > 0.0001) {
          forward = { x: dx / segment, y: dy / segment };
          while (cursor < order.length && this.body[order[cursor]].offset <= walked + segment) {
            const t = (this.body[order[cursor]].offset - walked) / segment;
            const travelAngle = lerpAngle(this.trailHeadings[index], this.trailHeadings[index - 1], t);
            result.push(this.glyphAt(order[cursor], { x: near.x - dx * t, y: near.y - dy * t }, travelAngle + PI));
            cursor += 1;
          }
          walked += segment;
        }
        index -= 1;
      }
      if (cursor < order.length) {
        const tail = this.trail[0];
        const travelAngle = this.trailHeadings[0] ?? Math.atan2(forward.y, forward.x);
        while (cursor < order.length) {
          const back = this.body[order[cursor]].offset - walked;
          result.push(
            this.glyphAt(
              order[cursor],
              { x: tail.x - forward.x * back, y: tail.y - forward.y * back },
              travelAngle + PI
            )
          );
          cursor += 1;
        }
      }
      this.glyphs = result;
    }

    glyphAt(index, position, angle) {
      const letter = this.body[index];
      return {
        character: letter.character,
        position,
        angle,
        opacity: letter.opacity,
        scale: this.drawnScale(letter),
        glow: Math.sin(PI * letter.wordGlow),
      };
    }
  }

  class Score {
    constructor() {
      this.reset(0);
    }
    reset(wordLength) {
      this.wordLength = wordLength;
      this.correct = 0;
      this.hints = 0;
      this.purges = 0;
      this.consecutiveCorrect = 0;
      this.consecutiveIncorrect = 0;
      this.streakBonus = 0;
      this.streakPenalty = 0;
      this.hadIncorrect = false;
      this.wordBonus = 0;
    }
    letter(isCorrect) {
      if (isCorrect) {
        this.correct += 1;
        this.consecutiveIncorrect = 0;
        this.consecutiveCorrect += 1;
        if (this.consecutiveCorrect >= 3) {
          this.streakBonus += 3;
          this.consecutiveCorrect = 0;
        }
      } else {
        this.hadIncorrect = true;
        this.consecutiveCorrect = 0;
        this.consecutiveIncorrect += 1;
        if (this.consecutiveIncorrect >= 3) {
          this.streakPenalty += 3;
          this.consecutiveIncorrect = 0;
        }
      }
    }
    total(didWin, mode) {
      if (mode === "classic") return Math.max(0, (didWin ? 50 : 0) - this.hints * 3);
      if (mode === "timeAttack") return Math.max(0, this.wordBonus + (didWin ? 20 : 0) - this.hints * 3);
      let total = this.correct * 10 + this.streakBonus - this.streakPenalty - this.hints * 3 - this.purges * 3;
      if (didWin && this.hints === 0 && this.purges === 0 && !this.hadIncorrect) {
        total += (this.wordLength * 10) / 2;
      }
      return Math.max(0, total);
    }
  }

  class GameAudio {
    constructor() {
      this.eatClips = ["E1", "E2", "E3", "E4", "E5", "E6", "E7.1"];
      this.eatIndex = 0;
      this.unlocked = false;
      this.bed = this.looping(this.url("Snakespare BG Loop", "aac"));
      this.lobby = this.looping(this.url("lobby", "aac"));
      document.body.append(this.bed, this.lobby);
    }

    url(name, ext, folder) {
      const dir = folder ? `${AUDIO_BASE}${folder}/` : AUDIO_BASE;
      return dir + encodeURI(`${name}.${ext}`);
    }

    looping(src) {
      const el = new Audio(src);
      el.loop = true;
      el.preload = "auto";
      el.volume = LOOP_VOLUME;
      el.setAttribute("playsinline", "");
      return el;
    }

    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      this.bed.load();
      this.lobby.load();
    }

    setRate(rate) {
      const clamped = Math.min(Math.max(rate, 0.5), 2);
      this.bed.playbackRate = clamped;
      try {
        this.bed.preservesPitch = false;
      } catch (_) {
        /* Safari uses webkitPreservesPitch; pitch-shift is best-effort. */
      }
      this.bed.webkitPreservesPitch = false;
    }

    playBed() {
      this.stopLobby();
      this.bed.currentTime = 0;
      this.bed.volume = LOOP_VOLUME;
      this.setRate(1);
      this.bed.play().catch(() => {});
    }

    resumeBed() {
      this.bed.volume = LOOP_VOLUME;
      if (this.bed.paused) this.bed.play().catch(() => {});
    }

    pauseBed() {
      this.bed.pause();
    }

    stopBed() {
      this.bed.pause();
      this.bed.currentTime = 0;
      this.setRate(1);
    }

    playLobby() {
      this.stopBed();
      this.lobby.volume = LOOP_VOLUME;
      if (this.lobby.paused) this.lobby.play().catch(() => {});
    }

    stopLobby() {
      this.lobby.pause();
      this.lobby.currentTime = 0;
    }

    pauseAll() {
      this.bed.pause();
      this.lobby.pause();
    }

    playEffect(name, ext = "aac") {
      this.playClip(this.url(name, ext));
    }

    playClick() {
      this.playEffect("Hint");
    }

    resetEatCycle() {
      this.eatIndex = 0;
    }

    playEat(classic) {
      if (classic) {
        this.playClip(this.url("eat_classic", "m4a", "Eating"));
        return;
      }
      const name = this.eatClips[this.eatIndex % this.eatClips.length];
      this.eatIndex += 1;
      this.playClip(this.url(name, "aac", "Eating"));
    }

    playClip(src) {
      const sfx = new Audio(src);
      sfx.play().catch(() => {});
    }
  }

  const puzzles = window.SNAKESPEARE_PUZZLES || [{ word: "lantern", hints: ["A handheld light."] }];
  const words = window.SNAKESPEARE_WORDS || ["cat", "dog", "the", "and", "play", "word", "snake"];
  const lexicon = new Lexicon(words);
  const bank = new WordBank(puzzles);
  const engine = new Engine(lexicon, new Measure());
  const score = new Score();
  const audio = new GameAudio();

  const canvas = document.getElementById("playfield");
  const ctx = canvas.getContext("2d");
  const hud = document.getElementById("hud");
  const start = document.getElementById("start");
  const pauseEl = document.getElementById("pause");
  const overEl = document.getElementById("over");
  const topMeter = document.getElementById("top-meter");
  const scoreLine = document.getElementById("score-line");
  const hintLine = document.getElementById("hint-line");
  const boostBtn = document.getElementById("boost-btn");
  const hintBtn = document.getElementById("hint-btn");
  const pauseBtn = document.getElementById("pause-btn");
  const purgeBtn = document.getElementById("purge-btn");

  let playing = false;
  let paused = false;
  let overlayOpen = false;
  let currentMode = "dailyWord";
  let currentPuzzle = null;
  let hintIndex = 0;
  const keys = new Set();
  let lastNow = 0;

  function isHeld(...names) {
    return names.some((name) => keys.has(name));
  }

  function headingFromKeys() {
    let x = 0;
    let y = 0;
    // Canvas +Y is down. W / ArrowUp must decrease Y so the snake swims toward the top of the screen.
    if (isHeld("ArrowLeft", "a", "A", "KeyA")) x -= 1;
    if (isHeld("ArrowRight", "d", "D", "KeyD")) x += 1;
    if (isHeld("ArrowUp", "w", "W", "KeyW")) y -= 1;
    if (isHeld("ArrowDown", "s", "S", "KeyS")) y += 1;
    if (!x && !y) return null;
    return Math.atan2(y, x);
  }

  function sizeCanvas() {
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }

  function startRun(mode) {
    currentMode = mode;
    currentPuzzle = mode === "dailyWord" ? bank.daily() : bank.next();
    const { w, h } = sizeCanvas();
    engine.configure(w, h, mode, currentPuzzle);
    score.reset(engine.word.length);
    engine.onLetterSwallowed = (ok) => score.letter(ok);
    engine.onWordScored = () => {
      score.wordBonus += 10;
    };
    engine.onLetterEaten = () => audio.playEat(engine.mode === "classic");
    engine.onFireworkBurst = () => audio.playEffect("win_fireworks");
    hintIndex = 0;
    hintLine.classList.add("hidden");
    engine.timeScale = 1;
    playing = true;
    paused = false;
    overlayOpen = false;
    start.classList.add("hidden");
    pauseEl.classList.add("hidden");
    overEl.classList.add("hidden");
    hud.classList.remove("hidden");
    lastNow = 0;
    audio.unlock();
    audio.resetEatCycle();
    audio.playEffect("gamestart", "m4a");
    audio.playBed();
  }

  function goHome() {
    playing = false;
    paused = false;
    overlayOpen = false;
    hud.classList.add("hidden");
    pauseEl.classList.add("hidden");
    overEl.classList.add("hidden");
    start.classList.remove("hidden");
    audio.stopBed();
    audio.playLobby();
    drawIdle();
  }

  function showOver() {
    overlayOpen = true;
    document.getElementById("epitaph").textContent = engine.epitaph || "";
    document.getElementById("over-score").textContent = `Score ${score.total(engine.hasWon, engine.mode)}`;
    overEl.classList.remove("hidden");
  }

  function drawIdle() {
    const { w, h } = sizeCanvas();
    ctx.fillStyle = CANVAS_COLOR;
    ctx.fillRect(0, 0, w, h);
  }

  function draw() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.fillStyle = CANVAS_COLOR;
    ctx.fillRect(0, 0, w, h);
    if (!playing) return;

    const cam = engine.camera;
    ctx.save();
    ctx.translate(-cam.x, -cam.y);

    const arena = {
      x: engine.worldCenter.x - engine.worldRadius,
      y: engine.worldCenter.y - engine.worldRadius,
      r: engine.worldRadius,
    };
    drawGrid(cam, w, h);
    drawWorldBounds(arena);
    drawFloaters();
    drawFireworks();
    drawGlyphs();
    ctx.restore();
  }

  function drawGrid(cam, w, h) {
    const spacing = 52;
    const r = 1.15;
    const cx = engine.worldCenter.x;
    const cy = engine.worldCenter.y;
    ctx.fillStyle = "rgba(255,255,255,0.32)";
    const startX = Math.floor((cam.x - spacing) / spacing) * spacing;
    const startY = Math.floor((cam.y - spacing) / spacing) * spacing;
    let row = Math.floor(startY / spacing);
    for (let y = startY; y <= cam.y + h + spacing; y += spacing, row++) {
      const offset = row % 2 ? spacing / 2 : 0;
      for (let x = startX + offset; x <= cam.x + w + spacing; x += spacing) {
        if (hypot(x - cx, y - cy) > engine.worldRadius) continue;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      }
    }
  }

  function drawWorldBounds(arena) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(engine.worldCenter.x, engine.worldCenter.y, arena.r, 0, TAU);
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawFloaters() {
    const cam = engine.camera;
    for (const floater of engine.floaters) {
      if (floater.isCollected) continue;
      if (!engine.inView(floater.position, 80)) continue;
      ctx.save();
      ctx.globalAlpha = floater.opacity * Math.min(1, floater.visualScale * 1.4);
      ctx.translate(floater.position.x, floater.position.y);
      ctx.rotate(floater.angle);
      ctx.scale(floater.visualScale, floater.visualScale);
      ctx.fillStyle = INK;
      ctx.font = `700 ${floater.fontSize}px ${FONT_NAME}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(floater.character, 0, 0);
      ctx.restore();
    }
  }

  function drawGlyphs() {
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    engine.glyphs.forEach((glyph) => {
      ctx.save();
      ctx.globalAlpha = glyph.opacity;
      ctx.translate(glyph.position.x, glyph.position.y);
      ctx.rotate(glyph.angle);
      ctx.scale(glyph.scale, glyph.scale);
      if (glyph.glow > 0.02) {
        ctx.shadowColor = "white";
        ctx.shadowBlur = 18 * glyph.glow;
      }
      ctx.font = `700 ${engine.fontSize}px ${FONT_NAME}`;
      ctx.fillText(glyph.character, 0, 0);
      ctx.restore();
    });
  }

  function drawFireworks() {
    for (const cube of engine.fireworkCubes) {
      const t = clamp(cube.age / cube.life, 0, 1);
      ctx.save();
      ctx.globalAlpha = 1 - t * t;
      ctx.translate(cube.position.x, cube.position.y);
      ctx.rotate(cube.angle);
      ctx.fillStyle = INK;
      ctx.font = `500 ${cube.size}px ${FONT_NAME}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(cube.character, 0, 0);
      ctx.restore();
    }
  }

  function updateHud() {
    boostBtn.classList.toggle("dim", !engine.canBoost);
    purgeBtn.classList.toggle("dim", !engine.canPurge);
    hintBtn.classList.toggle("dim", engine.mode === "classic");
    scoreLine.textContent = String(score.total(engine.hasWon, engine.mode) | 0);
    if (engine.mode === "classic") {
      const goal = Math.max(engine.classicLetterQuota, 1);
      const got = goal - engine.classicLettersRemaining;
      topMeter.textContent = `${got} / ${goal}`;
    } else if (engine.mode === "timeAttack") {
      const chain = engine.chainLetters.join(" ");
      topMeter.textContent = `${engine.timeRemainingSeconds}s · ${chain || engine.body[0]?.character || ""}`;
    } else {
      topMeter.textContent = engine.word
        .map((ch, i) => (engine.revealedSlots.has(i) ? ch : "_"))
        .join(" ");
    }
  }

  function loop(nowMs) {
    const now = nowMs / 1000;
    if (playing && !paused) {
      const steer = headingFromKeys();
      if (steer != null && !engine.hasWon && !engine.isDead) {
        engine.desiredHeading = steer;
      }
      engine.advance(now);
      if ((engine.isDead || engine.hasWon) && !overlayOpen) {
        if (engine.hasWon) {
          audio.playEffect("win");
          audio.setRate(BOOST_MUSIC_RATE);
        } else {
          audio.playEffect("die");
          audio.setRate(HINT_MUSIC_RATE);
        }
        showOver();
      } else if (!engine.isDead && !engine.hasWon) {
        syncMusicRate();
      }
    }
    draw();
    if (playing) updateHud();
    lastNow = now;
    requestAnimationFrame(loop);
  }

  function syncMusicRate() {
    if (!playing || paused) return;
    const now = engine.lastTimestamp || 0;
    if (engine.timeScale < 1 || now < engine.brakeUntil) audio.setRate(HINT_MUSIC_RATE);
    else if (now < engine.boostUntil) audio.setRate(BOOST_MUSIC_RATE);
    else audio.setRate(1);
  }

  function setPaused(next) {
    if (!playing || overlayOpen || paused === next) return;
    paused = next;
    pauseEl.classList.toggle("hidden", !paused);
    if (paused) {
      audio.playEffect("Pause Fx");
      audio.pauseBed();
    } else {
      audio.resumeBed();
      syncMusicRate();
    }
  }

  function toggleHint() {
    if (!playing || paused || engine.mode === "classic" || engine.isDead || engine.hasWon) return;
    audio.playEffect("Hint");
    if (engine.mode === "timeAttack") {
      const prefix = engine.timeAttackPrefix().join("");
      const next = engine.lexicon.nextLetters(prefix);
      hintLine.textContent = next.length
        ? `A letter that continues thy word: ${next.slice(0, 6).join(" · ")}`
        : "Purge a false letter, then begin again.";
      hintLine.classList.remove("hidden");
      score.hints += 1;
      engine.hintsUsed += 1;
      return;
    }
    if (hintIndex < 6 && engine.hints[hintIndex]) {
      hintLine.textContent = engine.hints[hintIndex];
      hintLine.classList.remove("hidden");
      hintIndex += 1;
      score.hints += 1;
      engine.hintsUsed += 1;
      engine.timeScale = 0.2;
      audio.setRate(HINT_MUSIC_RATE);
    } else {
      engine.revealNextLetterFromHint();
      score.hints += 1;
      hintLine.classList.add("hidden");
      engine.timeScale = 1;
    }
  }

  function clearHint() {
    hintLine.classList.add("hidden");
    if (!engine.isDead && !engine.hasWon) {
      engine.timeScale = 1;
      syncMusicRate();
    }
  }

  window.addEventListener("keydown", (event) => {
    const key = event.key;
    if (
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar"].includes(key) ||
      ["KeyW", "KeyA", "KeyS", "KeyD"].includes(event.code)
    ) {
      event.preventDefault();
    }
    keys.add(key);
    keys.add(event.code);
    audio.unlock();
    if (!playing && (key === "Enter" || key === " ")) {
      startRun("dailyWord");
      return;
    }
    if (!playing) {
      audio.playLobby();
      return;
    }
    if (key === "p" || key === "P" || key === "Escape") {
      setPaused(!paused);
      return;
    }
    if (paused || overlayOpen) return;
    if (key === "Shift" && engine.tryBoost()) audio.setRate(BOOST_MUSIC_RATE);
    if ((key === " " || key === "Spacebar" || key === "Control") && engine.tryBrake()) {
      audio.setRate(HINT_MUSIC_RATE);
    }
    if (key === "h" || key === "H") toggleHint();
    if (key === "q" || key === "Q") {
      if (engine.tryPurge()) {
        audio.playEffect("Purge");
        score.purges += 1;
      }
    }
    clearHintOnMove(key);
  });

  window.addEventListener("keyup", (event) => {
    keys.delete(event.key);
    keys.delete(event.code);
  });

  function clearHintOnMove(key) {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d", "W", "A", "S", "D"].includes(key)) {
      if (engine.mode === "dailyWord") clearHint();
    }
  }

  window.addEventListener("resize", () => {
    const { w, h } = sizeCanvas();
    if (playing) {
      engine.viewport = { w, h };
      engine.updateCamera();
    } else drawIdle();
  });

  start.querySelectorAll("[data-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      audio.playClick();
      startRun(btn.dataset.mode);
    });
  });
  boostBtn.addEventListener("click", () => {
    if (engine.tryBoost()) audio.setRate(BOOST_MUSIC_RATE);
  });
  hintBtn.addEventListener("click", toggleHint);
  purgeBtn.addEventListener("click", () => {
    if (engine.tryPurge()) {
      audio.playEffect("Purge");
      score.purges += 1;
    }
  });
  pauseBtn.addEventListener("click", () => setPaused(true));
  document.getElementById("resume-btn").addEventListener("click", () => {
    audio.playClick();
    setPaused(false);
  });
  document.getElementById("pause-home-btn").addEventListener("click", () => {
    audio.playClick();
    goHome();
  });
  document.getElementById("retry-btn").addEventListener("click", () => {
    audio.playClick();
    startRun(currentMode);
  });
  document.getElementById("over-home-btn").addEventListener("click", () => {
    audio.playClick();
    goHome();
  });

  window.addEventListener("pointerdown", () => {
    audio.unlock();
    requestAnimationFrame(() => {
      if (!playing) audio.playLobby();
    });
  }, { once: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      audio.pauseAll();
      return;
    }
    if (playing && !paused) audio.resumeBed();
    else if (!playing) audio.playLobby();
  });

  sizeCanvas();
  drawIdle();
  requestAnimationFrame(loop);
})();
