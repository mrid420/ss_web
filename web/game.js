(() => {
  const PI = Math.PI;
  const TAU = PI * 2;
  const ALPHABET = "abcdefghijklmnopqrstuvwxyz".split("");
  const FONT_NAME = 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif';
  let INK = "#ffffff";
  let CANVAS_COLOR = "#010101";
  const THEMES = {
    bw: { canvas: "#010101", ink: "#ffffff" },
    gold: { canvas: "#000000", ink: "#FFF100" },
    blue: { canvas: "#0400FF", ink: "#FFFFFF" },
    bluegold: { canvas: "#0400FF", ink: "#FFF100" },
    red: { canvas: "#000000", ink: "#FF0100" },
    pink: { canvas: "#F238A6", ink: "#FFF100" },
    ember: { canvas: "#EC5A2E", ink: "#EFEFEF" },
    neon: { canvas: "#000000", ink: "#2CFF05" },
    fire: { canvas: "#FA0107", ink: "#FFF100" },
  };
  const SETTINGS_KEY = "snakespeare.settings";
  const SETTINGS_REV_KEY = "snakespeare.settingsRev";
  const SETTINGS_REV = 1;
  const SCORES_KEY = "snakespeare.scores";
  const CAREER_KEY = "snakespeare.careerScore";
  const TUTORIAL_KEY = "snakespeare.tutorialSeen";
  const PLAYER_ID_KEY = "snakespeare.playerId";
  const PLAYER_NAME_KEY = "snakespeare.playerName";
  const SHARE_CARD_KEY = "snakespeare.shareCard";
  const PLAYER_NAME_MAX = 24;
  const NAME_SET1 = [
    "Claybrained",
    "Lilylivered",
    "Beetleheaded",
    "Creamfaced",
    "Knottypated",
    "Soddenwitted",
    "Milklivered",
    "Pigeonlivered",
    "Fustilarian",
    "Rampallian",
    "Scullion",
    "Threeinch",
    "Bullspizzle",
    "Whoresonzed",
    "Carbuncle",
  ];
  const NAME_SET2 = [
    "Wretch",
    "Rogue",
    "Varlet",
    "Caitiff",
    "Minnow",
    "Wheyface",
    "Scullion",
    "Hero",
    "Angel",
    "Goddess",
    "Champion",
    "Paragon",
    "Jewel",
    "Pearl",
    "Grace",
  ];
  const NAME_COMBO_COUNT = NAME_SET1.length * NAME_SET2.length;
  const TUTORIAL_PUZZLE = {
    word: "snake",
    hints: [
      "Might describe your ex.",
      "The house animal of Slytherin.",
      "The first half of this game’s name.",
    ],
  };
  const SPEED_MIN = 100;
  const SPEED_MAX = 220;
  const AUDIO_BASE = "assets/audio/";
  const LOOP_VOLUME = 0.45;
  const LOBBY_FADE_MS = 2000;
  const TUT_AMBIENCE_VOLUME = 0.28;
  const SOUND_OFF = false;
  const HINT_MUSIC_RATE = 0.5;
  const BOOST_MUSIC_RATE = 2;
  const HINT_HOLD = 4;
  const EPITAPH_TYPE_MS = 42;
  const WIN_FLASH_HIT_MS = 120;
  // How many pixels the red and cyan copies sit out from the letter. 0 hides them.
  const CHROMA_SPREAD = 2.5;

  const WIN_LINES = [
    "Well spoken, wordsmith! The snake hath found its glory.",
    "Thy quill hath conquered, a victory worthy of the bard himself!",
    "Huzzah! Not a letter wasted, not a word unearned.",
    "The alphabet bows before thee, o master of verse!",
    "A triumph most eloquent, thy wit hath no equal this eve.",
    "Thou hast spoken true, and fortune smiles upon thy snake.",
    "Victory! Thy words shall echo through the ages.",
    "Glory to thee! The wordsmith! Thy snek slithers in triumph.",
    "The stage is thine o master, and the letters sing thy name.",
    "Huzzah! The bard himself could not have spelled it finer.",
    "Thy wit hath struck true, and the snake reaps the reward.",
    "Well played, good sir. The bard himself kneels before thee.",
    "A victory most sweet, thy vocabulary and reflexes are a match made in heaven!",
    "What a victory good sire! Every letter fell into place as if guided by thy muse.",
    "Triumph! Thy snek hath feasted upon a perfect word.",
    "A performance worthy of the greatest folio.",
    "Huzzah! Not a blot upon the page. Pure eloquence.",
    "The ages shalt not forget this spelling!",
    "A flawless conquest. The letters had no choice but to obey.",
    "Well played, wordsmith! The alphabet itself applauds thy mastery.",
    "Thou hast turned letters into legend this eve.",
  ];
  const MID_LINES = [
    "Steady now, good player. Thy snek is not yet done.",
    "Thou art halfway done. Keep going good sire.",
    "Fear not the letters ahead. Thy finger is steady.",
    "Midway, and already the snek has respect thee.",
    "Thou hast come far. Do not falter now master.",
    "A fine pace good sire. Keep the snake moving true.",
    "Halfway through the tale. Make the ending worthy.",
    "The letters gather still. Guide them well.",
    "Fear not wordsmith. The victory path remains open.",
    "The snek trusts thy finger. Keep it going sire.",
    "Steady fingers, clear mind and the win shall be thine.",
  ];
  const ONE_LETTER = [
    "A single letter? And thou callest that a word?",
    "A single letter? The alphabet itself weeps.",
    "A letter alone? Even a mute child spelleth more.",
    "One lonely glyph? Thou hast not begun the play.",
    "A single letter? Thy tongue is shorter than thy ambition.",
    "One letter, good sir. Even the village idiot manageth that.",
  ];
  const TWO_LETTER = [
    "Two letters, good sir? A jester spelleth better drunk.",
    "Two letters? A babe in swaddling cloths outspelleth thee.",
    "Two letters, good sir? The jester's dog hath better diction.",
    "Two letters only? Thou hast barely cleared the threshold of speech.",
    "Two letters? Even the drunkest fool in the tavern manageth three.",
    "Two letters, and thou restest? The stage is not yet lit.",
  ];
  const THREE_LETTER = [
    "Three letters, good sir? A jester spelleth better drunk.",
    "Three letters, and one of them borrowed? A beggar hath richer words.",
    "Three letters? Thou hast assembled a sigh and called it poetry.",
    "Three letters, good sir? The town crier's child spelleth longer in his sleep.",
    "Three letters only? Even the wind whispereth more.",
    "Three letters, and one already given? Thou art still at the prologue.",
  ];
  const NEAR_MISS = [
    "Fear not, thy tale is but half told.",
    "A worthy fall, good bard. E'en the greatest scribes did blot their pages first.",
    "Thou hast stumbled, not failed",
    "Alas, poor snake! Yet fortune favors those who play again.",
    "A stumble upon the stage is but the first step of the dance.",
    "Thy quill slipped, not thy hand.",
    "Thy snake hath shed but one skin.",
    "A near miss is still a mark upon the map. Slither ahead mighty Snek.",
    "Thou wert a breath from glory. Shite happeneth!",
    "Alas,the fates cast dung upon our path.",
    "A pox on't! Shite happeneth!",
    "The word was finished in thy mind, but not thy fingers.",
    "A worthy attempt, good bard. But shite happeneth",
    "Thou ghosted the win. Return and claim it.",
    "Based attempt. Cringe not, rise and spelleth again.",
    "Rent free in the grave, yet the game still open. Come back o mighty wordsmith!",
    "Sus how close thou camest. Prove it was not luck.",
    "Yeet thyself back into the fray. Thy win awaiteth.",
    "The vibe was immaculate until the end. Restore it.",
    "Slayeth not quite. The stage still thine.",
    "Shite happeneth. Greatness happeneth more if thou returnest.",
    "Fear not; the play is longer than one scene.",
    "Thou fell'st with grace. Rise again!",
    "A near miss is the muse's wink. She expecteth thy reply.",
    "The greatest scribes began with shorter verses. Lengthen thine.",
  ];
  const LAST_LETTER = [
    "Thou camest close enough to hear the applause. One more word, and it is thine.",
    "A single glyph stood between thee and glory. Tryeth again mighty bard.",
    "A solitary letter denied thee the crown. Giveth not up wordsmith!",
    "One more letter, and thy snake would have struck fortune.",
    "Shite happeneth! Give up not mighty snek.",
    "One letter from glory until thy longeth lanky finger trembled.",
    "Thou built a cathedral but forgot the last stone.",
    "One letter from victory, and thou tripped upon the threshold.",
    "So close the angels leaned in to watch… then sighed.",
    "A solitary letter stood between thee and glory!",
    "One letter more, and history would have remembered thy name. Giveth up not bard.",
  ];
  const FAR_MISS = [
    "Alack, thy vocabulary hath the depth of a puddle.",
    "Thy snake did perish in shame, as did thine dignity.",
    "Even the village fool doth know more words than thee.",
    "The letters themselves did flee, fearing thy incompetence.",
    "A babe with a stick in the mud hath formed better words.",
    "Thy mind is a barren field where no letter dare take root.",
    "The language itself doth blush at thy attempts.",
    "Thou art a jester who hath forgotten every joke he ever knew.",
    "Thy snek died of boredom waiting for a proper word.",
    "A mute crow hath more eloquence than thy sorry tongue.",
    "Thou hast the wit of a stone good sire!",
    "The grave is too kind a place for such feeble diction.",
    "Even the tavern's most witless drunkard outspelleth thee.",
    "Thou buildest words as a blind man buildeth houses.",
    "The snake preferred death to another moment in thy company.",
    "Even the stagehands in the dark know more words than thee.",
    "The letters fled thy grasp as rats flee a sinking ship.",
    "A child learning his first letters would spelleth better than thee good sir!",
    "Thy mind is a locked chest with nothing inside but dust.",
    "Even the echo of thy words is ashamed to return.",
    "Thy snake hath seen better company in the gutter.",
    "Thy vocabulary could fit upon a fingernail, and still have room to spare.",
    "Even a half-asleep child would have spelleth better than thee good sir.",
    "Thy performance was an insult to the whole vocabulary.",
    "I has't seen more effort from a rocketh.",
    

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
    tutorial: {
      cruise: 170,
      wordGoal: 1,
      winPoints: 0,
      minLen: 0,
      maxLen: 12,
      duration: null,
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
  const lastEpitaph = new WeakMap();
  function pickEpitaph(arr) {
    if (!arr.length) return "";
    const last = lastEpitaph.get(arr);
    const choices = arr.length > 1 && last != null ? arr.filter((line) => line !== last) : arr;
    const next = choices[(Math.random() * choices.length) | 0];
    lastEpitaph.set(arr, next);
    return next;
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
  function easeInOutCubic(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - ((-2 * x + 2) ** 3) / 2;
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
    daily(dayIndex) {
      const count = this.puzzles.length || 1;
      const index = (((Number(dayIndex) || 0) % count) + count) % count;
      return this.puzzles[index];
    }
    puzzleByWord(word) {
      return this.puzzles.find((p) => p.word === word) || null;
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

  class MarqueeLayout {
    constructor(word, size, measure, verticalOffset, fontSize) {
      this.word = word;
      this.size = size;
      this.fontSize = fontSize;
      this.waveAmplitude = 14;
      this.wavePeriod = 5.5;
      this.advances = [...word].map((ch) => measure.width(ch, fontSize));
      this.cycleLength = this.advances.reduce((sum, w) => sum + w, 0);
      const base = MarqueeLayout.sample(MarqueeLayout.makePath(size));
      const offsetSamples = MarqueeLayout.offset(base, verticalOffset);
      const lead = Math.max(size.w, Math.abs(verticalOffset) + fontSize * 1.6);
      this.samples = MarqueeLayout.extendEnds(offsetSamples, lead);
      this.pathLength = this.samples.length ? this.samples[this.samples.length - 1].length : 0;
      const originalLength = offsetSamples.length ? offsetSamples[offsetSamples.length - 1].length : 0;
      this.waveStart = lead;
      this.waveEnd = lead + originalLength;
    }

    glyphs(shift, time) {
      if (this.pathLength <= 1 || this.cycleLength <= 1) return [];
      const copyCount = Math.ceil((this.pathLength + this.cycleLength) / this.cycleLength) + 2;
      const result = [];
      for (let copy = -1; copy < copyCount; copy++) {
        let cursor = 0;
        const letters = [...this.word];
        for (let index = 0; index < letters.length; index++) {
          const advance = this.advances[index];
          const distance = copy * this.cycleLength + cursor + advance / 2 - shift;
          cursor += advance;
          if (distance < 0 || distance > this.pathLength) continue;
          const pose = this.pose(distance, time);
          if (!pose) continue;
          const pad = this.fontSize;
          if (
            pose.x < -pad ||
            pose.x > this.size.w + pad ||
            pose.y < -pad ||
            pose.y > this.size.h + pad
          ) {
            continue;
          }
          result.push({ ch: letters[index], x: pose.x, y: pose.y, angle: pose.angle });
        }
      }
      return result;
    }

    pose(distance, time) {
      const base = this.basePose(distance);
      if (!base) return null;
      const inner = Math.max(this.waveEnd - this.waveStart, 1);
      const u = clamp((distance - this.waveStart) / inner, 0, 1);
      const envelope = Math.sin(PI * u);
      const phase = time * (TAU / this.wavePeriod);
      const wave =
        Math.sin(u * TAU * 1.15 - phase) * 0.7 + Math.sin(u * TAU * 0.55 + phase * 0.65) * 0.3;
      const offset = wave * this.waveAmplitude * envelope;
      const spatial =
        ((TAU * 1.15) / inner) * Math.cos(u * TAU * 1.15 - phase) * 0.7 +
        ((TAU * 0.55) / inner) * Math.cos(u * TAU * 0.55 + phase * 0.65) * 0.3;
      const slope =
        spatial * this.waveAmplitude * envelope +
        wave * this.waveAmplitude * Math.cos(PI * u) * (PI / inner);
      const nx = -Math.sin(base.angle);
      const ny = Math.cos(base.angle);
      return {
        x: base.x + nx * offset,
        y: base.y + ny * offset,
        angle: base.angle + Math.atan(slope),
        fit: base.fit,
      };
    }

    basePose(distance) {
      const samples = this.samples;
      if (!samples.length) return null;
      const last = samples[samples.length - 1];
      if (distance <= 0) return { x: samples[0].x, y: samples[0].y, angle: samples[0].angle, fit: samples[0].fit ?? 1 };
      if (distance >= last.length) return { x: last.x, y: last.y, angle: last.angle, fit: last.fit ?? 1 };
      let lo = 0;
      let hi = samples.length - 1;
      while (lo + 1 < hi) {
        const mid = (lo + hi) >> 1;
        if (samples[mid].length < distance) lo = mid;
        else hi = mid;
      }
      const a = samples[lo];
      const b = samples[hi];
      const span = b.length - a.length;
      const t = span > 0 ? (distance - a.length) / span : 0;
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        angle: lerpAngle(a.angle, b.angle, t),
        fit: (a.fit ?? 1) + ((b.fit ?? 1) - (a.fit ?? 1)) * t,
      };
    }

    static hitsHole(x, y, radius, hole) {
      if (!hole) return false;
      const nearestX = clamp(x, hole.left, hole.right);
      const nearestY = clamp(y, hole.top, hole.bottom);
      return hypot(x - nearestX, y - nearestY) < radius;
    }

    static ellipseRadius(p, hole) {
      const dx = (p.x - hole.cx) / Math.max(hole.rx, 1);
      const dy = (p.y - hole.cy) / Math.max(hole.ry, 1);
      return hypot(dx, dy);
    }

    static sweepVia(from, to, via) {
      const norm = (angle) => {
        let value = angle % TAU;
        if (value < 0) value += TAU;
        return value;
      };
      const start = norm(from);
      const end = norm(to);
      const waypoint = norm(via);
      const increasing = (end - start + TAU) % TAU;
      const waypointOnIncreasing = ((waypoint - start + TAU) % TAU) <= increasing + 0.0001;
      if (waypointOnIncreasing) {
        return { start, delta: increasing || TAU };
      }
      const decreasing = -((start - end + TAU) % TAU);
      return { start, delta: decreasing || -TAU };
    }

    static shiftIndexByLength(samples, index, deltaLen) {
      if (deltaLen < 0) {
        let remain = -deltaLen;
        while (index > 0 && remain > 0) {
          remain -= hypot(samples[index].x - samples[index - 1].x, samples[index].y - samples[index - 1].y);
          index -= 1;
        }
        return index;
      }
      let remain = deltaLen;
      while (index < samples.length - 1 && remain > 0) {
        remain -= hypot(samples[index + 1].x - samples[index].x, samples[index + 1].y - samples[index].y);
        index += 1;
      }
      return index;
    }

    static hermite(p0, t0, p1, t1, steps, h0 = 0.42, h1 = 0.42) {
      const chord = Math.max(hypot(p1.x - p0.x, p1.y - p0.y), 1);
      const handle0 = chord * h0;
      const handle1 = chord * h1;
      const c1 = { x: p0.x + t0.x * handle0, y: p0.y + t0.y * handle0 };
      const c2 = { x: p1.x - t1.x * handle1, y: p1.y - t1.y * handle1 };
      const points = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const point = MarqueeLayout.cubic(p0, c1, c2, p1, t);
        const deriv = MarqueeLayout.cubicDerivative(p0, c1, c2, p1, t);
        points.push({
          x: point.x,
          y: point.y,
          angle: Math.atan2(deriv.y, deriv.x),
        });
      }
      return points;
    }

    static ellipsePoint(hole, angle) {
      return {
        x: hole.cx + hole.rx * Math.cos(angle),
        y: hole.cy + hole.ry * Math.sin(angle),
      };
    }

    static ellipseTangent(hole, angle, sign) {
      const dx = -hole.rx * Math.sin(angle);
      const dy = hole.ry * Math.cos(angle);
      const mag = Math.max(hypot(dx, dy), 0.0001);
      const dir = sign < 0 ? -1 : 1;
      return { x: (dx / mag) * dir, y: (dy / mag) * dir };
    }

    static projectOut(p, hole) {
      const r = MarqueeLayout.ellipseRadius(p, hole);
      if (r >= 1 || r < 1e-6) return p;
      return {
        x: hole.cx + (p.x - hole.cx) / r,
        y: hole.cy + (p.y - hole.cy) / r,
      };
    }

    static chaikin(points, rounds) {
      let pts = points;
      for (let round = 0; round < rounds; round++) {
        if (pts.length < 3) break;
        const next = [pts[0]];
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          next.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 });
          next.push({ x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 });
        }
        next.push(pts[pts.length - 1]);
        pts = next;
      }
      return pts;
    }

    static respace(points) {
      const result = [];
      let length = 0;
      let prev = null;
      for (const point of points) {
        if (prev) {
          const step = hypot(point.x - prev.x, point.y - prev.y);
          if (step < 0.35) continue;
          length += step;
        }
        result.push({
          x: point.x,
          y: point.y,
          angle: point.angle || 0,
          length,
        });
        prev = point;
      }
      for (let i = 0; i < result.length; i++) {
        const next = result[Math.min(i + 1, result.length - 1)];
        const cur = result[i];
        if (next !== cur) cur.angle = Math.atan2(next.y - cur.y, next.x - cur.x);
        else if (i > 0) cur.angle = result[i - 1].angle;
      }
      return result;
    }

    static bendAroundHole(samples, hole) {
      if (!hole || samples.length < 8) return samples;
      let first = -1;
      let last = -1;
      for (let i = 0; i < samples.length; i++) {
        if (MarqueeLayout.ellipseRadius(samples[i], hole) < 1.15) {
          if (first < 0) first = i;
          last = i;
        }
      }
      if (first < 0) return samples;
      const scale = Math.max(hole.rx, hole.ry);
      const startIdx = MarqueeLayout.shiftIndexByLength(samples, first, -scale * 0.55);
      const endIdx = MarqueeLayout.shiftIndexByLength(samples, last, scale * 1.15);
      if (endIdx - startIdx < 3) return samples;

      const from = samples[startIdx];
      const to = samples[endIdx];
      const angleA = Math.atan2((from.y - hole.cy) / hole.ry, (from.x - hole.cx) / hole.rx);
      const angleB = Math.atan2((to.y - hole.cy) / hole.ry, (to.x - hole.cx) / hole.rx);
      const sweep = MarqueeLayout.sweepVia(angleA, angleB, -PI / 2);
      const sign = sweep.delta < 0 ? -1 : 1;
      const tFrom = { x: Math.cos(from.angle), y: Math.sin(from.angle) };
      const tTo = { x: Math.cos(to.angle), y: Math.sin(to.angle) };
      const fractions = [0.18, 0.34, 0.5, 0.64, 0.76, 0.86, 0.94];
      const nodes = fractions.map((f) => {
        const angle = sweep.start + sweep.delta * f;
        return {
          point: MarqueeLayout.ellipsePoint(hole, angle),
          tangent: MarqueeLayout.ellipseTangent(hole, angle, sign),
        };
      });

      let mid = MarqueeLayout.hermite(from, tFrom, nodes[0].point, nodes[0].tangent, 18);
      for (let i = 0; i < nodes.length - 1; i++) {
        mid = mid.concat(
          MarqueeLayout.hermite(
            nodes[i].point,
            nodes[i].tangent,
            nodes[i + 1].point,
            nodes[i + 1].tangent,
            12
          ).slice(1)
        );
      }
      const lastNode = nodes[nodes.length - 1];
      mid = mid.concat(
        MarqueeLayout.hermite(lastNode.point, lastNode.tangent, to, tTo, 28, 0.5, 0.66).slice(1)
      );
      const hug = Math.floor(mid.length * 0.72);
      mid = mid.map((point, i) => (i < hug ? MarqueeLayout.projectOut(point, hole) : point));
      const smoothed = MarqueeLayout.chaikin(mid, 2).map((point, i, arr) =>
        i < arr.length * 0.72 ? MarqueeLayout.projectOut(point, hole) : point
      );
      const combined = samples.slice(0, startIdx).concat(smoothed, samples.slice(endIdx + 1));
      MarqueeLayout.relax(
        combined,
        startIdx + Math.floor(smoothed.length * 0.58),
        startIdx + smoothed.length + 14,
        14,
        0.55
      );
      return MarqueeLayout.respace(combined);
    }

    static relax(points, from, to, iterations, strength) {
      const lo = Math.max(from, 1);
      const hi = Math.min(to, points.length - 2);
      if (hi - lo < 2) return points;
      for (let n = 0; n < iterations; n++) {
        const copy = points.map((p) => ({ x: p.x, y: p.y }));
        for (let i = lo; i <= hi; i++) {
          points[i].x = copy[i].x * (1 - strength) + (copy[i - 1].x + copy[i + 1].x) * 0.5 * strength;
          points[i].y = copy[i].y * (1 - strength) + (copy[i - 1].y + copy[i + 1].y) * 0.5 * strength;
        }
      }
      return points;
    }

    static pathRotation = 5;
    static pathStart = { x: -79.9, y: -40 };
    static pathEnd = { x: 1401.7, y: 971.9 };

    static rotatePoint(p, cx, cy, radians) {
      const dx = p.x - cx;
      const dy = p.y - cy;
      const cos = Math.cos(radians);
      const sin = Math.sin(radians);
      return { x: cx + dx * cos - dy * sin, y: cy + dx * sin + dy * cos };
    }

    static attachEnds(samples, start, end) {
      if (!samples || samples.length < 10) return samples;
      const i0 = Math.max(3, Math.floor(samples.length * 0.1));
      const i1 = Math.min(samples.length - 4, Math.floor(samples.length * 0.9));
      if (i1 - i0 < 4) return samples;
      const join0 = samples[i0];
      const join1 = samples[i1];
      const chord0 = Math.max(hypot(join0.x - start.x, join0.y - start.y), 1);
      const chord1 = Math.max(hypot(end.x - join1.x, end.y - join1.y), 1);
      const tStart = { x: (join0.x - start.x) / chord0, y: (join0.y - start.y) / chord0 };
      const tJoin0 = { x: Math.cos(join0.angle), y: Math.sin(join0.angle) };
      const tJoin1 = { x: Math.cos(join1.angle), y: Math.sin(join1.angle) };
      const tEnd = { x: (end.x - join1.x) / chord1, y: (end.y - join1.y) / chord1 };
      const head = MarqueeLayout.hermite(start, tStart, join0, tJoin0, 24, 0.72, 0.48);
      const tail = MarqueeLayout.hermite(join1, tJoin1, end, tEnd, 24, 0.48, 0.72);
      return MarqueeLayout.respace(head.concat(samples.slice(i0 + 1, i1), tail.slice(1)));
    }

    static rotateSegments(segments, cx, cy, degrees) {
      const radians = (degrees * PI) / 180;
      if (!radians) return segments;
      return segments.map((seg) => ({
        start: MarqueeLayout.rotatePoint(seg.start, cx, cy, radians),
        c1: MarqueeLayout.rotatePoint(seg.c1, cx, cy, radians),
        c2: MarqueeLayout.rotatePoint(seg.c2, cx, cy, radians),
        end: MarqueeLayout.rotatePoint(seg.end, cx, cy, radians),
      }));
    }

    static makePath(size) {
      const svgStart = { x: 0.141602, y: 14.1874 };
      const svgEnd = { x: 1363.14, y: 787.688 };
      const dx = size.w * 0.21;
      const dy = size.h * 0.21;
      const start = { x: -size.w * 0.55 + dx, y: size.h * 0.29 + dy };
      const end = { x: size.w * 1.43 + dx, y: size.h * 0.63 + dy };
      const svgDX = svgEnd.x - svgStart.x;
      const svgDY = svgEnd.y - svgStart.y;
      const dstDX = end.x - start.x;
      const dstDY = end.y - start.y;
      const svgLen = hypot(svgDX, svgDY);
      const scale = svgLen > 0 ? hypot(dstDX, dstDY) / svgLen : 1;
      const rotation = Math.atan2(dstDY, dstDX) - Math.atan2(svgDY, svgDX);
      const cosR = Math.cos(rotation);
      const sinR = Math.sin(rotation);
      const mapped = (x, y) => {
        const mx = x - svgStart.x;
        const my = y - svgStart.y;
        return {
          x: start.x + (mx * cosR - my * sinR) * scale,
          y: start.y + (mx * sinR + my * cosR) * scale,
        };
      };
      const p1 = mapped(463.142, 166.687);
      const p2 = mapped(831.642, 740.188);
      return [
        { start, c1: mapped(89.4749, -12.1459), c2: mapped(307.142, -18.5126), end: p1 },
        { start: p1, c1: mapped(658.142, 398.187), c2: mapped(563.142, 592.688), end: p2 },
        { start: p2, c1: mapped(1046.44, 858.188), c2: mapped(1275.47, 821.021), end },
      ];
    }

    static sample(segments) {
      const stepsPerSegment = 80;
      const samples = [];
      let length = 0;
      let previous = null;
      for (const segment of segments) {
        for (let i = 0; i <= stepsPerSegment; i++) {
          if (i === 0 && previous) continue;
          const t = i / stepsPerSegment;
          const point = MarqueeLayout.cubic(segment.start, segment.c1, segment.c2, segment.end, t);
          const deriv = MarqueeLayout.cubicDerivative(
            segment.start,
            segment.c1,
            segment.c2,
            segment.end,
            t
          );
          if (previous) length += hypot(point.x - previous.x, point.y - previous.y);
          samples.push({ x: point.x, y: point.y, angle: Math.atan2(deriv.y, deriv.x), length });
          previous = point;
        }
      }
      return samples;
    }

    static blurSeries(values, passes) {
      const out = values.slice();
      for (let n = 0; n < passes; n++) {
        const copy = out.slice();
        for (let i = 1; i < out.length - 1; i++) {
          out[i] = copy[i] * 0.5 + (copy[i - 1] + copy[i + 1]) * 0.25;
        }
      }
      return out;
    }

    static smoothHeadings(samples, radius) {
      if (samples.length < 3) return samples;
      const unwrapped = [];
      let prev = samples[0].angle;
      for (let i = 0; i < samples.length; i++) {
        let angle = samples[i].angle;
        angle -= TAU * Math.round((angle - prev) / TAU);
        unwrapped.push(angle);
        prev = angle;
      }
      for (let i = 0; i < samples.length; i++) {
        let sum = 0;
        let weight = 0;
        for (let j = i - radius; j <= i + radius; j++) {
          if (j < 0 || j >= unwrapped.length) continue;
          sum += unwrapped[j];
          weight += 1;
        }
        samples[i].angle = sum / Math.max(weight, 1);
      }
      return samples;
    }

    static offset(samples, distance) {
      if (Math.abs(distance) <= 0.5 || samples.length < 2) return samples;
      const result = [];
      let length = 0;
      let prevPoint = null;
      for (const sample of samples) {
        const nx = -Math.sin(sample.angle);
        const ny = Math.cos(sample.angle);
        const point = {
          x: sample.x + nx * distance,
          y: sample.y + ny * distance,
          angle: sample.angle,
          length,
        };
        if (prevPoint) {
          const step = hypot(point.x - prevPoint.x, point.y - prevPoint.y);
          const progress =
            (point.x - prevPoint.x) * Math.cos(sample.angle) +
            (point.y - prevPoint.y) * Math.sin(sample.angle);
          if (progress <= 0 || step < 0.35) continue;
          length += step;
          point.length = length;
        }
        prevPoint = point;
        result.push(point);
      }
      return result.length >= 2 ? result : samples;
    }

    static extendEnds(samples, distance) {
      if (distance <= 1 || samples.length < 2) return samples;
      const first = samples[0];
      const last = samples[samples.length - 1];
      const steps = 8;
      const result = [];
      let length = 0;
      for (let i = 0; i < steps; i++) {
        const t = (steps - i) / steps;
        result.push({
          x: first.x - Math.cos(first.angle) * distance * t,
          y: first.y - Math.sin(first.angle) * distance * t,
          angle: first.angle,
          fit: first.fit ?? 1,
          length,
        });
        if (i + 1 < steps) length += distance / steps;
      }
      length += distance / steps;
      for (const sample of samples) {
        result.push({
          x: sample.x,
          y: sample.y,
          angle: sample.angle,
          fit: sample.fit ?? 1,
          length: sample.length + length,
        });
      }
      const base = length + last.length;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        result.push({
          x: last.x + Math.cos(last.angle) * distance * t,
          y: last.y + Math.sin(last.angle) * distance * t,
          angle: last.angle,
          fit: last.fit ?? 1,
          length: base + distance * t,
        });
      }
      return result;
    }

    static cubic(p0, c1, c2, p1, t) {
      const u = 1 - t;
      const uu = u * u;
      const tt = t * t;
      return {
        x: uu * u * p0.x + 3 * uu * t * c1.x + 3 * u * tt * c2.x + tt * t * p1.x,
        y: uu * u * p0.y + 3 * uu * t * c1.y + 3 * u * tt * c2.y + tt * t * p1.y,
      };
    }

    static cubicDerivative(p0, c1, c2, p1, t) {
      const u = 1 - t;
      return {
        x: 3 * u * u * (c1.x - p0.x) + 6 * u * t * (c2.x - c1.x) + 3 * t * t * (p1.x - c2.x),
        y: 3 * u * u * (c1.y - p0.y) + 6 * u * t * (c2.y - c1.y) + 3 * t * t * (p1.y - c2.y),
      };
    }
  }

  class TitleMarquee {
    constructor(measure) {
      this.measure = measure;
      this.word = "snakespeare";
      this.speed = 120;
      this.layouts = [];
      this.size = { w: 0, h: 0 };
      this.hole = null;
      this.pauseOffset = 0;
      this.pauseBegan = null;
      this.pinKeep = false;
      this.heldKeep = null;
    }

    setPaused(paused) {
      const now = performance.now() / 1000;
      if (paused) {
        if (this.pauseBegan == null) this.pauseBegan = now;
      } else if (this.pauseBegan != null) {
        this.pauseOffset += now - this.pauseBegan;
        this.pauseBegan = null;
      }
    }

    elapsed() {
      const now = performance.now() / 1000;
      if (this.pauseBegan != null) return this.pauseBegan - this.pauseOffset;
      return now - this.pauseOffset;
    }

    holeUnchanged(hole) {
      const prev = this.hole;
      if (!prev || !hole) return false;
      return (
        Math.round(prev.cx) === Math.round(hole.cx) &&
        Math.round(prev.cy) === Math.round(hole.cy) &&
        Math.round(prev.rx) === Math.round(hole.rx) &&
        Math.round(prev.ry) === Math.round(hole.ry)
      );
    }

    static mobileWidth = 700;

    isMobile(w = this.size.w) {
      return w <= TitleMarquee.mobileWidth;
    }

    rebuild(w, h) {
      if (this.size.w === w && this.size.h === h && this.layouts.length) return;
      this.size = { w, h };
      const scale = this.isMobile(w) ? 0.68 : 1;
      const step = 10 * scale;
      const m1 = Math.max(Math.min(w * 0.31, 140 * scale), 72 * scale);
      const m0 = m1 - step;
      const mN = m0 - step;
      const mB = mN - step;
      const m2 = 150 * scale;
      const m3 = 160 * scale;
      const m4 = 170 * scale;
      const m5 = 180 * scale;
      const m6 = 190 * scale;
      const m7 = 200 * scale;
      const m8 = 210 * scale;
      const ribbon = (lower, upper) => 0.4 * lower + 0.42 * upper;
      const o0 = ribbon(m0, m1);
      const oN = o0 + ribbon(mN, m0);
      const oB = oN + ribbon(mB, mN);
      const o2 = -ribbon(m1, m2);
      const o3 = o2 - ribbon(m2, m3);
      const o4 = o3 - ribbon(m3, m4);
      const o5 = o4 - ribbon(m4, m5);
      const o6 = o5 - ribbon(m5, m6);
      const o7 = o6 - ribbon(m6, m7);
      const o8 = o7 - ribbon(m7, m8);
      this.layouts = [
        new MarqueeLayout(this.word, this.size, this.measure, o8, m8),
        new MarqueeLayout(this.word, this.size, this.measure, o7, m7),
        new MarqueeLayout(this.word, this.size, this.measure, o6, m6),
        new MarqueeLayout(this.word, this.size, this.measure, o5, m5),
        new MarqueeLayout(this.word, this.size, this.measure, o4, m4),
        new MarqueeLayout(this.word, this.size, this.measure, o3, m3),
        new MarqueeLayout(this.word, this.size, this.measure, o2, m2),
        new MarqueeLayout(this.word, this.size, this.measure, 0, m1),
        new MarqueeLayout(this.word, this.size, this.measure, o0, m0),
        new MarqueeLayout(this.word, this.size, this.measure, oN, mN),
        new MarqueeLayout(this.word, this.size, this.measure, oB, mB),
      ];
    }

    layoutHitsHole(layout, hole) {
      if (!hole || !layout.samples.length) return false;
      const radius = layout.fontSize * 0.55 + layout.waveAmplitude;
      for (const sample of layout.samples) {
        if (MarqueeLayout.hitsHole(sample.x, sample.y, radius, hole)) return true;
      }
      return false;
    }

    visibleLayouts(hole) {
      const layouts = this.layouts;
      if (!hole || !layouts.length) return layouts;
      let keep = layouts.length;
      while (keep > 1 && this.layoutHitsHole(layouts[keep - 1], hole)) keep -= 1;
      if (this.isMobile() && keep < layouts.length) keep += 1;
      keep = Math.min(keep, layouts.length);
      if (this.pinKeep && this.heldKeep != null) keep = Math.max(keep, this.heldKeep);
      else this.heldKeep = keep;
      return layouts.slice(0, keep);
    }

    draw(ctx, w, h, hole) {
      this.rebuild(w, h);
      this.hole = hole;
      const elapsed = this.elapsed();
      const shift = elapsed * this.speed;
      ctx.fillStyle = INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const paint = (extra, alpha, fringe) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        for (const layout of this.visibleLayouts(hole)) {
          const cycle = Math.max(layout.cycleLength, 1);
          const moved = shift + extra;
          const wrapped = moved - Math.trunc(moved / cycle) * cycle;
          ctx.font = `700 ${layout.fontSize}px ${FONT_NAME}`;
          for (const glyph of layout.glyphs(wrapped, elapsed)) {
            ctx.save();
            ctx.translate(glyph.x, glyph.y);
            ctx.rotate(glyph.angle);
            if (fringe) paintChromaFringe(ctx, glyph.ch);
            ctx.fillStyle = INK;
            ctx.fillText(glyph.ch, 0, 0);
            ctx.restore();
          }
        }
        ctx.restore();
      };
      if (settings.trippy) {
        paint(-150, 0.08, false);
        paint(-112, 0.12, false);
        paint(-74, 0.17, false);
        paint(-36, 0.24, false);
      }
      paint(0, 1, true);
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
      this.expandedWorldSize = 8485;
      this.classicWorldSize = 6000;
      this.worldSize = this.expandedWorldSize;
      this.dailyFloaterCount = 1040;
      this.timeAttackFloaterCount = 640;
      this.classicLetterGoal = 350;
      this.floaterMinSize = 30;
      this.floaterMaxSize = 60;
      this.floaterGapDaily = 10;
      this.floaterGapTA = 22;
      this.mouthReach = 4;
      this.ingestDuration = 0.1;
      this.swallowBulge = 0.36;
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
      this.eatCrumbGravity = 620;
      this.eatCrumbDrag = 1.65;
      this.eatCrumbRestitution = 0.42;
      this.eatCrumbInherit = 0.32;
      this.eatCrumbMax = 96;
      this.maxSeparationPerFrame = 6;
      this.floaterActiveMargin = 500;
      this.wordGlowDuration = 0.55;
      this.baselineMixCorrectShare = 0.1;
      this.timeAttackMixCorrectShare = 0.8;
      this.baselineMixDecoyShare = 0.45;
      this.tutorialMixCorrectShare = 0.8;
      this.tutorialMixDecoyShare = 0.1;
      this.timeAttackSlotCeiling = 10000;
      this.openingEdgeBand = 96;
      this.openingPathClearance = 56;
      this.dailyOpeningViewSpacing = 179;
      this.introPace = 0.08;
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
    isWordHunt() {
      return this.mode === "dailyWord" || this.mode === "tutorial";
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
      this.eatCrumbs = [];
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
      this.awaitingSteer = false;
      this.curtain = false;
      this.holdField = false;
      this.introLock = false;
      this.tutorialStrobe = true;
      this.tutorialGlow = 1;
      this.tutorialStrobeAt = 0;
      this.tutorialLetterAlpha = 1;
      this.tutorialLetterAt = 0;
      this.tutorialGridAt = 0;
      this.tutorialMoveShown = false;
      this.tutorialHunt = false;
      this.tutorialSteerReady = false;
      this.tutorialBed = false;
      this.tutorialHudHold = false;
      this.tutorialHudOn = false;
      this.tutorialRetryHint = false;
      this.tutorialHintReady = false;
      this.tutorialTour = false;
      this.tutorialMuteEat = false;
      this.tutorialWrongWordLock = false;
      this.tutorialKeepCopy = false;
      this.tutorialEdgeLock = false;
      this.letterHintsUsed = 0;
      this.hintsUsed = 0;
      this.onLetterSwallowed = null;
      this.onWordScored = null;
      this.onLetterEaten = null;
      this.onFireworkBurst = null;
      this.onTutorialHuntMiss = null;
      this.onTutorialHuntHit = null;
      this.onTutorialHuntEdge = null;
      this.onTutorialWrongWord = null;
      this.onTutorialWin = null;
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
      this.worldSize = mode === "classic" ? this.classicWorldSize : this.expandedWorldSize;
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
      this.awaitingSteer = true;
      this.curtain = false;
      this.introLock = false;
      this.tutorialStrobe = true;
      this.tutorialGlow = 1;
      this.tutorialStrobeAt = 0;
      this.tutorialLetterAlpha = 1;
      this.tutorialLetterAt = 0;
      this.tutorialGridAt = 0;
      this.tutorialMoveShown = false;
      this.tutorialHunt = false;
      this.tutorialSteerReady = false;
      this.tutorialBed = false;
      this.tutorialHudHold = false;
      this.tutorialHudOn = false;
      this.tutorialRetryHint = false;
      this.tutorialHintReady = false;
      this.tutorialTour = false;
      this.tutorialMuteEat = false;
      this.tutorialWrongWordLock = false;
      this.tutorialKeepCopy = false;
      this.tutorialEdgeLock = false;
      this.holdField = mode === "tutorial";
      this.fireworkCubes = [];
      this.eatCrumbs = [];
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
      else if (!this.holdField) {
        this.spawnFloaters();
        this.populateOpeningView();
      }
      this.refreshActiveFloaters();
      if (mode !== "classic") this.refreshNearbyFloaterLetters(true);
    }

    resetProgress(puzzle) {
      if (this.isWordHunt()) {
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
      if (this.mode === "tutorial") return Math.round(this.dailyFloaterCount / 2);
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

    bounceHeadInsideArena() {
      const pad = this.radius(this.fontSize);
      const limit = this.worldRadius - this.edgeInset - pad;
      const cx = this.worldCenter.x;
      const cy = this.worldCenter.y;
      const dx = this.head.x - cx;
      const dy = this.head.y - cy;
      const distance = hypot(dx, dy);
      if (distance <= limit || distance < 0.0001) return;
      const nx = dx / distance;
      const ny = dy / distance;
      this.head.x = cx + nx * limit;
      this.head.y = cy + ny * limit;
      let vx = Math.cos(this.heading);
      let vy = Math.sin(this.heading);
      const along = vx * nx + vy * ny;
      if (along > 0) {
        vx -= 2 * along * nx;
        vy -= 2 * along * ny;
        this.heading = Math.atan2(vy, vx);
        this.desiredHeading = null;
      }
    }

    advance(timestamp) {
      if (!this.viewport.w) return;
      if (this.lastTimestamp == null) {
        this.lastTimestamp = timestamp;
        return;
      }
      let step = Math.min(Math.max(timestamp - this.lastTimestamp, 0), 1 / 30) * Math.max(this.timeScale, 0);
      if (this.awaitingSteer) step *= this.introPace;
      this.lastTimestamp = timestamp;
      if (step <= 0) return;

      if (!this.awaitingSteer) this.spawnProtect = Math.max(0, this.spawnProtect - step);
      this.updateFloaters(step);
      this.updateEatCrumbs(step);
      if (this.mode === "timeAttack" && !this.hasWon) this.fillTimeAttackFieldIfNeeded();
      if (this.isDead) {
        return;
      }

      if (this.mode === "timeAttack" && !this.hasWon && !this.awaitingSteer) {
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
        if (this.awaitingSteer) this.bounceHeadInsideArena();
        this.updateCamera();
        if (!this.awaitingSteer && this.isOutOfWorld(this.head)) {
          if (this.mode === "tutorial" && this.onTutorialHuntEdge) {
            this.onTutorialHuntEdge();
            return;
          }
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

      if (!this.tutorialWordDone() && !this.awaitingSteer && this.isWordHunt() && !this.hasWon && this.stayingCount() >= this.word.length) {
        if (this.mode === "tutorial" && this.tutorialHudOn && this.onTutorialWrongWord) {
          this.onTutorialWrongWord();
          return;
        }
        this.die();
        return;
      }
      if (!this.awaitingSteer && this.mode === "classic" && !this.hasWon && this.headHitsBody()) {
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
      if (this.awaitingSteer || this.isDead || this.hasWon || this.isTimeUp) return false;
      const now = this.lastTimestamp || 0;
      if (now < this.boostReadyAt) return false;
      this.brakeUntil = 0;
      this.boostUntil = now + this.boostDuration;
      this.boostReadyAt = this.boostUntil + this.boostCooldown;
      this.refreshSpeedButtons(now);
      return true;
    }

    tryBrake() {
      if (this.awaitingSteer || this.isDead || this.hasWon || this.isTimeUp) return false;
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
      if (this.mode === "tutorial" && this.onTutorialHuntEdge) {
        this.onTutorialHuntEdge();
        return;
      }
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
      if (this.mode === "dailyWord" && remaining === 1) return pickEpitaph(LAST_LETTER);
      if (snakeLetters <= 1) return pickEpitaph(ONE_LETTER);
      if (snakeLetters === 2) return pickEpitaph(TWO_LETTER);
      if (snakeLetters === 3) return pickEpitaph(THREE_LETTER);
      if (remaining <= 2) return pickEpitaph(NEAR_MISS);
      return pickEpitaph(FAR_MISS);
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

    tutorialWordDone() {
      return this.mode === "tutorial" && !!this.word && this.revealedSlots.size >= this.word.length;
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
      if (this.hasWon || this.isDead || this.isTimeUp || this.tutorialWordDone()) return;
      if (this.mode === "tutorial" && this.tutorialHunt && !this.tutorialHudOn && character === "n") {
        this.tutorialHudOn = true;
        if (this.onTutorialHuntHit) this.onTutorialHuntHit();
      }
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
        if (this.mode === "tutorial" && this.tutorialHudOn && this.onTutorialWrongWord) {
          this.onTutorialWrongWord();
          return;
        }
        if (this.onLetterSwallowed) this.onLetterSwallowed(false);
        this.die();
        return;
      }
      if (this.onLetterSwallowed) this.onLetterSwallowed(slot != null);
      if (slot != null) this.revealedSlots.add(slot);
      this.swallowing.push({ character, slot, travel: 0, passed: 0 });
      this.refreshCanPurge();
      if (this.revealedSlots.size === this.word.length) {
        if (this.mode === "tutorial" && this.onTutorialWin) {
          this.onTutorialWin();
          return;
        }
        this.win(pickEpitaph(WIN_LINES));
      }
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
      this.win(pickEpitaph(WIN_LINES));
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
      this.nextFireworkAt = now + 0.5;
    }

    advanceFireworks(step, now) {
      if (!this.hasWon) return;
      if (now >= this.nextFireworkAt) {
        this.spawnFireworkBurst();
        this.nextFireworkAt = now + 0.5;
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
      for (let cluster = 0; cluster < 2; cluster++) {
        const letter = source[this.fireworkLetterIndex % source.length];
        this.fireworkLetterIndex += 1;
        const origin = {
          x: this.camera.x + rand(28, this.viewport.w - 28),
          y: this.camera.y + rand(64, this.viewport.h - 64),
        };
        const count = 14 + ((Math.random() * 8) | 0);
        for (let i = 0; i < count; i++) {
          const theta = rand(0, TAU);
          const speed = rand(70, 170);
          this.fireworkCubes.push({
            character: letter,
            position: { ...origin },
            velocity: { x: Math.cos(theta) * speed, y: Math.sin(theta) * speed },
            angle: rand(-0.35, 0.35),
            spin: rand(-4, 4),
            size: rand(16, 22),
            age: 0,
            life: 1.15,
          });
        }
      }
      if (this.onFireworkBurst) this.onFireworkBurst();
    }

    advanceVictoryParade(step) {
      const wavelength = 420;
      const swing = 0.55;
      const steerBand = 340;
      this.victoryTravel += this.speed * step;
      const wave = swing * Math.sin((TAU * this.victoryTravel) / wavelength);
      let heading = this.victoryBaseHeading + wave;
      const dx = this.head.x - this.worldCenter.x;
      const dy = this.head.y - this.worldCenter.y;
      const dist = hypot(dx, dy);
      const limit = this.worldRadius - 180;
      if (dist > 0.0001 && dist > limit - steerBand) {
        const nx = dx / dist;
        const ny = dy / dist;
        const vx = Math.cos(heading);
        const vy = Math.sin(heading);
        const outward = vx * nx + vy * ny;
        if (outward > -0.25) {
          const left = vx * -ny + vy * nx >= vx * ny + vy * -nx;
          const tx = left ? -ny : ny;
          const ty = left ? nx : -nx;
          const closeness = clamp((dist - (limit - steerBand)) / steerBand, 0, 1);
          const inward = 0.22 + 0.62 * closeness;
          const aimX = tx * (1 - inward) - nx * inward;
          const aimY = ty * (1 - inward) - ny * inward;
          const desired = Math.atan2(aimY, aimX);
          const rate = Math.min(this.maxTurnRate, Math.max(this.speed, this.cruiseSpeed) / this.turnRadius);
          const difference = normAngle(desired - heading);
          heading += clamp(difference, -rate * step, rate * step);
          this.victoryBaseHeading = normAngle(heading - wave);
        }
      }
      this.heading = heading;
      this.head.x += Math.cos(heading) * this.speed * step;
      this.head.y += Math.sin(heading) * this.speed * step;
      const afterX = this.head.x - this.worldCenter.x;
      const afterY = this.head.y - this.worldCenter.y;
      const after = hypot(afterX, afterY);
      if (after > limit && after > 0.0001) {
        this.head.x = this.worldCenter.x + (afterX / after) * limit;
        this.head.y = this.worldCenter.y + (afterY / after) * limit;
      }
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
      if (letter.slot != null && this.isWordHunt()) this.shoveOutJunk();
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
      if (this.awaitingSteer || this.mode === "classic") return false;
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
      floater.opacity = this.isWordHunt() ? 0.3 : 0.7;
      this.bounceOffRim(floater);
      return floater;
    }

    refreshCanPurge() {
      let purgeable = false;
      if (this.mode === "timeAttack") purgeable = this.canPurgeTimeAttackMistake();
      else if (this.isWordHunt()) purgeable = this.firstPurgeableIndex() != null;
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
      if (!this.isWordHunt() || this.isDead || this.hasWon) return null;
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
      const limit = this.worldRadius - 80;
      const spacing = this.packedFloaterSpacing() * 0.98;
      const sites = this.hexSites(
        { x: this.worldCenter.x - limit, y: this.worldCenter.y - limit, w: limit * 2, h: limit * 2 },
        spacing,
        spacing * 0.16
      ).filter((p) => hypot(p.x - this.worldCenter.x, p.y - this.worldCenter.y) <= limit);
      const clear = [];
      const blocked = [];
      for (const site of sites) {
        (this.openingKeepout(site) ? blocked : clear).push(site);
      }
      const picked = shuffle(clear).concat(shuffle(blocked)).slice(0, this.classicLetterGoal);
      this.floaters = picked.map((p) => this.makeFloater(p));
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

    spawnTutorialOthers(opts) {
      const instant = !!(opts && opts.instant);
      this.spawnFloaters();
      const prefixLength = this.sequentialPrefixLength();
      this.floaters.forEach((floater, index) => {
        floater.mixedForPrefixLength = null;
        this.stampFloaterMix(index, prefixLength);
      });
      this.layoutTutorialOpening(instant);
      this.refreshActiveFloaters();
    }

    layoutTutorialOpening(instant) {
      const view = { x: this.camera.x, y: this.camera.y, w: this.viewport.w, h: this.viewport.h };
      const pad = Math.max(88, this.floaterMaxSize);
      const keepHead = this.radius(this.fontSize) + this.radius(this.floaterMaxSize) + 80;
      const origin = this.head;
      for (const floater of this.floaters) {
        if (!this.inView(floater.position, 80)) continue;
        let point = this.randomWorldPoint();
        let tries = 0;
        while (this.inView(point, this.floaterMaxSize) && tries < 40) {
          point = this.randomWorldPoint();
          tries += 1;
        }
        floater.position = point;
        floater.seenByCamera = false;
      }
      const inset = (point) => ({
        x: clamp(point.x, view.x + pad, view.x + view.w - pad),
        y: clamp(point.y, view.y + pad, view.y + view.h - pad),
      });
      const corners = [
        { ch: "n", size: this.fontSize, ...inset({ x: view.x + pad, y: view.y + pad }) },
        { ch: "e", ...inset({ x: view.x + view.w - pad, y: view.y + pad }) },
        { ch: "a", ...inset({ x: view.x + pad, y: view.y + view.h - pad }) },
        { ch: "k", ...inset({ x: view.x + view.w - pad, y: view.y + view.h - pad }) },
      ];
      const occupied = (site) =>
        hypot(site.x - origin.x, site.y - origin.y) < keepHead ||
        corners.some((corner) => hypot(site.x - corner.x, site.y - corner.y) < keepHead * 0.75);
      const band = Math.max(78, Math.min(view.w, view.h) * 0.13);
      const spacing = Math.max(100, Math.min(view.w, view.h) * 0.14);
      const edgeSites = this.hexSites(
        { x: view.x + pad, y: view.y + pad, w: view.w - pad * 2, h: view.h - pad * 2 },
        spacing,
        spacing * 0.12
      ).filter((site) => {
        if (occupied(site)) return false;
        const toEdge = Math.min(
          site.x - view.x,
          view.x + view.w - site.x,
          site.y - view.y,
          view.y + view.h - site.y
        );
        if (toEdge > band) return false;
        const relY = (site.y - view.y) / Math.max(view.h, 1);
        const relX = (site.x - view.x) / Math.max(view.w, 1);
        if (relY < 0.5 && relX > 0.22 && relX < 0.78) return false;
        if (relY > 0.86 && relX > 0.32 && relX < 0.68) return false;
        return true;
      });
      const sites = corners.concat(shuffle(edgeSites).slice(0, 12));
      let donor = 0;
      const prefix = this.sequentialPrefixLength();
      for (const site of sites) {
        while (donor < this.floaters.length && this.inView(this.floaters[donor].position, 80)) donor += 1;
        let floater;
        if (donor >= this.floaters.length) {
          floater = this.makeFloater(site, site.ch);
          this.floaters.push(floater);
        } else {
          floater = this.floaters[donor];
          floater.position = { x: site.x, y: site.y };
          donor += 1;
        }
        if (site.ch) {
          floater.character = site.ch;
          if (site.size) floater.fontSize = site.size;
          floater.mixedForPrefixLength = prefix;
          if (site.ch === "n") floater.seenByCamera = true;
        }
      }
      const now = performance.now();
      const maxD = hypot(view.w * 0.5, view.h * 0.5) || 1;
      for (const floater of this.floaters) {
        if (instant || !this.inView(floater.position, 40)) {
          floater.appearAt = 0;
          floater.opacity = 1;
          floater.visualScale = 1;
          continue;
        }
        const delay = 80 + (hypot(floater.position.x - origin.x, floater.position.y - origin.y) / maxD) * 560;
        floater.appearAt = now + delay;
        floater.opacity = 0;
        floater.visualScale = 0.12;
      }
    }

    resetTutorialSnake() {
      this.isDead = false;
      this.hasWon = false;
      this.epitaph = "";
      this.timeScale = 1;
      this.cancelIngests();
      this.body = [this.makeBodyLetter(this.word[0], 0, 1, 1, 1)];
      this.swallowing = [];
      this.eatCrumbs = [];
      this.revealedSlots = new Set([0]);
      this.head = { ...this.worldCenter };
      this.heading = PI;
      this.desiredHeading = null;
      this.speed = this.cruiseSpeed;
      this.awaitingSteer = true;
      this.spawnProtect = 0.55;
      this.lastTimestamp = null;
      this.fillTrailBehindHead();
      this.layoutGlyphs();
      this.updateCamera();
      this.refreshCanPurge();
      this.refreshDisplayedChain();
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
        const bounce = 1 + (floater.restitution ?? this.floaterRestitution);
        floater.velocity.x -= bounce * along * nx;
        floater.velocity.y -= bounce * along * ny;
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
          if (this.isWordHunt()) {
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
      if (this.awaitingSteer || this.spawnProtect > 0 || this.tutorialMuteEat || this.isDead || this.hasWon || this.isTimeUp) return;
      const mouth = this.glyphs[0] ? this.glyphs[0].position : this.head;
      const mouthRadius = this.radius(this.fontSize) + this.floaterGap + this.mouthReach;
      const capacity = this.isWordHunt() ? this.word.length : this.timeAttackSlotCeiling;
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
        this.spawnEatCrumbs(floater);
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
      for (const index of finished) {
        const field = this.floaters;
        this.finishIngest(index);
        if (this.floaters !== field) break;
      }
    }

    finishIngest(index) {
      const floater = this.floaters[index];
      const huntMiss =
        this.mode === "tutorial" && this.tutorialHunt && !this.tutorialHudOn && floater.character !== "n";
      if (huntMiss) {
        if (this.onTutorialHuntMiss) this.onTutorialHuntMiss();
        return;
      }
      this.swallow(floater.character);
      if (this.isDead) return;
      if (this.mode === "classic") {
        floater.isCollected = true;
        floater.ingest = 0;
        floater.visualScale = 1;
      } else this.recycle(index);
    }

    spawnEatCrumbs(floater) {
      const origin = floater.position;
      const count = 6 + ((Math.random() * 4) | 0);
      const inheritX = Math.cos(this.heading) * this.speed * this.eatCrumbInherit;
      const inheritY = Math.sin(this.heading) * this.speed * this.eatCrumbInherit;
      const spread = (floater.fontSize || this.fontSize) * 0.28;
      for (let i = 0; i < count; i++) {
        const theta = (TAU * i) / count + rand(-0.35, 0.35);
        const speed = rand(170, 390);
        const size = rand(10, 17);
        const ox = Math.cos(theta) * rand(0, spread);
        const oy = Math.sin(theta) * rand(0, spread);
        const vx = Math.cos(theta) * speed + inheritX;
        const vy = Math.sin(theta) * speed + inheritY;
        this.eatCrumbs.push({
          character: floater.character,
          position: { x: origin.x + ox, y: origin.y + oy },
          velocity: { x: vx, y: vy },
          angle: rand(-PI, PI),
          spin: (ox * vy - oy * vx) / Math.max(size * size, 1) + rand(-8, 8),
          size,
          radius: size * 0.42,
          restitution: this.eatCrumbRestitution,
          age: 0,
          life: rand(0.55, 0.95),
        });
      }
      if (this.eatCrumbs.length > this.eatCrumbMax) {
        this.eatCrumbs.splice(0, this.eatCrumbs.length - this.eatCrumbMax);
      }
    }

    updateEatCrumbs(step) {
      if (!this.eatCrumbs.length) return;
      const drag = Math.exp(-this.eatCrumbDrag * step);
      const gravity = this.eatCrumbGravity * step;
      for (const crumb of this.eatCrumbs) {
        crumb.age += step;
        crumb.velocity.y += gravity;
        crumb.velocity.x *= drag;
        crumb.velocity.y *= drag;
        crumb.spin *= drag;
        crumb.position.x += crumb.velocity.x * step;
        crumb.position.y += crumb.velocity.y * step;
        crumb.angle += crumb.spin * step;
        this.bounceOffRim(crumb);
      }
      this.eatCrumbs = this.eatCrumbs.filter((crumb) => crumb.age < crumb.life);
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
      floater.ghosts = null;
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
      const correctShare =
        this.mode === "tutorial"
          ? this.tutorialMixCorrectShare
          : this.mode === "timeAttack"
            ? this.timeAttackMixCorrectShare
            : this.baselineMixCorrectShare;
      const decoyShare =
        this.mode === "timeAttack" ? 0 : this.mode === "tutorial" ? this.tutorialMixDecoyShare : this.baselineMixDecoyShare;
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
        isHead: index === 0,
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
      this.fireworkClips = [
        { name: "win_fireworks", ext: "aac" },
        { name: "win_fireworks_2", ext: "m4a" },
        { name: "win_fireworks_3", ext: "m4a" },
        { name: "win_fireworks_4", ext: "m4a" },
      ];
      this.fireworkBag = [];
      this.lastFirework = null;
      this.clickClips = [
        { name: "Hiss", ext: "aac" },
        { name: "Hiss1", ext: "m4a" },
        { name: "Hiss2", ext: "m4a" },
        { name: "Hiss3", ext: "m4a" },
        { name: "Hiss4", ext: "m4a" },
      ];
      this.clickBag = [];
      this.lastClick = null;
      this.unlocked = false;
      this.lobbyHoldFade = false;
      this.musicEnabled = true;
      this.sfxEnabled = true;
      this.trippy = false;
      this.ctx = null;
      this.input = null;
      this.musicIn = null;
      this.dry = null;
      this.wet = null;
      this.scoreWet = null;
      this.sources = new WeakMap();
      this.armed = new WeakSet();
      this.blocked = new Set();
      this.fxReady = false;
      this.fxTimer = 0;
      this.musicRate = 1;
      this.bedBuffer = null;
      this.bedDecode = null;
      this.bedSource = null;
      this.bedGain = null;
      this.bedOffset = 0;
      this.bedStartAt = 0;
      this.bedWanted = false;
      this.bedToken = 0;
      this.bed = this.looping(this.url("Snakespare BG Loop", "aac"));
      this.lobby = document.getElementById("lobby-loop") || this.looping(this.url("lobby", "aac"));
      this.lobby.loop = true;
      this.lobby.preload = "auto";
      this.lobby.volume = LOOP_VOLUME;
      this.lobby.setAttribute("playsinline", "");
      this.lobby.setAttribute("webkit-playsinline", "");
      this.lobby.crossOrigin = "anonymous";
      this.splash = document.getElementById("splash-audio") || this.looping(this.url("sp_scrn", "mp3"));
      this.splash.loop = false;
      this.splash.preload = "auto";
      this.splash.muted = false;
      this.splash.volume = 1;
      this.splash.setAttribute("playsinline", "");
      this.splash.setAttribute("webkit-playsinline", "");
      this.splash.crossOrigin = "anonymous";
      this.ambience = this.looping(this.url("tut_ambience", "m4a"));
      this.ambience.muted = true;
      this.ambience.volume = TUT_AMBIENCE_VOLUME;
      if (!this.lobby.isConnected) document.body.append(this.bed, this.lobby, this.splash, this.ambience);
      else document.body.append(this.bed, this.ambience);
      if (!this.splash.isConnected) document.body.append(this.splash);
      this.clickPlayers = this.clickClips.map((clip) => {
        const el = new Audio(this.url(clip.name, clip.ext, "menu_sfx"));
        el.preload = "auto";
        el.setAttribute("playsinline", "");
        el.crossOrigin = "anonymous";
        try {
          el.load();
        } catch (_) {
          /* prefetch below */
        }
        this.prefetch(el);
        return el;
      });
      this.prefetch(this.bed);
      this.prefetch(this.lobby);
      this.prefetch(this.splash);
      this.prefetch(this.ambience);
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
      el.crossOrigin = "anonymous";
      return el;
    }

    prefetch(el) {
      const src = el.src;
      if (!src || src.startsWith("blob:")) return;
      fetch(src)
        .then((res) => (res.ok ? res.blob() : Promise.reject()))
        .then((blob) => {
          if (!el.paused || this.armed.has(el)) return;
          el.src = URL.createObjectURL(blob);
          el.preload = "auto";
        })
        .catch(() => {});
    }

    playMedia(el) {
      this.armed.add(el);
      if (!this.playTokens) this.playTokens = new WeakMap();
      const token = (this.playTokens.get(el) || 0) + 1;
      this.playTokens.set(el, token);
      const current = () => this.armed.has(el) && this.playTokens.get(el) === token;
      return new Promise((resolve) => {
        let settled = false;
        let timer = 0;
        const finish = (ok) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(!!ok);
        };
        const start = () => {
          if (!current() || settled) return;
          const play = el.play();
          if (!(play && typeof play.then === "function")) {
            finish(!el.paused);
            return;
          }
          play.then(() => {
            if (!current()) return;
            this.blocked.delete(el);
            if (el === this.lobby && !el.muted) this.beginLobbyFade();
            finish(true);
          }).catch((err) => {
            if (!current() || settled) return;
            this.blocked.add(el);
            const denied = !err || err.name === "NotAllowedError";
            if (denied || el.readyState >= 3) finish(false);
          });
        };
        start();
        if (el.readyState < 3) {
          el.addEventListener("canplay", start, { once: true });
          el.addEventListener("error", () => finish(false), { once: true });
        }
        timer = setTimeout(() => finish(false), 2500);
      });
    }

    flushBlocked() {
      for (const el of [...this.blocked]) {
        if (el === this.lobby && this.musicEnabled) this.hearLobby();
        if (el === this.ambience && this.musicEnabled) this.hearAmbience();
        const play = el.play();
        if (play && typeof play.then === "function") {
          play.then(() => this.blocked.delete(el)).catch(() => {});
        }
      }
    }

    unlock(opts) {
      this.unlocked = true;
      this.flushBlocked();
      if (!(opts && opts.deferGraph)) this.ensureGraph();
    }

    ensureGraph() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.buildGraph();
        this.connectElement(this.bed, this.musicIn);
        this.applyTrippyMix(true);
        if (this.trippy) this.ensureFxGraph();
        else this.ensureFxGraphLater();
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx;
    }

    ensureFxGraphLater() {
      if (this.fxReady || this.fxTimer) return;
      this.fxTimer = setTimeout(() => {
        this.fxTimer = 0;
        this.ensureFxGraph();
      }, 0);
    }

    ensureFxGraph() {
      if (this.fxReady || !this.ctx || !this.input || !this.wet) return;
      this.fxReady = true;
      const ctx = this.ctx;
      const delayL = ctx.createDelay(1.5);
      const delayR = ctx.createDelay(1.5);
      delayL.delayTime.value = 0.31;
      delayR.delayTime.value = 0.47;
      const fbL = ctx.createGain();
      const fbR = ctx.createGain();
      fbL.gain.value = 0.4;
      fbR.gain.value = 0.36;
      const delayTone = ctx.createBiquadFilter();
      delayTone.type = "lowpass";
      delayTone.frequency.value = 2400;
      const merge = ctx.createChannelMerger(2);
      this.input.connect(delayL);
      this.input.connect(delayR);
      delayL.connect(fbL);
      delayR.connect(fbR);
      fbL.connect(delayR);
      fbR.connect(delayL);
      delayL.connect(merge, 0, 0);
      delayR.connect(merge, 0, 1);
      merge.connect(delayTone);
      delayTone.connect(this.wet);

      const convolver = ctx.createConvolver();
      convolver.buffer = this.makeImpulse(2.6, 2.3);
      const reverbSend = ctx.createGain();
      reverbSend.gain.value = 0.85;
      this.input.connect(reverbSend);
      reverbSend.connect(convolver);
      convolver.connect(this.wet);

      const wetShelf = ctx.createBiquadFilter();
      wetShelf.type = "highpass";
      wetShelf.frequency.value = 160;
      const scoreDelay = ctx.createDelay(1);
      scoreDelay.delayTime.value = 0.26;
      const scoreFb = ctx.createGain();
      scoreFb.gain.value = 0.24;
      const scoreTone = ctx.createBiquadFilter();
      scoreTone.type = "lowpass";
      scoreTone.frequency.value = 2800;
      this.musicIn.connect(scoreDelay);
      scoreDelay.connect(scoreFb);
      scoreFb.connect(scoreDelay);
      scoreDelay.connect(scoreTone);
      scoreTone.connect(this.scoreWet);

      this.wet.connect(wetShelf);
      wetShelf.connect(ctx.destination);
      this.applyTrippyMix(true);
    }

    buildGraph() {
      const ctx = this.ctx;
      this.input = ctx.createGain();
      this.musicIn = ctx.createGain();
      this.dry = ctx.createGain();
      this.wet = ctx.createGain();
      this.scoreWet = ctx.createGain();
      this.musicIn.connect(this.input);
      this.input.connect(this.dry);
      this.dry.connect(ctx.destination);
      this.wet.gain.value = 0;
      this.scoreWet.gain.value = 0;
      this.scoreWet.connect(ctx.destination);
    }

    makeImpulse(seconds, decay) {
      const rate = this.ctx.sampleRate;
      const length = Math.floor(rate * seconds);
      const impulse = this.ctx.createBuffer(2, length, rate);
      for (let channel = 0; channel < 2; channel++) {
        const data = impulse.getChannelData(channel);
        for (let i = 0; i < length; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
        }
      }
      return impulse;
    }

    connectElement(el, dest) {
      const bus = dest || this.input;
      if (!this.ctx || !bus) return;
      let source = this.sources.get(el);
      if (source) return source;
      try {
        source = this.ctx.createMediaElementSource(el);
        source.connect(bus);
        this.sources.set(el, source);
      } catch (_) {
        /* already connected */
      }
      return source;
    }

    applyTrippyMix(immediate) {
      if (!this.dry || !this.wet || !this.ctx) return;
      const now = this.ctx.currentTime;
      const dry = this.trippy ? 0.68 : 1;
      const wet = this.trippy ? 0.58 : 0;
      const score = this.trippy ? 0.34 : 0;
      if (immediate) {
        this.dry.gain.setValueAtTime(dry, now);
        this.wet.gain.setValueAtTime(wet, now);
        if (this.scoreWet) this.scoreWet.gain.setValueAtTime(score, now);
        return;
      }
      this.dry.gain.cancelScheduledValues(now);
      this.wet.gain.cancelScheduledValues(now);
      this.dry.gain.setTargetAtTime(dry, now, 0.08);
      this.wet.gain.setTargetAtTime(wet, now, 0.08);
      if (this.scoreWet) {
        this.scoreWet.gain.cancelScheduledValues(now);
        this.scoreWet.gain.setTargetAtTime(score, now, 0.08);
      }
    }

    setTrippy(on) {
      this.trippy = !!on;
      if (this.ctx && this.trippy) this.ensureFxGraph();
      if (this.ctx) this.applyTrippyMix(false);
    }

    setRate(rate) {
      const clamped = Math.min(Math.max(rate, 0.5), 2);
      if (clamped === this.musicRate) return;
      if (this.bedSource && this.ctx) {
        this.bedOffset = this.currentBedOffset();
        this.bedStartAt = this.ctx.currentTime;
        this.musicRate = clamped;
        const now = this.ctx.currentTime;
        this.bedSource.playbackRate.cancelScheduledValues(now);
        this.bedSource.playbackRate.setValueAtTime(this.bedSource.playbackRate.value, now);
        this.bedSource.playbackRate.setTargetAtTime(clamped, now, 0.045);
        return;
      }
      this.musicRate = clamped;
      if (this.bed.playbackRate === clamped) return;
      this.bed.playbackRate = clamped;
      try {
        this.bed.preservesPitch = false;
      } catch (_) {
        /* Safari uses webkitPreservesPitch; pitch-shift is best-effort. */
      }
      this.bed.webkitPreservesPitch = false;
    }

    ensureBedBuffer() {
      if (this.bedBuffer) return Promise.resolve(this.bedBuffer);
      if (!this.unlocked) return Promise.resolve(null);
      if (this.bedDecode) return this.bedDecode;
      const src = this.bed.src;
      const ctx = this.ensureGraph();
      if (!src || !ctx) return Promise.resolve(null);
      this.bedDecode = fetch(src)
        .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject()))
        .then((raw) => ctx.decodeAudioData(raw.slice(0)))
        .then((buf) => {
          this.bedBuffer = buf;
          return buf;
        })
        .catch(() => {
          this.bedDecode = null;
          return null;
        });
      return this.bedDecode;
    }

    currentBedOffset() {
      if (!this.bedBuffer || !this.bedSource || !this.ctx) return this.bedOffset;
      const elapsed = (this.ctx.currentTime - this.bedStartAt) * this.musicRate;
      const dur = this.bedBuffer.duration;
      if (!(dur > 0)) return 0;
      return ((this.bedOffset + elapsed) % dur + dur) % dur;
    }

    stopBedSource() {
      if (this.bedSource) {
        try {
          this.bedSource.onended = null;
          this.bedSource.stop();
        } catch (_) {
          /* already stopped */
        }
        try {
          this.bedSource.disconnect();
        } catch (_) {
          /* already disconnected */
        }
        this.bedSource = null;
      }
    }

    startBedSource() {
      if (!this.ctx || !this.bedBuffer || !this.bedWanted) return;
      this.stopBedSource();
      if (!this.bedGain) {
        this.bedGain = this.ctx.createGain();
        this.bedGain.gain.value = LOOP_VOLUME;
        this.bedGain.connect(this.musicIn);
      }
      this.bedGain.gain.value = LOOP_VOLUME;
      const src = this.ctx.createBufferSource();
      src.buffer = this.bedBuffer;
      src.loop = true;
      src.playbackRate.value = this.musicRate;
      src.connect(this.bedGain);
      const dur = this.bedBuffer.duration;
      const offset = dur > 0 ? ((this.bedOffset % dur) + dur) % dur : 0;
      src.start(0, offset);
      this.bedStartAt = this.ctx.currentTime;
      this.bedSource = src;
    }

    playBed() {
      this.stopLobby();
      this.stopAmbience();
      if (SOUND_OFF || !this.musicEnabled) return;
      this.bedWanted = true;
      const token = ++this.bedToken;
      this.bedOffset = 0;
      this.musicRate = 1;
      if (this.unlocked) this.ensureGraph();
      if (this.bedBuffer) {
        this.bed.pause();
        this.startBedSource();
        return;
      }
      this.bed.currentTime = 0;
      this.bed.volume = LOOP_VOLUME;
      this.bed.playbackRate = 1;
      try {
        this.bed.preservesPitch = false;
      } catch (_) {
        /* Safari uses webkitPreservesPitch; pitch-shift is best-effort. */
      }
      this.bed.webkitPreservesPitch = false;
      this.playMedia(this.bed);
      this.ensureBedBuffer().then((buf) => {
        if (token !== this.bedToken || !this.bedWanted || !buf) return;
        this.bedOffset = this.bed.currentTime || 0;
        this.bed.pause();
        this.startBedSource();
      });
    }

    resumeBed() {
      if (SOUND_OFF || !this.musicEnabled) return;
      this.bedWanted = true;
      if (this.unlocked) this.ensureGraph();
      if (this.bedBuffer) {
        if (!this.bedSource) this.startBedSource();
        return;
      }
      this.bed.volume = LOOP_VOLUME;
      if (this.bed.paused) this.playMedia(this.bed);
    }

    pauseBed() {
      this.armed.delete(this.bed);
      this.blocked.delete(this.bed);
      if (this.bedSource) {
        this.bedOffset = this.currentBedOffset();
        this.stopBedSource();
      }
      this.bed.pause();
    }

    stopBed() {
      this.armed.delete(this.bed);
      this.blocked.delete(this.bed);
      this.bedWanted = false;
      this.bedToken += 1;
      this.bedOffset = 0;
      this.musicRate = 1;
      this.stopBedSource();
      this.bed.pause();
      this.bed.currentTime = 0;
      this.bed.playbackRate = 1;
    }

    hearLobby() {
      this.lobby.muted = false;
      this.lobby.removeAttribute("muted");
      if (this.lobbyFadeOnPlay) {
        this.beginLobbyFade();
        return;
      }
      if (!this.lobbyFading) this.lobby.volume = LOOP_VOLUME;
    }

    cancelLobbyFade() {
      this.lobbyFading = false;
      this.lobbyFadeOnPlay = false;
      if (this.lobbyFadeRaf) {
        cancelAnimationFrame(this.lobbyFadeRaf);
        this.lobbyFadeRaf = 0;
      }
    }

    beginLobbyFade() {
      if (this.lobbyHoldFade) return;
      if (!this.lobbyFadeOnPlay || this.lobbyFading) return;
      this.fadeLobbyIn(LOBBY_FADE_MS);
    }

    fadeLobbyIn(ms) {
      const el = this.lobby;
      if (!el) return;
      if (this.lobbyFadeRaf) {
        cancelAnimationFrame(this.lobbyFadeRaf);
        this.lobbyFadeRaf = 0;
      }
      this.lobbyFadeOnPlay = false;
      el.volume = 0;
      const dur = Math.max(ms, 1);
      const start = performance.now();
      this.lobbyFading = true;
      const tick = (now) => {
        if (!this.lobbyFading) return;
        const t = Math.min(1, (now - start) / dur);
        const eased = t * t * (3 - 2 * t);
        el.volume = LOOP_VOLUME * eased;
        if (t < 1) this.lobbyFadeRaf = requestAnimationFrame(tick);
        else {
          this.lobbyFading = false;
          this.lobbyFadeRaf = 0;
          el.volume = LOOP_VOLUME;
        }
      };
      this.lobbyFadeRaf = requestAnimationFrame(tick);
    }

    hearAmbience() {
      this.ambience.muted = false;
      this.ambience.removeAttribute("muted");
      this.ambience.volume = TUT_AMBIENCE_VOLUME;
    }

    playSplash() {
      this.stopLobby();
      this.stopBed();
      this.stopAmbience();
      this.cancelSplashFade();
      if (SOUND_OFF || !this.sfxEnabled) return Promise.resolve(false);
      this.splash.muted = false;
      this.splash.removeAttribute("muted");
      this.splash.volume = 1;
      if (this.splash.paused || this.splash.ended) {
        try {
          this.splash.currentTime = 0;
        } catch (_) {
          /* iOS may ignore seek before ready */
        }
      }
      return this.playMedia(this.splash);
    }

    armLobby() {
      if (SOUND_OFF || !this.musicEnabled) return Promise.resolve(false);
      this.stopBed();
      this.stopAmbience();
      this.cancelLobbyFade();
      this.lobbyHoldFade = true;
      this.lobby.muted = false;
      this.lobby.removeAttribute("muted");
      this.lobby.volume = 0;
      this.lobbyFadeOnPlay = true;
      return this.playMedia(this.lobby);
    }

    releaseLobby() {
      this.lobbyHoldFade = false;
      if (SOUND_OFF || !this.musicEnabled) {
        this.stopLobby();
        return;
      }
      this.lobby.muted = false;
      this.lobby.removeAttribute("muted");
      if (this.lobby.paused || this.lobby.ended) {
        this.lobby.volume = 0;
        this.lobbyFadeOnPlay = true;
        this.playMedia(this.lobby);
        return;
      }
      this.lobbyFadeOnPlay = true;
      this.beginLobbyFade();
    }

    armAmbience() {
      if (SOUND_OFF || !this.musicEnabled) return Promise.resolve(false);
      this.stopBed();
      this.stopLobby();
      this.ambience.muted = false;
      this.ambience.removeAttribute("muted");
      this.ambience.volume = 0;
      return this.playMedia(this.ambience);
    }

    cancelSplashFade() {
      this.splashFading = false;
      if (this.splashFadeRaf) {
        cancelAnimationFrame(this.splashFadeRaf);
        this.splashFadeRaf = 0;
      }
    }

    fadeSplashOut(ms) {
      const el = this.splash;
      if (!el) return;
      this.cancelSplashFade();
      const from = el.volume;
      const start = performance.now();
      this.splashFading = true;
      const tick = (now) => {
        if (!this.splashFading) return;
        const t = Math.min(1, (now - start) / Math.max(ms, 1));
        el.volume = from * (1 - t);
        if (t < 1) this.splashFadeRaf = requestAnimationFrame(tick);
      };
      this.splashFadeRaf = requestAnimationFrame(tick);
    }

    stopSplash() {
      this.cancelSplashFade();
      this.armed.delete(this.splash);
      this.blocked.delete(this.splash);
      this.splash.pause();
      this.splash.volume = 1;
      try {
        this.splash.currentTime = 0;
      } catch (_) {
        /* already stopped */
      }
    }

    playLobby() {
      this.stopSplash();
      this.stopBed();
      this.stopAmbience();
      this.lobbyHoldFade = false;
      if (SOUND_OFF || !this.musicEnabled) {
        this.stopLobby();
        return;
      }
      this.lobby.muted = false;
      this.lobby.removeAttribute("muted");
      const running = !this.lobby.paused && !this.lobby.ended;
      if (running) {
        if (this.lobbyFading) return;
        if (this.lobby.volume < LOOP_VOLUME - 0.001) {
          this.lobbyFadeOnPlay = true;
          this.beginLobbyFade();
          return;
        }
        return;
      }
      const fromStart = this.lobby.currentTime < 0.05 && !this.lobbyFading;
      if (fromStart) {
        this.lobby.volume = 0;
        this.lobbyFadeOnPlay = true;
      } else if (!this.lobbyFadeOnPlay) {
        this.lobby.volume = LOOP_VOLUME;
      }
      this.playMedia(this.lobby);
    }

    stopLobby() {
      this.cancelLobbyFade();
      this.armed.delete(this.lobby);
      this.blocked.delete(this.lobby);
      this.lobby.pause();
      this.lobby.currentTime = 0;
    }

    pauseAll() {
      this.cancelLobbyFade();
      this.armed.delete(this.lobby);
      this.armed.delete(this.ambience);
      this.armed.delete(this.splash);
      this.blocked.delete(this.lobby);
      this.blocked.delete(this.ambience);
      this.blocked.delete(this.splash);
      this.pauseBed();
      this.lobby.pause();
      this.ambience.pause();
      this.splash.pause();
    }

    playAmbience() {
      this.stopLobby();
      this.stopBed();
      if (SOUND_OFF || !this.musicEnabled) return;
      this.ambience.volume = TUT_AMBIENCE_VOLUME;
      this.hearAmbience();
      this.playMedia(this.ambience);
    }

    stopAmbience() {
      this.armed.delete(this.ambience);
      this.blocked.delete(this.ambience);
      this.ambience.pause();
      this.ambience.currentTime = 0;
    }

    resumeAmbience() {
      if (SOUND_OFF || !this.musicEnabled) return;
      this.ambience.volume = TUT_AMBIENCE_VOLUME;
      this.hearAmbience();
      this.playMedia(this.ambience);
    }

    playEffect(name, ext = "aac") {
      this.playClip(this.url(name, ext));
    }

    shuffleBag(clips, last) {
      const bag = clips.slice();
      for (let i = bag.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        const swap = bag[i];
        bag[i] = bag[j];
        bag[j] = swap;
      }
      if (last && bag.length > 1 && bag[bag.length - 1].name === last.name) {
        const j = (Math.random() * (bag.length - 1)) | 0;
        const swap = bag[bag.length - 1];
        bag[bag.length - 1] = bag[j];
        bag[j] = swap;
      }
      return bag;
    }

    playWinFireworks() {
      if (!this.fireworkBag.length) this.fireworkBag = this.shuffleBag(this.fireworkClips, this.lastFirework);
      this.lastFirework = this.fireworkBag.pop();
      this.playClip(this.url(this.lastFirework.name, this.lastFirework.ext));
    }

    playClick() {
      if (SOUND_OFF || !this.sfxEnabled) return;
      if (!this.clickPlayers || !this.clickPlayers.length) {
        this.playClip(this.url("Hiss", "aac", "menu_sfx"));
        return;
      }
      if (!this.clickBag.length) this.clickBag = this.shuffleBag(this.clickClips, this.lastClick);
      this.lastClick = this.clickBag.pop();
      const index = Math.max(
        0,
        this.clickClips.findIndex((clip) => clip.name === this.lastClick.name)
      );
      const el = this.clickPlayers[index] || this.clickPlayers[0];
      try {
        el.currentTime = 0;
      } catch (_) {
        /* iOS may block seek until loaded */
      }
      const start = el.play();
      if (start && typeof start.catch === "function") start.catch(() => {});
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
      if (SOUND_OFF || !this.sfxEnabled) return;
      const sfx = new Audio(src);
      sfx.preload = "auto";
      sfx.setAttribute("playsinline", "");
      sfx.crossOrigin = "anonymous";
      if (this.trippy && this.unlocked) {
        this.ensureGraph();
        if (this.ctx && this.input) this.connectElement(sfx);
      }
      sfx.play().catch(() => {});
      sfx.addEventListener("ended", () => {
        const source = this.sources.get(sfx);
        if (source) {
          try { source.disconnect(); } catch (_) { /* already disconnected */ }
          this.sources.delete(sfx);
        }
      });
    }

    setMusicEnabled(on) {
      this.musicEnabled = on;
      if (!on) this.pauseAll();
    }
  }

  function newPlayerId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function hash32(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function displayNameFor(id) {
    const n = hash32(String(id)) % NAME_COMBO_COUNT;
    return NAME_SET1[Math.floor(n / NAME_SET2.length)] + NAME_SET2[n % NAME_SET2.length];
  }

  function sanitizeUsername(raw) {
    let next = String(raw || "").replace(/[\u0000-\u001F\u007F]/g, "").trim();
    next = next.replace(/\s+/g, " ");
    if (next.length > PLAYER_NAME_MAX) next = next.slice(0, PLAYER_NAME_MAX).trim();
    return next;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => {
      if (ch === "&") return "&amp;";
      if (ch === "<") return "&lt;";
      if (ch === ">") return "&gt;";
      if (ch === '"') return "&quot;";
      return "&#39;";
    });
  }

  const PlayerIdentity = {
    id: null,
    name: null,
    ensure() {
      let id = "";
      let name = "";
      try {
        id = localStorage.getItem(PLAYER_ID_KEY) || "";
        name = localStorage.getItem(PLAYER_NAME_KEY) || "";
      } catch (_) {
        /* private mode still gets an in-memory identity */
      }
      if (!id) id = newPlayerId();
      if (!name) name = displayNameFor(id);
      this.id = id;
      this.name = name;
      try {
        localStorage.setItem(PLAYER_ID_KEY, id);
        localStorage.setItem(PLAYER_NAME_KEY, name);
      } catch (_) {
        /* keep the in-memory id and name */
      }
      return this;
    },
    setName(raw) {
      this.ensure();
      const next = sanitizeUsername(raw);
      if (!next) return this.name;
      this.name = next;
      try {
        localStorage.setItem(PLAYER_NAME_KEY, next);
      } catch (_) {
        /* keep the in-memory name */
      }
      return this.name;
    },
  };

  const ScoreBoard = {
    load() {
      try {
        const entries = JSON.parse(localStorage.getItem(SCORES_KEY) || "[]");
        return Array.isArray(entries) ? entries : [];
      } catch (_) {
        return [];
      }
    },
    career() {
      const n = Number(localStorage.getItem(CAREER_KEY) || 0);
      return Number.isFinite(n) ? n : 0;
    },
    remember(word, points, didWin) {
      const entries = this.load();
      entries.unshift({
        word: word || "",
        score: points,
        didWin: !!didWin,
        at: Date.now(),
      });
      localStorage.setItem(SCORES_KEY, JSON.stringify(entries.slice(0, 200)));
    },
    addCareer(points) {
      if (!(points > 0)) return this.career();
      const next = this.career() + points;
      localStorage.setItem(CAREER_KEY, String(next));
      return next;
    },
    saveRun(word, points, didWin) {
      this.remember(word, points, didWin);
      if (points > 0) this.addCareer(points);
    },
  };

  const puzzles = window.SNAKESPEARE_PUZZLES || [{ word: "lantern", hints: ["A handheld light."] }];
  const words = window.SNAKESPEARE_WORDS || ["cat", "dog", "the", "and", "play", "word", "snake"];
  const lexicon = new Lexicon(words);
  const bank = new WordBank(puzzles);
  const DAILY_KEY = "snakespeare.dailyProgress";
  const STREAK_KEY = "snakespeare.dailyStreak";
  const SUPABASE_URL = "https://npgxzluykpnbhbcyoucv.supabase.co";
  const SUPABASE_KEY = "sb_publishable_3HoH5VP5cVMPDbkDF3XItg_VrfU9H3B";
  const SUPABASE_SCORES = `${SUPABASE_URL}/rest/v1/daily_scores`;
  const DAY_MS = 24 * 60 * 60 * 1000;
  const DAILY_ORIGIN = { y: 2024, m: 0, d: 1 };
  const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

  const DailyClock = {
    at(now) {
      return now instanceof Date ? now : new Date(now == null ? Date.now() : now);
    },
    localMidnight(now) {
      const d = this.at(now);
      return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    },
    dateKey(now) {
      const d = this.at(now);
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${d.getFullYear()}-${month}-${day}`;
    },
    dayIndex(now) {
      const today = this.localMidnight(now).getTime();
      const origin = new Date(DAILY_ORIGIN.y, DAILY_ORIGIN.m, DAILY_ORIGIN.d).getTime();
      return Math.round((today - origin) / DAY_MS);
    },
    msUntilNextMidnight(now) {
      const d = this.at(now);
      const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
      return Math.max(1, next.getTime() - d.getTime());
    },
    previousDateKey(now) {
      const d = this.localMidnight(now);
      d.setDate(d.getDate() - 1);
      return this.dateKey(d);
    },
  };

  const DailyStreak = {
    state: null,
    load() {
      try {
        const raw = JSON.parse(localStorage.getItem(STREAK_KEY) || "null");
        if (!raw || typeof raw !== "object") return null;
        const current = Number(raw.current);
        const max = Number(raw.max);
        const lastWin = typeof raw.lastWin === "string" && DATE_KEY_RE.test(raw.lastWin) ? raw.lastWin : "";
        return {
          current: Number.isFinite(current) && current > 0 ? current | 0 : 0,
          max: Number.isFinite(max) && max > 0 ? max | 0 : 0,
          lastWin,
        };
      } catch (_) {
        return null;
      }
    },
    write(state) {
      this.state = {
        current: Math.max(0, Number(state.current) || 0) | 0,
        max: Math.max(0, Number(state.max) || 0) | 0,
        lastWin: state.lastWin || "",
      };
      try {
        localStorage.setItem(STREAK_KEY, JSON.stringify(this.state));
      } catch (_) {
        /* keep in-memory streak */
      }
    },
    ensure() {
      const stored = this.load() || { current: 0, max: 0, lastWin: "" };
      const today = DailyClock.dateKey();
      const yesterday = DailyClock.previousDateKey();
      if (stored.lastWin && stored.lastWin !== today && stored.lastWin !== yesterday) {
        stored.current = 0;
      }
      this.write(stored);
      return stored;
    },
    recordWin(dateKey) {
      const today = dateKey || DailyClock.dateKey();
      const state = this.ensure();
      if (state.lastWin === today) return state;
      const yesterday = DailyClock.previousDateKey();
      state.current = state.lastWin === yesterday ? state.current + 1 : 1;
      state.max = Math.max(state.max, state.current);
      state.lastWin = today;
      this.write(state);
      return state;
    },
  };

  const DailyProgress = {
    state: null,
    load() {
      try {
        const raw = JSON.parse(localStorage.getItem(DAILY_KEY) || "null");
        if (!raw || typeof raw !== "object") return null;
        const dateKey = typeof raw.dateKey === "string" ? raw.dateKey : "";
        const dayIndex = Number(raw.dayIndex);
        const word = typeof raw.word === "string" ? raw.word : "";
        if (!DATE_KEY_RE.test(dateKey) || !Number.isFinite(dayIndex) || !word) return null;
        const best = Number(raw.best);
        return {
          dateKey,
          dayIndex,
          word,
          best: Number.isFinite(best) && best > 0 ? best : 0,
          locked: raw.locked === true,
        };
      } catch (_) {
        return null;
      }
    },
    write(state) {
      this.state = {
        dateKey: state.dateKey,
        dayIndex: state.dayIndex,
        word: state.word,
        best: state.best,
        locked: state.locked === true,
      };
      try {
        localStorage.setItem(DAILY_KEY, JSON.stringify(this.state));
      } catch (_) {
        /* private mode and quota failures still keep the in-memory day */
      }
    },
    ensure() {
      const dateKey = DailyClock.dateKey();
      const dayIndex = DailyClock.dayIndex();
      const stored = this.load();
      if (stored && stored.dateKey === dateKey) {
        this.state = stored;
        return stored;
      }
      const puzzle = bank.daily(dayIndex);
      const fresh = {
        dateKey,
        dayIndex,
        word: puzzle.word,
        best: 0,
        locked: false,
      };
      this.write(fresh);
      return fresh;
    },
    applyAttempt(runScore, won, dayIndex, dateKey) {
      const state = this.load();
      if (!state || state.dayIndex !== dayIndex || state.dateKey !== dateKey) return 0;
      this.state = state;
      const scoreValue = Math.max(0, Number(runScore) || 0);
      if (!scoreValue && !won) return 0;
      const firstWinToday = !!won && !state.locked;
      state.best = (Number(state.best) || 0) + scoreValue;
      state.locked = !!won || state.locked;
      this.write(state);
      if (firstWinToday) DailyStreak.recordWin(dateKey);
      ScoreBoard.addCareer(scoreValue);
      return scoreValue;
    },
    displayedScore(runScore) {
      const state = this.state || this.load();
      const stored = state ? state.best : 0;
      const run = Math.max(0, Number(runScore) || 0);
      if (dailyRun && !dailyRun.scored && playing && engine.mode === "dailyWord") return stored + run;
      return stored;
    },
  };
  const HOWTO = {
    dailyWord:
      "Steer with W A S D, the arrow keys, or hold the left mouse button and aim where you want to go.\nZ boosts, Control brakes, E hints, C purges, Q or Space pauses.\n\nEat the letters to spell today's shared word. It changes at midnight local time.",
    classic:
      "Steer with W A S D, the arrow keys, or hold the left mouse button and aim where you want to go.\nZ boosts, Control brakes, Q or Space pauses.\n\nCollect every letter on the board. Touching your own body or the edge of the arena ends the run.",
    timeAttack:
      "Steer with W A S D, the arrow keys, or hold the left mouse button and aim where you want to go.\nZ boosts, Control brakes, E hints, C purges, Q or Space pauses.\n\nLand 3 words before the clock hits zero.",
  };
  const RULES = {
    dailyWord:
      "One shared word a day. It changes at midnight in your timezone.\nEat the letters to spell it.\nEach run adds to today's score.\nA win adds to your streak; missing a day resets it.\n\nScore:\n+10 per correct letter, ±3 for 3-in-a-row streaks\n\n-3 per hint or purge\n\nClean win (No hints, No purges): bonus of half your word's score",
    classic:
      "Collect every letter on the board without dying. Touching your own body or the edge of the arena ends the run.\n\nScoring: Clear the board for 50 points. Die before finishing, and you score 0.",
    timeAttack:
      "Land 3 words before the clock hits zero to win.\n\nScoring:\n\n+10 for each word you spell\n+20 bonus if you win (3 words before time's up)\nHints cost −3 each.",
  };

  const engine = new Engine(lexicon, new Measure());
  const titleMarquee = new TitleMarquee(engine.measure);
  window.__titleMarquee = titleMarquee;
  const score = new Score();
  const audio = new GameAudio();
  const settings = { music: true, sfx: true, invert: false, chroma: false, trippy: false, speed: null, theme: "bw" };
  let acceptMenuAudio = false;
  let startScreen = "root";
  let howtoMode = "dailyWord";

  const canvas = document.getElementById("playfield");
  const ctx = canvas.getContext("2d");
  let paint = ctx;
  const hud = document.getElementById("hud");
  const start = document.getElementById("start");
  const pauseEl = document.getElementById("pause");
  const overEl = document.getElementById("over");
  const overBanner = document.getElementById("over-banner");
  const overBannerSizer = document.querySelector(".over-banner-sizer");
  const overScore = document.getElementById("over-score");
  const epitaphEl = document.getElementById("epitaph");
  const epitaphSizer = document.getElementById("epitaph-sizer");
  const epitaphSlot = epitaphEl.closest(".epitaph-slot");
  const winFlash = document.getElementById("win-flash");
  const tutorialLine = document.getElementById("tutorial-line");
  const tutorialSkip = document.getElementById("tutorial-skip");
  const tutorialCursor = document.getElementById("tutorial-cursor");
  const tutorialSteer = document.getElementById("tutorial-steer");
  const tutorialSteerLine = document.getElementById("tutorial-steer-line");
  const topMeter = document.getElementById("top-meter");
  const topBar = document.getElementById("top-bar");
  const topBarFill = document.getElementById("top-bar-fill");
  const scoreLine = document.getElementById("score-line");
  const wordBar = document.getElementById("word-bar");
  const wordSlots = [...wordBar.querySelectorAll(".hud-word-slot")];
  const hintLine = document.getElementById("hint-line");
  const dailySpoilerBtn = document.getElementById("daily-spoiler-btn");
  const steerLine = document.getElementById("steer-line");
  const boostBtn = document.getElementById("boost-btn");
  const hintBtn = document.getElementById("hint-btn");
  const pauseBtn = document.getElementById("pause-btn");
  const purgeBtn = document.getElementById("purge-btn");

  let playing = false;
  let paused = false;
  let overlayOpen = false;
  let currentMode = "dailyWord";
  let currentPuzzle = null;
  let dailyRun = null;
  let hintIndex = 0;
  let hintTimer = 0;
  let hintRemaining = 0;
  let hintDeadline = 0;
  let midLineShown = false;
  let midLineActive = false;
  let epitaphTimer = 0;
  let winFlashTimer = 0;
  let dailySpoilerRevealed = false;
  let tutorialQuoteTimer = 0;
  let tutorialTypeTimer = 0;
  let tutorialLoopTimer = 0;
  let tutorialHandSteer = null;
  const LOSS_OVERLAY_DELAY = 0.45;
  let lossOverlayAt = 0;
  const TUTORIAL_REVEAL_MS = 1800;
  const TUTORIAL_HOLD_MS = 520;
  const TUTORIAL_FADE_MS = 400;
  const TUTORIAL_BEFORE_LETTER_MS = 620;
  const TUTORIAL_LETTER_FADE = 0.5;
  const TUTORIAL_STROBE_DELAY = 0.12;
  const TUTORIAL_GLOW_RAMP = 0.4;
  const TUTORIAL_GRID_DELAY = 0.3;
  const TUTORIAL_GRID_GROW = 0.72;
  const TUTORIAL_GRID_RING = 0.22;
  const TUTORIAL_CURSOR_CYCLE_MS = 6000;
  const TUTORIAL_FIELD_FADE = 0.32;
  const keys = new Set();
  const POINTER_DEADZONE = 18;
  const pointer = {
    held: false,
    id: null,
    x: 0,
    y: 0,
    lastAim: null,
  };
  let lastNow = 0;
  let frameTime = 0;
  const TRAIL_FADE = 0.84;
  const trailA = { canvas: document.createElement("canvas"), ctx: null };
  const trailB = { canvas: document.createElement("canvas"), ctx: null };
  trailA.ctx = trailA.canvas.getContext("2d");
  trailB.ctx = trailB.canvas.getContext("2d");
  let trailFront = trailA;
  let trailBack = trailB;
  let trailCam = { x: 0, y: 0 };
  let trailReady = false;
  const GRID_SPACING = 52;
  const GRID_DOT_R = 1.15;
  let gridDotCrush = new Map();
  let lastGridDotTime = 0;
  const GRID_DOT_CRUSH_IN = 0.42;
  const GRID_DOT_CRUSH_OUT = 0.58;

  function hexToRgb(hex) {
    const raw = String(hex || "").replace("#", "");
    const n = raw.length === 3 ? raw.split("").map((c) => c + c).join("") : raw;
    const int = parseInt(n, 16);
    if (Number.isNaN(int)) return "255,255,255";
    return `${(int >> 16) & 255},${(int >> 8) & 255},${int & 255}`;
  }

  function inkAlpha(alpha) {
    return `rgba(${hexToRgb(INK)},${alpha})`;
  }

  function applyAppearance() {
    const key = THEMES[settings.theme] ? settings.theme : "bw";
    const theme = THEMES[key];
    INK = settings.invert ? theme.canvas : theme.ink;
    CANVAS_COLOR = settings.invert ? theme.ink : theme.canvas;
    const root = document.documentElement;
    root.style.setProperty("--canvas", CANVAS_COLOR);
    root.style.setProperty("--ink", INK);
    root.style.setProperty("--muted", `rgba(${hexToRgb(INK)}, 0.55)`);
    root.style.setProperty("--theme-black", theme.canvas);
    root.style.setProperty("--theme-ink", theme.ink);
    const canvasRgb = hexToRgb(CANVAS_COLOR).split(",").map(Number);
    root.classList.toggle("invert", settings.invert);
    root.classList.toggle("retro", settings.chroma !== false);
    root.classList.toggle("chroma", settings.chroma !== false);
    root.classList.toggle("trippy", !!settings.trippy);
    root.classList.toggle("black-canvas", Math.max(...canvasRgb) <= 8);
    root.dataset.theme = key;
    if (!settings.trippy) clearMotionTrail();
    audio.setTrippy(!!settings.trippy);
    refreshEpitaphDrops();
  }

  function persistSettings() {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
      if (saved && typeof saved === "object") Object.assign(settings, saved);
      if (!THEMES[settings.theme]) settings.theme = "bw";
      const rev = Number(localStorage.getItem(SETTINGS_REV_KEY) || 0);
      if (!(rev >= SETTINGS_REV)) {
        settings.invert = false;
        settings.chroma = false;
        settings.trippy = false;
        settings.theme = "bw";
        localStorage.setItem(SETTINGS_REV_KEY, String(SETTINGS_REV));
      }
      if (typeof settings.chroma !== "boolean") settings.chroma = false;
      settings.trippy = !!settings.trippy;
      delete settings.noise;
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (_) {
      /* keep defaults */
    }
    applyAppearance();
    audio.musicEnabled = settings.music !== false;
    audio.sfxEnabled = settings.sfx !== false;
    if (!acceptMenuAudio) return;
    if (!audio.musicEnabled) audio.pauseAll();
    else if (!playing && !splashPlaying && !splashHolding && tutorialSeen()) audio.playLobby();
  }

  function isHeld(...names) {
    return names.some((name) => keys.has(name));
  }

  function headingFromKeys() {
    let x = 0;
    let y = 0;
    // Canvas +Y is down. W / ArrowUp must decrease Y so the snake swims toward the top of the screen.
    if (isHeld("ArrowLeft", "a", "A", "KeyA", "Left")) x -= 1;
    if (isHeld("ArrowRight", "d", "D", "KeyD", "Right")) x += 1;
    if (isHeld("ArrowUp", "w", "W", "KeyW", "Up")) y -= 1;
    if (isHeld("ArrowDown", "s", "S", "KeyS", "Down")) y += 1;
    if (!x && !y) return null;
    return Math.atan2(y, x);
  }

  function headingFromKeyEvent(event) {
    const code = event.code || "";
    const key = event.key || "";
    const letter = key.length === 1 ? key.toLowerCase() : "";
    const which = event.keyCode || event.which || 0;
    let x = 0;
    let y = 0;
    if (code === "KeyA" || code === "ArrowLeft" || letter === "a" || key === "ArrowLeft" || key === "Left" || which === 65 || which === 37) x -= 1;
    if (code === "KeyD" || code === "ArrowRight" || letter === "d" || key === "ArrowRight" || key === "Right" || which === 68 || which === 39) x += 1;
    if (code === "KeyW" || code === "ArrowUp" || letter === "w" || key === "ArrowUp" || key === "Up" || which === 87 || which === 38) y -= 1;
    if (code === "KeyS" || code === "ArrowDown" || letter === "s" || key === "ArrowDown" || key === "Down" || which === 83 || which === 40) y += 1;
    if (!x && !y) return null;
    return Math.atan2(y, x);
  }

  function headingFromStartKeys() {
    return headingFromKeys();
  }

  function headingFromPointer() {
    if (!pointer.held) return null;
    const dx = pointer.x - canvas.clientWidth / 2;
    const dy = pointer.y - canvas.clientHeight / 2;
    if (hypot(dx, dy) < POINTER_DEADZONE) return pointer.lastAim;
    pointer.lastAim = Math.atan2(dy, dx);
    return pointer.lastAim;
  }

  function noteSteer(heading) {
    if (!playing || paused || engine.isDead || engine.hasWon) return;
    if (overlayOpen && engine.mode !== "tutorial") return;
    if (engine.mode === "tutorial" && !engine.tutorialSteerReady) return;
    if (engine.mode === "tutorial" && engine.curtain) return;
    if (engine.mode === "tutorial" && engine.introLock && !engine.tutorialHunt) return;
    if (engine.mode !== "tutorial" && tutorialLocked()) return;
    if (!engine.awaitingSteer) {
      if (heading != null) engine.desiredHeading = heading;
      return;
    }
    engine.awaitingSteer = false;
    engine.curtain = false;
    engine.introLock = false;
    if (engine.mode === "tutorial") engine.tutorialHunt = true;
    engine.desiredHeading = heading != null ? heading : engine.heading;
    engine.updateCamera();
    steerLine.classList.add("hidden");
    if (engine.mode === "tutorial") dismissTutorialPrompt({ keepLine: keepTutorialCopy() });
  }

  function pointerFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
  }

  function beginPointerSteer(event) {
    pointer.held = true;
    pointer.id = event.pointerId;
    pointer.lastAim = null;
    pointerFromEvent(event);
    const heading = headingFromPointer() ?? engine.heading;
    if (engine.awaitingSteer) noteSteer(heading);
    else engine.desiredHeading = heading;
    if (engine.isWordHunt()) clearHint();
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch (_) {
      /* capture is best-effort */
    }
  }

  function endPointerSteer(event) {
    if (pointer.id != null && event && event.pointerId !== pointer.id) return;
    if (pointer.id != null) {
      try {
        canvas.releasePointerCapture(pointer.id);
      } catch (_) {
        /* already released */
      }
    }
    pointer.held = false;
    pointer.id = null;
  }

  function viewportSize() {
    const vv = window.visualViewport;
    if (vv) return { w: Math.round(vv.width), h: Math.round(vv.height) };
    return { w: window.innerWidth, h: window.innerHeight };
  }

  function sizeCanvas() {
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const { w, h } = viewportSize();
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sizeMotionTrail(canvas.width, canvas.height);
    return { w, h };
  }

  // Daily and career totals grow by each finished run's score.
  function tutorialLocked() {
    if (engine.mode === "tutorial" && engine.tutorialHunt && !engine.introLock && !engine.curtain) return false;
    return !!(engine.curtain || engine.introLock);
  }

  function tutorialGridScale() {
    if (engine.mode !== "tutorial" || !engine.introLock) return 1;
    if (!engine.tutorialGridAt) return 0;
    return clamp((performance.now() - engine.tutorialGridAt) / (TUTORIAL_GRID_GROW * 1000), 0, 1);
  }

  function tutorialDotScale(x, y, grow) {
    if (grow >= 0.999) return 1;
    if (grow <= 0) return 0;
    const origin = engine.head;
    const maxD = hypot(engine.viewport.w * 0.5, engine.viewport.h * 0.5) + GRID_SPACING;
    const start = (hypot(x - origin.x, y - origin.y) / Math.max(maxD, 1)) * (1 - TUTORIAL_GRID_RING);
    return easeOut(clamp((grow - start) / TUTORIAL_GRID_RING, 0, 1));
  }

  function syncTutorialLetterIntro() {
    if (engine.mode !== "tutorial") return;
    syncTutorialFieldAppear();
    if (!engine.tutorialLetterAt) return;
    const elapsed = (performance.now() - engine.tutorialLetterAt) / 1000;
    engine.tutorialLetterAlpha = easeOut(clamp(elapsed / TUTORIAL_LETTER_FADE, 0, 1));
    const strobeAt = TUTORIAL_LETTER_FADE + TUTORIAL_STROBE_DELAY;
    if (elapsed >= strobeAt) {
      if (!engine.tutorialStrobeAt) engine.tutorialStrobeAt = performance.now();
      engine.tutorialStrobe = true;
      engine.tutorialGlow = easeInOutCubic((performance.now() - engine.tutorialStrobeAt) / (TUTORIAL_GLOW_RAMP * 1000));
    } else if (!engine.tutorialStrobeAt) {
      engine.tutorialStrobe = false;
      engine.tutorialGlow = 0;
    }
    if (engine.tutorialStrobeAt && performance.now() - engine.tutorialStrobeAt >= TUTORIAL_GRID_DELAY * 1000 && !engine.tutorialGridAt) {
      engine.tutorialGridAt = performance.now();
      lastGridDotTime = 0;
    }
    if (
      engine.tutorialGridAt &&
      !engine.tutorialMoveShown &&
      performance.now() - engine.tutorialGridAt >= TUTORIAL_GRID_GROW * (1 - TUTORIAL_GRID_RING) * 1000
    ) {
      engine.tutorialMoveShown = true;
      beginTutorialOthers();
    }
  }

  function syncTutorialFieldAppear() {
    if (engine.mode !== "tutorial" || !engine.floaters.length) return;
    const now = performance.now();
    const fade = TUTORIAL_FIELD_FADE * 1000;
    for (const floater of engine.floaters) {
      if (!floater.appearAt) continue;
      const t = easeOut(clamp((now - floater.appearAt) / fade, 0, 1));
      floater.opacity = t;
      floater.visualScale = 0.12 + 0.88 * t;
    }
  }

  function beginTutorialOthers(opts) {
    if (!playing || engine.mode !== "tutorial") return;
    const retry = !!(opts && opts.retry);
    const reason = opts && opts.reason;
    engine.tutorialHunt = retry;
    engine.tutorialHudOn = false;
    engine.tutorialHudHold = true;
    engine.tutorialRetryHint = false;
    engine.tutorialKeepCopy = retry;
    engine.tutorialHintReady = false;
    engine.tutorialTour = false;
    hud.classList.add("hidden");
    hud.classList.remove("tutorial-hide-hint");
    holdTutorialHudButtons();
    if (retry) {
      engine.curtain = false;
      engine.introLock = false;
      engine.tutorialLetterAlpha = 1;
      engine.tutorialStrobe = true;
      engine.tutorialGlow = 1;
      engine.resetTutorialSnake();
      dismissTutorialPrompt({ keepLine: true });
    }
    engine.spawnTutorialOthers();
    if (retry) {
      playTutorialLine(reason === "edge" ? "Don't touch the edge." : "Wrong letter, eat n", {
        above: true,
        hold: 1400,
        done() {
          engine.tutorialKeepCopy = false;
          engine.tutorialRetryHint = false;
        },
      });
      unlockTutorialHunt();
      return;
    }
    playTutorialLine("Alone, it meant nothing.", {
      above: true,
      hold: 1000,
      done: showTutorialCursor,
    });
  }

  function tutorialSeen() {
    try {
      return localStorage.getItem(TUTORIAL_KEY) === "1";
    } catch (_) {
      return false;
    }
  }

  function markTutorialSeen() {
    try {
      localStorage.setItem(TUTORIAL_KEY, "1");
    } catch (_) {
      /* private mode still skips auto-start after this session */
    }
  }

  function cancelTutorialHandSteer() {
    const pending = tutorialHandSteer;
    if (!pending) return;
    tutorialHandSteer = null;
    clearTimeout(pending.timer);
    pending.hand.removeEventListener("animationend", pending.onEnd);
  }

  function armTutorialHandSteer() {
    cancelTutorialHandSteer();
    const hand = document.getElementById("tutorial-hand");
    if (!hand) {
      unlockTutorialHunt();
      return;
    }
    const open = () => {
      if (!tutorialHandSteer || tutorialHandSteer.open !== open) return;
      cancelTutorialHandSteer();
      if (!playing || engine.mode !== "tutorial") return;
      unlockTutorialHunt();
    };
    const onEnd = (event) => {
      if (event.target !== hand || event.animationName !== "tutorial-cursor-in") return;
      open();
    };
    tutorialHandSteer = { hand, onEnd, open, timer: setTimeout(open, 420) };
    hand.addEventListener("animationend", onEnd);
  }

  function clearTutorialQuote() {
    cancelTutorialHandSteer();
    if (tutorialQuoteTimer) {
      clearTimeout(tutorialQuoteTimer);
      tutorialQuoteTimer = 0;
    }
    if (tutorialTypeTimer) {
      clearInterval(tutorialTypeTimer);
      tutorialTypeTimer = 0;
    }
    if (tutorialLoopTimer) {
      clearTimeout(tutorialLoopTimer);
      tutorialLoopTimer = 0;
    }
    tutorialLine.classList.add("hidden");
    tutorialLine.classList.remove("out", "on", "above");
    tutorialSkip.classList.add("hidden");
    tutorialSteer.classList.add("hidden");
    tutorialSteer.classList.remove("show");
    tutorialCursor.classList.add("hidden");
    tutorialCursor.classList.remove("show");
    resetSteerLineCopy();
    clearTutorialHudPulses();
    tutorialHudButtons().forEach((btn) => btn.classList.remove("hud-wait"));
  }

  function revealTutorialLetter() {
    if (!playing || engine.mode !== "tutorial") return;
    engine.curtain = false;
    engine.introLock = true;
    engine.tutorialLetterAt = performance.now();
    engine.tutorialLetterAlpha = 0;
    engine.tutorialStrobe = false;
    engine.tutorialGlow = 0;
    engine.tutorialStrobeAt = 0;
    engine.tutorialGridAt = 0;
    engine.tutorialMoveShown = false;
    engine.tutorialHunt = false;
    engine.tutorialHudHold = false;
    engine.tutorialHudOn = false;
    engine.tutorialRetryHint = false;
    engine.tutorialHintReady = false;
    hud.classList.add("hidden");
    tutorialSkip.classList.remove("hidden");
    markTutorialSeen();
    audio.playClip(audio.url("E3", "aac", "Eating"));
  }

  function tutorialCopyVisible() {
    return (
      !tutorialLine.classList.contains("hidden") ||
      tutorialSteer.classList.contains("show") ||
      tutorialSteerLine.classList.contains("show")
    );
  }

  function syncTutorialMuteEat() {
    if (engine.mode !== "tutorial") {
      engine.tutorialMuteEat = false;
      return;
    }
    const mute = tutorialCopyVisible();
    if (mute && !engine.tutorialMuteEat) engine.cancelIngests();
    engine.tutorialMuteEat = mute;
  }

  function setTutorialSlowMo(on) {
    if (on || document.documentElement.classList.contains("tutorial-exit")) {
      engine.timeScale = 0.2;
      audio.setRate(HINT_MUSIC_RATE);
      syncTutorialMuteEat();
      return;
    }
    if (!hintLine.classList.contains("hidden") || tutorialCopyVisible()) {
      syncTutorialMuteEat();
      return;
    }
    if (engine.isDead || engine.hasWon) return;
    engine.timeScale = 1;
    syncMusicRate();
    syncTutorialMuteEat();
  }

  function keepTutorialCopy() {
    return !!(engine.tutorialRetryHint || engine.tutorialKeepCopy);
  }

  function fillTutorialCopy(el, text) {
    const src = {
      hint: "assets/icons/hint-off.svg?v=20",
      purge: "assets/icons/purge.svg?v=21",
      boost: "assets/icons/boost.svg?v=20",
      pause: "assets/icons/pause.svg?v=20",
    };
    const parts = String(text).split(/(\{\{(?:hint|purge|boost|pause)\}\})/g);
    el.replaceChildren();
    for (const part of parts) {
      const icon = part === "{{hint}}" ? "hint" : part === "{{purge}}" ? "purge" : part === "{{boost}}" ? "boost" : part === "{{pause}}" ? "pause" : "";
      if (!icon) {
        if (part) el.append(part);
        continue;
      }
      const mark = document.createElement("img");
      mark.src = src[icon];
      mark.alt = "";
      mark.className = `tutorial-line-icon tutorial-line-icon-${icon}`;
      mark.setAttribute("aria-hidden", "true");
      el.append(mark);
    }
  }

  function tutorialUsesTouch() {
    if (window.matchMedia("(pointer: coarse)").matches) return true;
    return isMobileShareDevice();
  }

  function syncTutorialSteerMode() {
    const touch = tutorialUsesTouch();
    document.documentElement.classList.toggle("mobile-steer", touch);
    steerLine.textContent = touch
      ? "Touch and drag to steer"
      : "Hold left click to steer or use WASD keys";
    if (tutorialSteerLine.classList.contains("copy")) return;
    tutorialSteerLine.innerHTML = touch
      ? "Use your finger to<br>move the s towards n."
      : "Use your mouse or WASD to<br>move the s towards n";
  }

  function resetSteerLineCopy() {
    tutorialSteerLine.classList.remove("copy", "on", "out", "show");
    syncTutorialSteerMode();
  }

  function playTutorialLine(text, opts) {
    const done = opts && opts.done;
    const mid = opts && opts.mid;
    const begin = opts && opts.begin;
    const above = !!(opts && opts.above);
    const hold = opts && opts.hold != null ? opts.hold : TUTORIAL_HOLD_MS;
    const line = above ? tutorialSteerLine : tutorialLine;
    if (above) {
      tutorialLine.classList.add("hidden");
      tutorialLine.classList.remove("out", "on", "above");
      tutorialSteerLine.classList.add("copy");
      const span = document.createElement("span");
      span.className = "tutorial-copy-text";
      fillTutorialCopy(span, text);
      tutorialSteerLine.replaceChildren(span);
    } else {
      const span = tutorialLine.querySelector("span");
      if (span) span.textContent = text;
      tutorialLine.classList.remove("above");
      resetSteerLineCopy();
    }
    line.classList.remove("hidden", "out", "on");
    void line.offsetWidth;
    line.classList.add("on");
    if (above) line.classList.add("show");
    setTutorialSlowMo(true);
    if (begin) begin();
    if (!done && !mid) return;
    tutorialQuoteTimer = setTimeout(() => {
      if (mid) mid();
      if (!done) return;
      tutorialQuoteTimer = setTimeout(() => {
        line.classList.add("out");
        tutorialQuoteTimer = setTimeout(() => {
          line.classList.remove("out", "on", "above", "show");
          if (above) resetSteerLineCopy();
          else {
            line.classList.add("hidden");
            line.classList.remove("out", "on", "above");
          }
          done();
          setTutorialSlowMo(false);
        }, TUTORIAL_FADE_MS);
      }, hold);
    }, TUTORIAL_REVEAL_MS);
  }

  function showTutorialCursor() {
    if (!playing || engine.mode !== "tutorial") return;
    resetSteerLineCopy();
    tutorialSteer.classList.remove("hidden", "show");
    tutorialCursor.classList.remove("hidden", "show");
    void tutorialSteer.offsetWidth;
    tutorialSteer.classList.add("show");
    tutorialCursor.classList.add("show");
    setTutorialSlowMo(true);
    if (tutorialUsesTouch()) armTutorialHandSteer();
    else unlockTutorialHunt();
    if (tutorialLoopTimer) {
      clearTimeout(tutorialLoopTimer);
      tutorialLoopTimer = 0;
    }
  }

  function unlockTutorialHunt() {
    if (!playing || engine.mode !== "tutorial") return;
    engine.curtain = false;
    engine.introLock = false;
    engine.tutorialHunt = true;
    engine.tutorialSteerReady = true;
    engine.tutorialHudHold = true;
    engine.tutorialHudOn = false;
    engine.tutorialLetterAlpha = 1;
    engine.awaitingSteer = true;
    engine.spawnProtect = 0.4;
    engine.lastTimestamp = null;
    hud.classList.add("hidden");
    tutorialSkip.classList.remove("hidden");
    canvas.tabIndex = 0;
    try {
      canvas.focus({ preventScroll: true });
    } catch (_) {
      canvas.focus();
    }
  }

  function dismissTutorialPrompt(opts) {
    const keepLine = !!(opts && opts.keepLine);
    if (!keepLine && tutorialQuoteTimer) {
      clearTimeout(tutorialQuoteTimer);
      tutorialQuoteTimer = 0;
    }
    if (tutorialLoopTimer) {
      clearTimeout(tutorialLoopTimer);
      tutorialLoopTimer = 0;
    }
    if (!keepLine) {
      tutorialLine.classList.add("hidden");
      tutorialLine.classList.remove("out", "on", "above");
      resetSteerLineCopy();
    }
    tutorialSteer.classList.add("hidden");
    tutorialSteer.classList.remove("show");
    tutorialCursor.classList.add("hidden");
    tutorialCursor.classList.remove("show");
    if (keepLine) setTutorialSlowMo(true);
    else setTutorialSlowMo(false);
  }

  function restartTutorialHunt(reason) {
    if (!playing || engine.mode !== "tutorial") return;
    beginTutorialOthers({ retry: true, reason });
  }

  function tutorialHudButtons() {
    return [hintBtn, purgeBtn, boostBtn, pauseBtn];
  }

  function clearTutorialHudPulses() {
    tutorialHudButtons().forEach((btn) => btn.classList.remove("hud-pulse"));
  }

  function holdTutorialHudButtons() {
    tutorialHudButtons().forEach((btn) => {
      btn.classList.add("hud-wait");
      btn.classList.remove("hud-pulse");
    });
  }

  function pulseTutorialHudButton(btn) {
    clearTutorialHudPulses();
    btn.classList.remove("hud-wait");
    void btn.offsetWidth;
    btn.classList.add("hud-pulse");
  }

  function revealTutorialHud() {
    if (!playing || engine.mode !== "tutorial") return;
    engine.tutorialHudOn = true;
    engine.tutorialTour = true;
    engine.tutorialRetryHint = false;
    engine.tutorialHintReady = false;
    engine.awaitingSteer = false;
    dismissTutorialPrompt();
    playTutorialLine("Congo! collect the rest of the letters to finish the word", {
      above: true,
      hold: 400,
      mid: revealTutorialBoxes,
      done: showTutorialHintPrompt,
    });
  }

  function revealTutorialBoxes() {
    if (!playing || engine.mode !== "tutorial") return;
    engine.tutorialHudHold = false;
    engine.tutorialHintReady = false;
    tutorialSkip.classList.add("hidden");
    holdTutorialHudButtons();
    hud.classList.remove("hidden");
    hud.classList.remove("tutorial-hide-hint");
    updateHud();
  }

  function showTutorialHintPrompt() {
    if (!playing || engine.mode !== "tutorial") return;
    playTutorialLine(tutorialUsesTouch() ? "Tap {{hint}} for hints and clues" : "Tap {{hint}} or press E for hints and clues", {
      above: true,
      hold: 400,
      begin() {
        engine.tutorialHintReady = true;
        pulseTutorialHudButton(hintBtn);
      },
      done: showTutorialPurgePrompt,
    });
  }

  function showTutorialPurgePrompt() {
    if (!playing || engine.mode !== "tutorial") return;
    playTutorialLine(tutorialUsesTouch() ? "Tap {{purge}} to spit out your wrong letters" : "Tap {{purge}} or press C to spit out your wrong letters", {
      above: true,
      hold: 400,
      begin() {
        pulseTutorialHudButton(purgeBtn);
      },
      done: showTutorialBoostPrompt,
    });
  }

  function showTutorialBoostPrompt() {
    if (!playing || engine.mode !== "tutorial") return;
    playTutorialLine("Tap {{boost}} or press Z for a short burst of speed", {
      above: true,
      hold: 400,
      begin() {
        pulseTutorialHudButton(boostBtn);
      },
      done: showTutorialPausePrompt,
    });
  }

  function showTutorialPausePrompt() {
    if (!playing || engine.mode !== "tutorial") return;
    playTutorialLine(tutorialUsesTouch() ? "Tap {{pause}} to pause the game." : "Tap {{pause}} or press Q/Space to pause the game.", {
      above: true,
      hold: 400,
      begin() {
        pulseTutorialHudButton(pauseBtn);
      },
      done: startTutorialPlay,
    });
  }

  function startTutorialPlay() {
    if (!playing || engine.mode !== "tutorial") return;
    clearTutorialHudPulses();
    tutorialHudButtons().forEach((btn) => btn.classList.remove("hud-wait"));
    engine.tutorialTour = false;
    engine.tutorialHudHold = false;
    engine.tutorialWrongWordLock = false;
    engine.tutorialKeepCopy = false;
    engine.curtain = false;
    engine.introLock = false;
    engine.tutorialHunt = true;
    engine.awaitingSteer = false;
    engine.lastTimestamp = null;
    engine.refreshCanPurge();
    engine.tutorialBed = true;
    setTutorialSlowMo(false);
    audio.playBed();
  }

  function onTutorialEdge() {
    if (!playing || engine.mode !== "tutorial") return;
    if (engine.tutorialHudOn) {
      onTutorialEdgeAfterHud();
      return;
    }
    restartTutorialHunt("edge");
  }

  function onTutorialEdgeAfterHud() {
    if (!playing || engine.mode !== "tutorial" || engine.tutorialEdgeLock) return;
    engine.tutorialEdgeLock = true;
    engine.tutorialRetryHint = false;
    engine.tutorialKeepCopy = true;
    engine.tutorialHudOn = true;
    engine.tutorialHunt = true;
    engine.tutorialHudHold = false;
    engine.tutorialTour = false;
    engine.curtain = false;
    engine.introLock = false;
    engine.isDead = false;
    engine.resetTutorialSnake();
    engine.awaitingSteer = false;
    engine.spawnTutorialOthers();
    hud.classList.remove("hidden");
    playTutorialLine("Don't touch the edge.", {
      above: true,
      hold: 1600,
      done() {
        engine.tutorialKeepCopy = false;
        engine.tutorialEdgeLock = false;
        startTutorialPlay();
      },
    });
  }

  function onTutorialWrongWord() {
    if (!playing || engine.mode !== "tutorial" || engine.tutorialWrongWordLock || engine.tutorialWordDone()) return;
    engine.tutorialWrongWordLock = true;
    engine.tutorialRetryHint = false;
    engine.tutorialKeepCopy = true;
    engine.tutorialHudOn = true;
    engine.tutorialHunt = true;
    engine.tutorialHudHold = false;
    engine.tutorialTour = false;
    engine.curtain = false;
    engine.introLock = false;
    engine.resetTutorialSnake();
    engine.awaitingSteer = false;
    engine.spawnTutorialOthers();
    hud.classList.remove("hidden");
    playTutorialLine("That's not the correct word. try again", {
      above: true,
      hold: 1600,
      done() {
        engine.tutorialKeepCopy = false;
        engine.tutorialWrongWordLock = false;
        startTutorialPlay();
      },
    });
  }

  function fadeTutorialToHome() {
    if (!playing || engine.mode !== "tutorial") return;
    engine.tutorialMuteEat = true;
    setTutorialSlowMo(true);
    document.documentElement.classList.add("tutorial-exit");
    showStartRoot();
    start.classList.add("tutorial-home-in");
    start.classList.remove("hidden");
    tutorialQuoteTimer = setTimeout(goHome, 850);
  }

  function onTutorialWin() {
    if (!playing || engine.mode !== "tutorial" || engine.hasWon) return;
    engine.tutorialTour = false;
    dismissTutorialPrompt();
    hud.classList.add("hidden");
    tutorialSkip.classList.add("hidden");
    engine.win("Mighty wordsmith, Thy training is complete. The serpent awaits.");
  }

  function beginTutorialQuote() {
    engine.curtain = true;
    engine.introLock = true;
    engine.floaters = [];
    engine.activeFloaters = [];
    engine.tutorialStrobe = false;
    engine.tutorialGlow = 0;
    engine.tutorialStrobeAt = 0;
    engine.tutorialLetterAlpha = 0;
    engine.tutorialLetterAt = 0;
    engine.tutorialGridAt = 0;
    engine.tutorialMoveShown = false;
    engine.tutorialHunt = false;
    engine.tutorialHudHold = false;
    engine.tutorialHudOn = false;
    engine.tutorialRetryHint = false;
    engine.tutorialHintReady = false;
    engine.tutorialTour = false;
    hud.classList.add("hidden");
    hud.classList.remove("tutorial-hide-hint");
    holdTutorialHudButtons();
    resetSteerLineCopy();
    tutorialLine.classList.add("hidden");
    tutorialLine.classList.remove("out", "on", "above");
    tutorialSteer.classList.add("hidden");
    tutorialSteer.classList.remove("show");
    tutorialCursor.classList.add("hidden");
    tutorialCursor.classList.remove("show");
    tutorialSkip.classList.remove("hidden");
    audio.pauseAll();
    audio.stopBed();
    audio.stopLobby();
    audio.playAmbience();
    playTutorialLine("At first, there was a letter.", {
      done() {
        tutorialQuoteTimer = setTimeout(revealTutorialLetter, TUTORIAL_BEFORE_LETTER_MS);
      },
    });
  }

  function supabaseHeaders(extra) {
    return Object.assign({ apikey: SUPABASE_KEY }, extra || {});
  }

  function syncLeaderboardName() {
    PlayerIdentity.ensure();
    const playerId = PlayerIdentity.id;
    const name = PlayerIdentity.name;
    if (!playerId || !name) return;
    fetch(`${SUPABASE_SCORES}?player_id=eq.${encodeURIComponent(playerId)}`, {
      method: "PATCH",
      headers: supabaseHeaders({
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      }),
      body: JSON.stringify({ name }),
    }).catch(() => {});
  }

  function submitDailyLeaderboard(state) {
    if (!state || !state.dateKey || !state.word) return;
    const scoreValue = Math.max(0, Number(state.best) || 0);
    if (!(scoreValue > 0) && !state.locked) return;
    PlayerIdentity.ensure();
    const playerId = PlayerIdentity.id;
    const dateKey = state.dateKey;
    const row = {
      date_key: dateKey,
      player_id: playerId,
      name: PlayerIdentity.name,
      word: String(state.word || "").toLowerCase(),
      score: scoreValue,
      won: !!state.locked,
      updated_at: Date.now(),
    };
    const jsonHeaders = supabaseHeaders({
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    });
    const existingUrl = `${SUPABASE_SCORES}?date_key=eq.${encodeURIComponent(dateKey)}&player_id=eq.${encodeURIComponent(playerId)}&select=score`;
    fetch(existingUrl, { headers: supabaseHeaders() })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((rows) => {
        const prev = Array.isArray(rows) && rows[0];
        if (!prev) {
          return fetch(SUPABASE_SCORES, {
            method: "POST",
            headers: jsonHeaders,
            body: JSON.stringify(row),
          });
        }
        return fetch(
          `${SUPABASE_SCORES}?date_key=eq.${encodeURIComponent(dateKey)}&player_id=eq.${encodeURIComponent(playerId)}`,
          { method: "PATCH", headers: jsonHeaders, body: JSON.stringify(row) }
        );
      })
      .catch(() => {});
  }

  function persistDailyScore(opts) {
    if (!playing || engine.mode !== "dailyWord" || !dailyRun || dailyRun.scored) return 0;
    const finished = engine.isDead || engine.hasWon;
    if (!finished && !(opts && opts.force)) return 0;
    const won = !!engine.hasWon;
    const runScore = score.total(won, "dailyWord");
    const delta = DailyProgress.applyAttempt(runScore, won, dailyRun.dayIndex, dailyRun.dateKey);
    dailyRun.scored = true;
    const state = DailyProgress.state;
    if (state && (state.best > 0 || won)) submitDailyLeaderboard(state);
    return delta;
  }

  function startRun(mode, opts) {
    persistDailyScore();
    clearTutorialQuote();
    currentMode = mode;
    const skipIntro = !!(opts && opts.skipIntro);
    if (mode === "tutorial") {
      dailyRun = null;
      currentPuzzle = TUTORIAL_PUZZLE;
    } else if (mode === "dailyWord") {
      const progress = DailyProgress.ensure();
      dailyRun = { dayIndex: progress.dayIndex, dateKey: progress.dateKey, scored: false };
      currentPuzzle = bank.puzzleByWord(progress.word) || { word: progress.word, hints: [] };
    } else {
      dailyRun = null;
      currentPuzzle = bank.next();
    }
    const { w, h } = sizeCanvas();
    engine.configure(w, h, mode, currentPuzzle);
    if (mode !== "tutorial" && settings.speed != null) {
      engine.cruiseSpeed = settings.speed;
      engine.speed = settings.speed;
    }
    applyTrippyPace();
    if (mode === "tutorial") {
      engine.cruiseSpeed = MODE.tutorial.cruise;
      engine.speed = MODE.tutorial.cruise;
    }
    score.reset(engine.word.length);
    engine.onLetterSwallowed = (ok) => score.letter(ok);
    engine.onWordScored = () => {
      score.wordBonus += 10;
    };
    engine.onLetterEaten = () => audio.playEat(engine.mode === "classic");
    engine.onFireworkBurst = () => audio.playWinFireworks();
    engine.onTutorialHuntMiss = () => restartTutorialHunt("letter");
    engine.onTutorialHuntHit = revealTutorialHud;
    engine.onTutorialHuntEdge = onTutorialEdge;
    engine.onTutorialWrongWord = onTutorialWrongWord;
    engine.onTutorialWin = onTutorialWin;
    hintIndex = 0;
    midLineShown = false;
    midLineActive = false;
    dailySpoilerRevealed = false;
    cancelHintTimer();
    hintLine.classList.add("hidden");
    hideDailySpoiler();
    engine.timeScale = 1;
    playing = true;
    paused = false;
    overlayOpen = false;
    lossOverlayAt = 0;
    canvas.tabIndex = 0;
    try {
      canvas.focus({ preventScroll: true });
    } catch (_) {
      canvas.focus();
    }
    pauseBtn.classList.remove("playing");
    pauseBtn.setAttribute("aria-label", "pause");
    cancelEpitaphType();
    cancelWinFlash();
    overEl.classList.remove("win");
    endLossFade();
    showStartRoot();
    start.classList.add("hidden");
    start.classList.remove("over-run");
    pauseEl.classList.add("hidden");
    overEl.classList.add("hidden");
    overEl.classList.remove("settings-open");
    closeShareChoices();
    hud.classList.toggle("hidden", mode === "tutorial" && (!skipIntro || engine.introLock));
    hud.classList.remove("tutorial-hide-hint");
    lastNow = 0;
    gridDotCrush = new Map();
    lastGridDotTime = 0;
    clearMotionTrail();
    audio.resetEatCycle();
    if (mode === "tutorial" && !skipIntro) {
      audio.stopBed();
      beginTutorialQuote();
    } else {
      audio.unlock();
      engine.curtain = false;
      engine.introLock = false;
      engine.tutorialStrobe = true;
      engine.tutorialLetterAlpha = 1;
      if (mode === "tutorial") {
        engine.spawnTutorialOthers({ instant: true });
        engine.tutorialHunt = true;
        engine.tutorialSteerReady = true;
        engine.tutorialBed = true;
        engine.tutorialHudOn = true;
        engine.tutorialHintReady = true;
        engine.tutorialTour = false;
        tutorialHudButtons().forEach((btn) => btn.classList.remove("hud-wait"));
      }
      audio.playEffect("gamestart", "m4a");
      audio.playBed();
    }
    updateHud();
  }

  function goHome() {
    persistDailyScore({ force: true });
    document.documentElement.classList.remove("tutorial-exit");
    start.classList.remove("tutorial-home-in");
    clearTutorialQuote();
    engine.curtain = false;
    engine.introLock = false;
    dailyRun = null;
    playing = false;
    paused = false;
    overlayOpen = false;
    lossOverlayAt = 0;
    pauseBtn.classList.remove("playing");
    pauseBtn.setAttribute("aria-label", "pause");
    cancelEpitaphType();
    cancelWinFlash();
    overEl.classList.remove("win", "tutorial-finish", "settings-open");
    endLossFade();
    cancelHintTimer();
    hintLine.classList.add("hidden");
    hideDailySpoiler();
    endPointerSteer();
    hud.classList.add("hidden");
    hud.classList.remove("tutorial-hide-hint");
    pauseEl.classList.add("hidden");
    overEl.classList.add("hidden");
    closeShareChoices();
    showStartRoot();
    start.classList.remove("hidden");
    start.classList.remove("over-run");
    audio.stopBed();
    audio.playLobby();
    gridDotCrush = new Map();
    lastGridDotTime = 0;
    clearMotionTrail();
  }

  function showOver() {
    overlayOpen = true;
    endPointerSteer();
    const total = score.total(engine.hasWon, engine.mode);
    if (engine.mode === "dailyWord") {
      persistDailyScore();
      ScoreBoard.remember(engine.word && engine.word.join(""), total, engine.hasWon);
    } else if (engine.mode !== "tutorial") {
      ScoreBoard.saveRun(engine.word && engine.word.join(""), total, engine.hasWon);
    }
    overEl.classList.remove("hidden", "settings-open");
    if (engine.mode === "tutorial" && engine.hasWon) overEl.classList.add("tutorial-finish");
    if (engine.hasWon) endLossFade();
    else beginLossFade();
    closeShareChoices();
    fillOverScreen(engine.hasWon, total, engine.epitaph || "", true);
    balanceScoreGaps();
    refreshShareTaunt();
    warmShareImage();
    if (engine.hasWon) {
      hud.classList.add("hidden");
      playWinFlash();
    }
    if (showsDailyLossSpoiler()) {
      clearHint();
      dailySpoilerRevealed = false;
      syncDailySpoiler();
    }
  }

  function endLossFade() {
    overEl.removeEventListener("animationend", onLossFadeEnd);
    overEl.classList.remove("loss-in");
  }

  function onLossFadeEnd(event) {
    if (event.target !== overEl) return;
    endLossFade();
  }

  function beginLossFade() {
    endLossFade();
    void overEl.offsetWidth;
    overEl.classList.add("loss-in");
    overEl.addEventListener("animationend", onLossFadeEnd);
  }

  function fillOverScreen(didWin, total, epitaph, type) {
    overEl.classList.toggle("win", !!didWin);
    const banner = didWin ? "Victory!" : "Vanquished!";
    overBanner.textContent = banner;
    overBannerSizer.textContent = banner;
    overScore.textContent = String(total);
    overScore.classList.remove("hidden");
    const lines = prepareEpitaphText(epitaph || "");
    const afterType = didWin && engine.mode === "tutorial"
      ? () => {
          if (tutorialQuoteTimer) clearTimeout(tutorialQuoteTimer);
          tutorialQuoteTimer = setTimeout(fadeTutorialToHome, 2500);
        }
      : null;
    if (type) typeEpitaph(lines, afterType);
    else {
      cancelEpitaphType();
      paintEpitaph(epitaphSizer, lines);
      paintEpitaph(epitaphEl, lines);
      if (afterType) afterType();
    }
    if (!overEl.classList.contains("hidden")) balanceScoreGaps();
  }

  const SHARE_SIZE = 1080;
  const SHARE_FRAME_INSET = Math.round(SHARE_SIZE * 0.032);
  const SHARE_BANNER_SIZE = 110;
  const SHARE_SCORE_SIZE = 150;
  const SHARE_EPITAPH_SIZE = 46;
  const SHARE_SITE = "https://www.snakespeare.xyz/";
  const SHARE_SITE_LABEL = "www.snakespeare.xyz";
  let shareCardTaunt = "";
  const SHARE_TAUNTS = [
    "Bethink thou canst doth better?",
    "Beat this, if thou darest.",
    "Wilt thou fare any better?",
    "Prove thy wit greater than mine.",
    "Thy turn, knave.",
    "Canst thou endure longer?",
    "Think thou art sharper?",
    "Thy turn. Prove thyself sharper still.",
    "Most would fare no better. Perhaps thou art most.",
  ];
  const SHARE_SCORE_DIGITS = ["0️⃣", "1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣"];
  const SHARE_FRAME_SRC = "assets/frame.svg";
  let sharingResult = false;
  let shareImagePromise = null;
  let shareFrameSvg = null;
  let shareFrameLoad = null;

  function loadShareFrameSvg() {
    if (shareFrameLoad) return shareFrameLoad;
    shareFrameLoad = fetch(SHARE_FRAME_SRC)
      .then((res) => (res.ok ? res.text() : Promise.reject()))
      .then((text) => {
        shareFrameSvg = text;
        return text;
      })
      .catch(() => {
        shareFrameSvg = "";
        return "";
      });
    return shareFrameLoad;
  }

  function shareFrameImage() {
    return loadShareFrameSvg().then((text) => {
      if (!text) return null;
      const colored = text.replace(/fill="white"/gi, `fill="${INK}"`);
      const url = URL.createObjectURL(new Blob([colored], { type: "image/svg+xml" }));
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(url);
          resolve(img);
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          resolve(null);
        };
        img.src = url;
      });
    });
  }

  loadShareFrameSvg();
  const overActions = document.getElementById("over-actions");
  const shareActions = document.getElementById("share-actions");
  const shareSocials = document.getElementById("share-socials");

  function resetShareLabels(root) {
    if (!root) return;
    root.querySelectorAll("[data-label]").forEach((button) => {
      button.textContent = button.dataset.label;
    });
  }

  function openShareChoices() {
    overActions.classList.add("hidden");
    shareSocials.classList.add("hidden");
    shareActions.classList.remove("hidden");
  }

  function openShareSocials() {
    overActions.classList.add("hidden");
    shareActions.classList.add("hidden");
    shareSocials.classList.remove("hidden");
  }

  function closeShareChoices() {
    shareActions.classList.add("hidden");
    shareSocials.classList.add("hidden");
    overActions.classList.remove("hidden");
    resetShareLabels(shareActions);
    resetShareLabels(shareSocials);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function shareScoreDigits(total) {
    const n = Math.trunc(Math.abs(Number(total) || 0));
    const digits = String(n)
      .split("")
      .map((digit) => SHARE_SCORE_DIGITS[digit] || digit)
      .join("");
    return Number(total) < 0 ? `➖${digits}` : digits;
  }

  function refreshShareTaunt() {
    shareCardTaunt = pick(SHARE_TAUNTS);
    return shareCardTaunt;
  }

  function ensureShareTaunt() {
    return shareCardTaunt || refreshShareTaunt();
  }

  function shareCaptionParts() {
    const taunt = ensureShareTaunt();
    const digits = shareScoreDigits(score.total(engine.hasWon, engine.mode));
    return {
      text: `${taunt}🐍\n${digits}\n${SHARE_SITE}`,
      html: `<div>${escapeHtml(taunt)}🐍<br>${digits}<br><a href="${SHARE_SITE}">${SHARE_SITE}</a></div>`,
    };
  }

  function sharePlatformUrl(url, caption) {
    const text = caption && caption.text;
    if (!text) return url;
    if (url.includes("whatsapp")) return `https://web.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    if (url.includes("x.com") || url.includes("twitter.com")) {
      return xComposeUrl(caption);
    }
    return url;
  }

  function shareClipboardItem(caption) {
    const image = renderResultShareBlob();
    const types = { "image/png": image };
    if (caption) {
      types["text/plain"] = Promise.resolve(new Blob([caption.text], { type: "text/plain" }));
      types["text/html"] = Promise.resolve(new Blob([caption.html], { type: "text/html" }));
    }
    try {
      return new ClipboardItem(types);
    } catch (_) {
      return new ClipboardItem({ "image/png": image });
    }
  }

  function writeShareClipboard(caption) {
    const mixed = shareClipboardItem(caption);
    return navigator.clipboard.write([mixed]).catch(() => {
      const imageOnly = new ClipboardItem({ "image/png": renderResultShareBlob() });
      return navigator.clipboard.write([imageOnly]);
    });
  }

  function flashShareLabel(button, label, duration) {
    if (!button) return;
    const previous = button.dataset.label || button.textContent;
    button.dataset.label = previous;
    button.textContent = label;
    window.setTimeout(() => {
      if (button.textContent === label) button.textContent = button.dataset.label || previous;
    }, duration || 1400);
  }

  function xComposeUrl(caption) {
    const text = caption && caption.text ? caption.text : "";
    return `https://x.com/compose/post?text=${encodeURIComponent(text)}`;
  }

  function warmShareImage() {
    shareImagePromise = new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    })
      .then(() => renderResultShareBlob())
      .catch(() => null);
  }

  function armXShare(button, caption) {
    const text = caption || shareCaptionParts();
    button.href = xComposeUrl(text);
    button.dataset.xArmed = "1";
    const ready = shareImagePromise || renderResultShareBlob();
    shareImagePromise = null;
    button._xWrite = ready
      .then((blob) => {
        if (!blob || !navigator.clipboard || typeof ClipboardItem !== "function") return false;
        // X pastes one clipboard type. The caption is in the link, so the clipboard carries only the image.
        return navigator.clipboard
          .write([new ClipboardItem({ "image/png": blob })])
          .then(() => true, () => false);
      })
      .catch(() => false);
  }

  function finishXShare(button, openAfterCopy) {
    const write = button._xWrite || Promise.resolve(false);
    button.dataset.xArmed = "";
    button._xWrite = null;
    warmShareImage();
    write.then((ok) => {
      flashShareLabel(button, ok ? "paste image" : "text only", 2400);
      if (!openAfterCopy) return;
      const tab = window.open(button.href, "_blank", "noopener");
      if (tab) tab.opener = null;
    });
  }

  function shareResultToX(button) {
    if (sharingResult) return;
    const caption = shareCaptionParts();
    button.href = xComposeUrl(caption);
    shareResultViaWebShare(caption).then((ok) => {
      if (ok) return;
      armXShare(button, caption);
      finishXShare(button, true);
    });
  }

  function shareView() {
    const stage = document.getElementById("share-stage");
    const rect = stage.getBoundingClientRect();
    const side = Math.max(1, rect.width || SHARE_SIZE);
    return {
      css: { w: side, h: Math.max(1, rect.height || SHARE_SIZE) },
      x: rect.left,
      y: rect.top,
      side,
      scale: SHARE_SIZE / side,
    };
  }

  function lockShareType(el, size) {
    if (!el) return;
    el.style.fontSize = `${size}px`;
    el.style.webkitTextSizeAdjust = "100%";
    el.style.textSizeAdjust = "100%";
  }

  function fillShareStage() {
    const stage = document.getElementById("share-stage");
    const copy = document.createElement("div");
    copy.className = "over-copy";

    const bannerText = overBanner.textContent || (engine.hasWon ? "Victory!" : "Vanquished!");
    const bannerSlot = document.createElement("p");
    bannerSlot.className = "over-banner-slot";
    const bannerSizer = document.createElement("span");
    bannerSizer.className = "over-banner-sizer";
    bannerSizer.setAttribute("aria-hidden", "true");
    bannerSizer.textContent = bannerText;
    const banner = document.createElement("span");
    banner.className = "over-banner";
    banner.textContent = bannerText;
    bannerSlot.append(bannerSizer, banner);

    const scoreEl = document.createElement("p");
    scoreEl.className = "over-score";
    if (engine.mode === "tutorial") {
      scoreEl.classList.add("hidden");
    } else {
      scoreEl.textContent = overScore.textContent || String(score.total(engine.hasWon, engine.mode));
    }

    const epitaphSlotEl = document.createElement("div");
    epitaphSlotEl.className = "epitaph-slot";
    const sizer = document.createElement("p");
    sizer.className = "epitaph-sizer";
    sizer.setAttribute("aria-hidden", "true");
    epitaphSlotEl.append(sizer);

    copy.append(bannerSlot, scoreEl, epitaphSlotEl);
    stage.replaceChildren(copy);

    lockShareType(bannerSizer, SHARE_BANNER_SIZE);
    lockShareType(banner, SHARE_BANNER_SIZE);
    lockShareType(scoreEl, SHARE_SCORE_SIZE);
    lockShareType(sizer, SHARE_EPITAPH_SIZE);
    sizer.style.lineHeight = "1.25";
    sizer.style.fontFamily = '"EB Garamond", Palatino, "Palatino Linotype", serif';
    paintEpitaph(sizer, wrapEpitaph(breakEpitaph(engine.epitaph || "")));
    return copy;
  }

  function clearShareStage() {
    const stage = document.getElementById("share-stage");
    if (stage) stage.replaceChildren();
  }

  function drawShareWorld(out) {
    const prevPaint = paint;
    const prevView = { w: engine.viewport.w, h: engine.viewport.h };
    const prevCam = { x: engine.camera.x, y: engine.camera.y };
    const prevCrush = gridDotCrush;
    const prevDotTime = lastGridDotTime;
    const cx = prevCam.x + prevView.w / 2;
    const cy = prevCam.y + prevView.h / 2;
    engine.viewport = { w: SHARE_SIZE, h: SHARE_SIZE };
    engine.camera = { x: cx - SHARE_SIZE / 2, y: cy - SHARE_SIZE / 2 };
    paint = out;
    out.setTransform(1, 0, 0, 1, 0, 0);
    try {
      drawPlayfield(SHARE_SIZE, SHARE_SIZE, { share: true });
    } finally {
      paint = prevPaint;
      engine.viewport = prevView;
      engine.camera = prevCam;
      gridDotCrush = prevCrush;
      lastGridDotTime = prevDotTime;
    }
  }

  function shareMeasure() {
    if (!shareMeasure.ctx) shareMeasure.ctx = document.createElement("canvas").getContext("2d");
    return shareMeasure.ctx;
  }

  function applyShareFont(ctx, style, scale) {
    const size = (parseFloat(style.fontSize) || 16) * scale;
    ctx.font = `${style.fontStyle || "normal"} ${style.fontWeight || 400} ${size}px ${style.fontFamily}`;
    ctx.fillStyle = style.color || INK;
    try {
      ctx.fontKerning = style.fontKerning === "none" ? "none" : "normal";
    } catch (_) {
      /* older canvas */
    }
    try {
      const spacing = style.letterSpacing;
      if (spacing && spacing !== "normal") {
        const px = parseFloat(spacing);
        ctx.letterSpacing = Number.isFinite(px) ? `${px * scale}px` : "0px";
      } else ctx.letterSpacing = "0px";
    } catch (_) {
      /* older canvas */
    }
  }

  function shareBaseline(style, rect, sample) {
    const fontSize = parseFloat(style.fontSize) || 16;
    const lineHeight = parseFloat(style.lineHeight);
    const measure = shareMeasure();
    measure.font = `${style.fontStyle || "normal"} ${style.fontWeight || 400} ${style.fontSize} ${style.fontFamily}`;
    const metrics = measure.measureText(sample || "Hg");
    const ascent = metrics.fontBoundingBoxAscent || metrics.actualBoundingBoxAscent || fontSize * 0.8;
    const leading = Number.isFinite(lineHeight) ? (lineHeight - fontSize) / 2 : 0;
    return rect.top + leading + ascent;
  }

  function fillShareText(ctx, text, x, y, scale) {
    ctx.save();
    ctx.shadowColor = CANVAS_COLOR;
    ctx.shadowBlur = 16 * scale;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = scale;
    ctx.fillText(text, x, y);
    ctx.restore();
    ctx.fillText(text, x, y);
  }

  function textLineRuns(textNode) {
    const text = textNode.textContent || "";
    const range = document.createRange();
    const lines = [];
    let start = 0;
    let lineTop = null;
    const push = (end) => {
      if (end <= start) return;
      const sample = text.slice(start, end);
      if (!/\S/.test(sample)) return;
      range.setStart(textNode, start);
      range.setEnd(textNode, end);
      const rect = range.getClientRects()[0] || range.getBoundingClientRect();
      if (rect && rect.width > 0) lines.push({ text: sample, rect });
    };
    for (let i = 0; i < text.length; i++) {
      if (text[i] === "\n") {
        push(i);
        start = i + 1;
        lineTop = null;
        continue;
      }
      range.setStart(textNode, i);
      range.setEnd(textNode, i + 1);
      const rect = range.getClientRects()[0];
      if (!rect || rect.width <= 0) continue;
      if (lineTop == null) lineTop = rect.top;
      else if (rect.top > lineTop + 1) {
        push(i);
        start = i;
        lineTop = rect.top;
      }
    }
    push(text.length);
    return lines;
  }

  function drawExactText(ctx, textNode, view, force) {
    const parent = textNode.parentElement;
    if (!parent) return;
    const style = getComputedStyle(parent);
    if (!force && (style.display === "none" || style.visibility === "hidden")) return;
    applyShareFont(ctx, style, view.scale);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    textLineRuns(textNode).forEach((line) => {
      const baseline = shareBaseline(style, line.rect, line.text);
      const x = (line.rect.left - view.x) * view.scale;
      const y = (baseline - view.y) * view.scale;
      fillShareText(ctx, line.text, x, y, view.scale);
    });
  }

  function drawExactCanvas(ctx, el, view) {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    ctx.drawImage(
      el,
      (rect.left - view.x) * view.scale,
      (rect.top - view.y) * view.scale,
      rect.width * view.scale,
      rect.height * view.scale
    );
  }

  function shareCopyBounds(root) {
    const rects = [];
    const add = (el) => {
      if (!el || el.classList.contains("hidden")) return;
      const style = getComputedStyle(el);
      if (style.display === "none") return;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 || rect.height > 0) rects.push(rect);
      el.querySelectorAll("canvas").forEach((canvasEl) => {
        const canvasRect = canvasEl.getBoundingClientRect();
        if (canvasRect.width > 0 || canvasRect.height > 0) rects.push(canvasRect);
      });
    };
    add(root.querySelector(".over-banner"));
    add(root.querySelector(".over-score"));
    add(root.querySelector(".epitaph-slot > p"));
    if (!rects.length) return null;
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    rects.forEach((rect) => {
      left = Math.min(left, rect.left);
      top = Math.min(top, rect.top);
      right = Math.max(right, rect.right);
      bottom = Math.max(bottom, rect.bottom);
    });
    return { left, top, right, bottom };
  }

  function drawExactTree(ctx, node, view, force) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (/\S/.test(node.textContent || "")) drawExactText(ctx, node, view, force);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.classList.contains("over-menu")) return;
    if (node.classList.contains("over-banner-sizer")) return;
    if (!force && (node.id === "epitaph-sizer" || node.classList.contains("epitaph-sizer"))) {
      drawExactTree(ctx, node, view, true);
      return;
    }
    if (node.id === "epitaph" || node.classList.contains("epitaph")) return;
    if (node.classList.contains("sr-only")) return;
    if (node.classList.contains("epitaph-initial") && node.parentElement?.querySelector("canvas")) return;
    const style = getComputedStyle(node);
    if (style.display === "none") return;
    if (!force && style.visibility === "hidden") return;
    if (node.tagName === "CANVAS") {
      drawExactCanvas(ctx, node, view);
      return;
    }
    for (const child of node.childNodes) drawExactTree(ctx, child, view, force);
  }

  const SHARE_EPITAPH_FAMILY = '"EB Garamond", Palatino, "Palatino Linotype", serif';

  function shareEpitaphSize() {
    return SHARE_EPITAPH_SIZE;
  }

  function shareTypeMetrics(weight, size, family, text, spacing) {
    const measure = shareMeasure();
    measure.font = `${weight} ${size}px ${family}`;
    try {
      measure.letterSpacing = spacing ? `${spacing}px` : "0px";
    } catch (_) {
      /* older canvas */
    }
    const hasText = !!(text && /\S/.test(text));
    const metrics = measure.measureText(hasText ? text : "Hg");
    return {
      width: hasText ? metrics.width : 0,
      ascent: metrics.fontBoundingBoxAscent || metrics.actualBoundingBoxAscent || size * 0.8,
      descent: metrics.fontBoundingBoxDescent || metrics.actualBoundingBoxDescent || size * 0.2,
      inkAscent: metrics.actualBoundingBoxAscent || size * 0.72,
      inkDescent: metrics.actualBoundingBoxDescent || size * 0.2,
    };
  }

  function applyShareType(ctx, weight, size, family, spacing) {
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = INK;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    try {
      ctx.letterSpacing = spacing ? `${spacing}px` : "0px";
    } catch (_) {
      /* older canvas */
    }
  }

  function shareEpitaphModel(sizer) {
    if (!sizer) return { lines: [], drop: null, body: false };
    const dropEl = sizer.querySelector(".epitaph-drop");
    const cap = dropEl && dropEl.querySelector("canvas");
    const body = !!sizer.querySelector(".epitaph-body");
    if (!cap) {
      const lines = (sizer.textContent || "")
        .split("\n")
        .filter((line) => /\S/.test(line))
        .map((line) => ({ kind: "text", text: line }));
      return { lines, drop: null, body };
    }
    let prefix = "";
    let rest = "";
    sizer.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) prefix += node.textContent || "";
      else if (node.classList && node.classList.contains("epitaph-body")) rest += node.textContent || "";
    });
    if (prefix.includes("\n")) {
      const lines = (sizer.textContent || "")
        .split("\n")
        .filter((line) => /\S/.test(line))
        .map((line) => ({ kind: "text", text: line }));
      return { lines, drop: null, body };
    }
    const height = parseFloat(dropEl.style.height) || 0;
    const layoutWidth = parseFloat(dropEl.style.width) || 0;
    const bodyLines = rest.split("\n");
    const first = bodyLines.shift() || "";
    const lines = [{ kind: "cap", prefix, text: first }];
    bodyLines.forEach((line) => {
      if (/\S/.test(line)) lines.push({ kind: "text", text: line });
    });
    return {
      lines,
      body,
      drop: {
        canvas: cap,
        cssW: parseFloat(cap.style.width) || layoutWidth,
        cssH: parseFloat(cap.style.height) || height,
        layoutWidth,
        marginRight: parseFloat(dropEl.style.marginRight) || 0,
        above: height - -(parseFloat(dropEl.style.verticalAlign) || 0),
      },
    };
  }

  function shareEpitaphLineWidth(line, drop, size) {
    if (line.kind === "cap" && drop) {
      return (
        shareTypeMetrics(500, size, SHARE_EPITAPH_FAMILY, line.prefix, 0).width +
        drop.layoutWidth +
        drop.marginRight +
        shareTypeMetrics(500, size, SHARE_EPITAPH_FAMILY, line.text, 0).width
      );
    }
    return shareTypeMetrics(500, size, SHARE_EPITAPH_FAMILY, line.text, 0).width;
  }

  function drawShareCardCopy(ctx, root) {
    const bannerText = root.querySelector(".over-banner")?.textContent || "";
    const scoreEl = root.querySelector(".over-score");
    const showScore = !!(scoreEl && !scoreEl.classList.contains("hidden") && /\S/.test(scoreEl.textContent || ""));
    const scoreText = showScore ? scoreEl.textContent : "";
    const model = shareEpitaphModel(root.querySelector(".epitaph-sizer"));
    const epitaphSize = SHARE_EPITAPH_SIZE;
    const bannerSpacing = -0.03 * SHARE_BANNER_SIZE;
    const scoreSpacing = -0.05 * SHARE_SCORE_SIZE;
    const banner = shareTypeMetrics(400, SHARE_BANNER_SIZE, FONT_NAME, bannerText, bannerSpacing);
    const score = showScore ? shareTypeMetrics(600, SHARE_SCORE_SIZE, FONT_NAME, scoreText, scoreSpacing) : null;
    const bannerLh = SHARE_BANNER_SIZE * 0.95;
    const scoreLh = SHARE_SCORE_SIZE * 0.9;
    const epiLh = epitaphSize * 1.25;
    const gap = 24;
    const bannerBaseline = (bannerLh - SHARE_BANNER_SIZE) / 2 + banner.ascent;
    let scoreBaseline = score ? bannerLh + gap + (scoreLh - SHARE_SCORE_SIZE) / 2 + score.ascent : 0;
    let scoreShift = 0;
    let slotShift = 0;
    let epiLineTop = bannerLh + (score ? gap + scoreLh + gap : gap);
    if (score && model.drop && model.body) {
      const above = scoreBaseline - score.inkAscent - (bannerBaseline + banner.inkDescent);
      const bodyFont = shareTypeMetrics(500, epitaphSize, SHARE_EPITAPH_FAMILY, "Hg", 0);
      const firstLine = model.lines[0];
      const firstWidth = firstLine ? shareEpitaphLineWidth(firstLine, model.drop, epitaphSize) : 0;
      const firstBaseline = epiLineTop + (epiLh - epitaphSize) / 2 + bodyFont.ascent;
      const canvasTop = firstBaseline - model.drop.above;
      const scoreLeft = -score.width / 2;
      const scoreRight = score.width / 2;
      const overlaps = (left, right) => right > scoreLeft + 8 && left < scoreRight - 8;
      const lineLeft = -firstWidth / 2;
      const prefixW = firstLine ? shareTypeMetrics(500, epitaphSize, SHARE_EPITAPH_FAMILY, firstLine.prefix || "", 0).width : 0;
      const capLeft = lineLeft + prefixW;
      const tops = [];
      if (overlaps(lineLeft, lineLeft + firstWidth)) tops.push(epiLineTop);
      const capOverlaps = overlaps(capLeft, capLeft + model.drop.cssW);
      if (capOverlaps) tops.push(canvasTop);
      const contentTop = (tops.length ? tops : [epiLineTop, canvasTop]).reduce((top, value) => Math.min(top, value), Infinity);
      const below = contentTop - (scoreBaseline + score.inkDescent);
      const capClearance = capOverlaps ? canvasTop - (scoreBaseline + score.inkDescent) : Infinity;
      let target = Math.max(40, above, below);
      if (Number.isFinite(capClearance)) target = Math.max(target, below + 16 - capClearance);
      scoreShift = target - above;
      slotShift = target - below;
    }
    scoreBaseline += scoreShift;
    epiLineTop += scoreShift + slotShift;
    const bodyFont = shareTypeMetrics(500, epitaphSize, SHARE_EPITAPH_FAMILY, "Hg", 0);
    const firstBaseline = epiLineTop + (epiLh - epitaphSize) / 2 + bodyFont.ascent;
    let left = banner.width ? -banner.width / 2 : 0;
    let right = banner.width ? banner.width / 2 : 0;
    let top = 0;
    let bottom = bannerLh;
    if (score) {
      left = Math.min(left, -score.width / 2);
      right = Math.max(right, score.width / 2);
      bottom = Math.max(bottom, bannerLh + gap + scoreShift + scoreLh);
    }
    model.lines.forEach((line, index) => {
      const width = shareEpitaphLineWidth(line, model.drop, epitaphSize);
      const baseline = firstBaseline + index * epiLh;
      left = Math.min(left, -width / 2);
      right = Math.max(right, width / 2);
      top = Math.min(top, epiLineTop + index * epiLh);
      bottom = Math.max(bottom, epiLineTop + (index + 1) * epiLh);
      if (line.kind === "cap" && model.drop) {
        const prefixW = shareTypeMetrics(500, epitaphSize, SHARE_EPITAPH_FAMILY, line.prefix || "", 0).width;
        const capLeft = -width / 2 + prefixW;
        top = Math.min(top, baseline - model.drop.above);
        bottom = Math.max(bottom, baseline - model.drop.above + model.drop.cssH);
        right = Math.max(right, capLeft + model.drop.cssW);
        left = Math.min(left, capLeft);
      }
    });
    const offsetX = SHARE_SIZE / 2 - (left + right) / 2;
    const offsetY = SHARE_SIZE / 2 - (top + bottom) / 2;
    if (/\S/.test(bannerText)) {
      applyShareType(ctx, 400, SHARE_BANNER_SIZE, FONT_NAME, bannerSpacing);
      fillShareText(ctx, bannerText, offsetX - banner.width / 2, offsetY + bannerBaseline, 1);
    }
    if (score) {
      applyShareType(ctx, 600, SHARE_SCORE_SIZE, FONT_NAME, scoreSpacing);
      fillShareText(ctx, scoreText, offsetX - score.width / 2, offsetY + scoreBaseline, 1);
    }
    model.lines.forEach((line, index) => {
      const width = shareEpitaphLineWidth(line, model.drop, epitaphSize);
      const baseline = offsetY + firstBaseline + index * epiLh;
      let x = offsetX - width / 2;
      applyShareType(ctx, 500, epitaphSize, SHARE_EPITAPH_FAMILY, 0);
      if (line.kind === "cap" && model.drop) {
        if (/\S/.test(line.prefix || "")) {
          fillShareText(ctx, line.prefix, x, baseline, 1);
          x += shareTypeMetrics(500, epitaphSize, SHARE_EPITAPH_FAMILY, line.prefix, 0).width;
        }
        ctx.drawImage(model.drop.canvas, x, baseline - model.drop.above, model.drop.cssW, model.drop.cssH);
        x += model.drop.layoutWidth + model.drop.marginRight;
      }
      if (/\S/.test(line.text || "")) fillShareText(ctx, line.text, x, baseline, 1);
    });
  }

  function drawResultShareCard(out, frame) {
    drawShareWorld(out);
    out.fillStyle = `rgba(${hexToRgb(CANVAS_COLOR)},0.62)`;
    out.fillRect(0, 0, SHARE_SIZE, SHARE_SIZE);
    const copy = fillShareStage();
    if (copy) drawShareCardCopy(out, copy);
    clearShareStage();
    if (frame) {
      const side = SHARE_SIZE - SHARE_FRAME_INSET * 2;
      out.drawImage(frame, SHARE_FRAME_INSET, SHARE_FRAME_INSET, side, side);
    }
    drawShareCardCredit(out);
  }

  function shareStampDate() {
    return new Date().toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  function shareModeLabel() {
    if (engine.mode === "dailyWord") return "daily";
    if (engine.mode === "timeAttack") return "time attack";
    if (engine.mode === "tutorial") return "tutorial";
    return "classic";
  }

  function drawShareCardCredit(ctx) {
    const taunt = ensureShareTaunt();
    const size = Math.round(SHARE_SIZE * 0.022);
    const pad = SHARE_FRAME_INSET + Math.round(SHARE_SIZE * 0.022);
    const lineGap = Math.round(size * 1.35);
    ctx.save();
    ctx.font = `400 ${size}px ${FONT_NAME}`;
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("snakespeare daily challenge", SHARE_SIZE / 2, pad);
    ctx.fillText(shareStampDate(), SHARE_SIZE / 2, pad + lineGap);
    ctx.textBaseline = "bottom";
    ctx.fillText(SHARE_SITE_LABEL, SHARE_SIZE / 2, SHARE_SIZE - pad);
    ctx.fillText(taunt, SHARE_SIZE / 2, SHARE_SIZE - pad - lineGap);
    ctx.restore();
  }

  function renderResultShareBlob() {
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    return Promise.all([fonts, shareFrameImage()]).then(
      ([, frame]) =>
        new Promise((resolve, reject) => {
          const out = document.createElement("canvas");
          out.width = SHARE_SIZE;
          out.height = SHARE_SIZE;
          const g = out.getContext("2d");
          if (!g) {
            reject(new Error("share image failed"));
            return;
          }
          drawResultShareCard(g, frame);
          out.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error("share image failed"));
          }, "image/png");
        })
    );
  }

  function isMobileShareDevice() {
    const ua = navigator.userAgent || "";
    if (/Mobi|Android|iPhone|iPod/i.test(ua)) return true;
    if (/iPad/i.test(ua)) return true;
    return navigator.maxTouchPoints > 1 && /Mac/i.test(ua);
  }

  function prefersNativeShare() {
    return typeof navigator.share === "function" && isMobileShareDevice();
  }

  function nextShareCardIndex() {
    let n = 0;
    try {
      n = parseInt(localStorage.getItem(SHARE_CARD_KEY) || "0", 10);
    } catch (_) {
      n = 0;
    }
    if (!Number.isFinite(n) || n < 0) n = 0;
    n += 1;
    try {
      localStorage.setItem(SHARE_CARD_KEY, String(n));
    } catch (_) {
      /* keep going with this session's number */
    }
    return n;
  }

  function shareResultFileName() {
    PlayerIdentity.ensure();
    const safe =
      String(PlayerIdentity.name || "player")
        .replace(/[\\/:*?"<>|]+/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^\.+/, "")
        .slice(0, PLAYER_NAME_MAX) || "player";
    return `${safe}-${nextShareCardIndex()}.png`;
  }

  async function shareResultViaWebShare(caption) {
    if (sharingResult) return true;
    if (!prefersNativeShare()) return false;
    sharingResult = true;
    try {
      const blob = await renderResultShareBlob();
      const file = new File([blob], shareResultFileName(), { type: "image/png" });
      const text = (caption && caption.text) || shareCaptionParts().text;
      const payload = { files: [file], text };
      if (navigator.canShare && !navigator.canShare(payload)) return false;
      await navigator.share(payload);
      return true;
    } catch (err) {
      if (err && err.name === "AbortError") return true;
      return false;
    } finally {
      sharingResult = false;
    }
  }

  function shareResultFromMenu(button) {
    if (sharingResult) return;
    const caption = shareCaptionParts();
    shareResultViaWebShare(caption).then((ok) => {
      if (ok) return;
      if (!navigator.clipboard || typeof ClipboardItem !== "function") {
        flashShareLabel(button, "unavailable");
        return;
      }
      sharingResult = true;
      writeShareClipboard(caption).then(() => {
        flashShareLabel(button, "copied");
      }).catch(() => {
        flashShareLabel(button, "unavailable");
      }).finally(() => {
        sharingResult = false;
      });
    });
  }

  function shareResultToPlatform(button, url) {
    if (sharingResult) return;
    const caption = shareCaptionParts();
    shareResultViaWebShare(caption).then((ok) => {
      if (ok) return;
      if (!navigator.clipboard || typeof ClipboardItem !== "function") {
        flashShareLabel(button, "unavailable");
        return;
      }
      sharingResult = true;
      const tab = window.open(sharePlatformUrl(url, caption), "_blank");
      if (tab) tab.opener = null;
      writeShareClipboard(caption).then(() => {
        flashShareLabel(button, "copied");
      }).catch(() => {
        if (tab && !tab.closed) tab.close();
        flashShareLabel(button, "unavailable");
      }).finally(() => {
        sharingResult = false;
      });
    });
  }

  function downloadShareFile(blob, name) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function downloadResultImage() {
    if (sharingResult) return;
    sharingResult = true;
    const name = shareResultFileName();
    try {
      let handle = null;
      if (window.showSaveFilePicker) {
        try {
          handle = await window.showSaveFilePicker({
            suggestedName: name,
            types: [{ description: "PNG image", accept: { "image/png": [".png"] } }],
          });
        } catch (err) {
          if (err && err.name === "AbortError") return;
          handle = null;
        }
      }
      const blob = await renderResultShareBlob();
      if (handle) {
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        return;
      }
      downloadShareFile(blob, name);
    } catch (err) {
      if (err && err.name === "AbortError") return;
      try {
        downloadShareFile(await renderResultShareBlob(), name);
      } catch (_) {
        /* keep the over screen up */
      }
    } finally {
      sharingResult = false;
    }
  }

  function copyResultImage() {
    const button = document.getElementById("share-copy-btn");
    if (sharingResult) return;
    if (!navigator.clipboard || typeof ClipboardItem !== "function") {
      flashShareLabel(button, "unavailable");
      return;
    }
    sharingResult = true;
    const caption = shareCaptionParts();
    try {
      shareClipboardItem(caption);
    } catch (_) {
      sharingResult = false;
      flashShareLabel(button, "unavailable");
      return;
    }
    writeShareClipboard(caption).then(() => {
      flashShareLabel(button, "copied");
    }).catch(() => {
      flashShareLabel(button, "unavailable");
    }).finally(() => {
      sharingResult = false;
    });
  }

  function textInk(el) {
    const style = getComputedStyle(el);
    const canvas = textInk.canvas || (textInk.canvas = document.createElement("canvas"));
    const ctx = textInk.ctx || (textInk.ctx = canvas.getContext("2d"));
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const sample = el.textContent.replace(/\s+/g, " ").trim() || "H";
    const metrics = ctx.measureText(sample);
    const probe = document.createElement("span");
    probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
    el.append(probe);
    const base = probe.getBoundingClientRect().bottom;
    probe.remove();
    return {
      top: base - metrics.actualBoundingBoxAscent,
      bottom: base + metrics.actualBoundingBoxDescent,
    };
  }

  function balanceShareGaps(root) {
    const banner = root.querySelector(".over-banner");
    const score = root.querySelector(".over-score");
    const slot = root.querySelector(".epitaph-slot");
    const sizer = slot && slot.querySelector("p");
    const body = sizer && sizer.querySelector(".epitaph-body");
    const drop = sizer && (sizer.querySelector(".epitaph-drop canvas") || sizer.querySelector(".epitaph-drop"));
    if (!score || !slot) return;
    score.style.marginTop = "0px";
    slot.style.marginTop = "0px";
    if (!body || !drop || !banner) return;
    const bannerInk = textInk(banner);
    const scoreInk = textInk(score);
    const scoreRect = score.getBoundingClientRect();
    const capRect = drop.getBoundingClientRect();
    const lineRect = [...body.getClientRects()].find((rect) => rect.width > 0);
    const underScore = (rect) => rect && rect.width > 0 && rect.right > scoreRect.left + 8 && rect.left < scoreRect.right - 8;
    const tops = [lineRect, capRect].filter(underScore);
    const contentTop = (tops.length ? tops : [lineRect, capRect].filter(Boolean)).reduce(
      (top, rect) => Math.min(top, rect.top),
      Infinity
    );
    const above = scoreInk.top - bannerInk.bottom;
    const below = contentTop - scoreInk.bottom;
    const capClearance = underScore(capRect) ? capRect.top - scoreInk.bottom : Infinity;
    const minClear = 16;
    const scoreGap = 40;
    let target = Math.max(scoreGap, above, below);
    if (Number.isFinite(capClearance)) target = Math.max(target, below + minClear - capClearance);
    slot.style.marginTop = `${target - below}px`;
    score.style.marginTop = `${target - above}px`;
  }

  function balanceScoreGaps() {
    const body = epitaphSizer.querySelector(".epitaph-body");
    const drop = epitaphSizer.querySelector(".epitaph-drop canvas") || epitaphSizer.querySelector(".epitaph-drop");
    overScore.style.marginTop = "0px";
    epitaphSlot.style.marginTop = "0px";
    if (!body || !drop) return;
    const banner = textInk(overBanner);
    const score = textInk(overScore);
    const scoreRect = overScore.getBoundingClientRect();
    const capRect = drop.getBoundingClientRect();
    const lineRect = [...body.getClientRects()].find((rect) => rect.width > 0);
    const underScore = (rect) => rect && rect.width > 0 && rect.right > scoreRect.left + 8 && rect.left < scoreRect.right - 8;
    const tops = [lineRect, capRect].filter(underScore);
    const contentTop = (tops.length ? tops : [lineRect, capRect].filter(Boolean)).reduce(
      (top, rect) => Math.min(top, rect.top),
      Infinity
    );
    const above = score.top - banner.bottom;
    const below = contentTop - score.bottom;
    const capClearance = underScore(capRect) ? capRect.top - score.bottom : Infinity;
    const minClear = 16;
    const scoreGap = 40;
    let target = Math.max(scoreGap, above, below);
    if (Number.isFinite(capClearance)) target = Math.max(target, below + minClear - capClearance);
    const lift = target - below;
    const shift = target - above;
    overScore.style.marginTop = `${shift}px`;
    epitaphSlot.style.marginTop = `${lift}px`;
  }

  function epitaphWordCount(value) {
    return value.trim().split(/\s+/).filter(Boolean).length;
  }

  function breakEpitaph(text) {
    const lines = [];
    let current = "";
    for (let i = 0; i < text.length; i++) {
      const character = text[i];
      if (character === "\n") {
        const trimmed = current.trim();
        if (trimmed) lines.push(trimmed);
        current = "";
        continue;
      }
      current += character;
      let shouldBreak = false;
      if (".!?,".includes(character)) shouldBreak = epitaphWordCount(current.slice(0, -1)) >= 3;
      if (shouldBreak) {
        const restWords = epitaphWordCount(text.slice(i + 1));
        if (restWords > 0 && restWords < 3) shouldBreak = false;
      }
      if (!shouldBreak) continue;
      const trimmed = current.trim();
      if (trimmed) lines.push(trimmed);
      current = "";
    }
    const leftover = current.trim();
    if (leftover) lines.push(leftover);
    return lines.join("\n");
  }

  function wrapEpitaph(text) {
    return text
      .split("\n")
      .map((line) => wrapEpitaphLine(line))
      .join("\n");
  }

  function wrapEpitaphLine(line) {
    const words = line.trim().split(/\s+/).filter(Boolean);
    if (words.length <= 5) return words.join(" ");
    let splitAt = Math.ceil(words.length / 2);
    const from = Math.max(1, splitAt - 2);
    const to = Math.min(words.length - 1, splitAt + 1);
    for (let i = from; i <= to; i++) {
      if (/[.!?,]$/.test(words[i - 1])) {
        splitAt = i;
        break;
      }
    }
    return `${words.slice(0, splitAt).join(" ")}\n${words.slice(splitAt).join(" ")}`;
  }

  function epitaphBodyFont(size) {
    const ctx = shareMeasure();
    ctx.font = `500 ${size}px "EB Garamond", Palatino, "Palatino Linotype", serif`;
    try {
      ctx.letterSpacing = "0px";
    } catch (_) {
      /* older canvas */
    }
    return ctx;
  }

  function wrapEpitaphToWidth(broken, maxW, fontSize, firstExtra) {
    const ctx = epitaphBodyFont(fontSize);
    const paragraphs = broken.split("\n").map((line) => line.trim()).filter(Boolean);
    const lines = [];
    let firstOpen = true;
    paragraphs.forEach((para) => {
      const words = para.split(/\s+/).filter(Boolean);
      let current = "";
      words.forEach((word, i) => {
        const trial = current ? `${current} ${word}` : word;
        const extra = firstOpen && !current ? firstExtra : 0;
        const restLetters = epitaphLetterCount(words.slice(i).join(""));
        if (
          current &&
          ctx.measureText(trial).width + extra > maxW &&
          epitaphLetterCount(word) >= 3 &&
          restLetters >= 3
        ) {
          lines.push(current);
          firstOpen = false;
          current = word;
        } else current = trial;
      });
      if (current) {
        lines.push(current);
        firstOpen = false;
      }
    });
    return mergeShortEpitaphLines(lines).join("\n");
  }

  function epitaphLetterCount(value) {
    return [...(value || "")].filter((ch) => /\p{L}/u.test(ch)).length;
  }

  function mergeShortEpitaphLines(lines) {
    const out = [];
    lines.forEach((line) => {
      if (!out.length) {
        out.push(line);
        return;
      }
      if (epitaphLetterCount(line) < 3 || epitaphLetterCount(out[out.length - 1]) < 3) {
        out[out.length - 1] = `${out[out.length - 1]} ${line}`;
        return;
      }
      out.push(line);
    });
    return out;
  }

  function liveEpitaphMaxWidth() {
    const copy = overEl.querySelector(".over-copy");
    const width = copy ? copy.getBoundingClientRect().width : window.innerWidth - 48;
    return Math.max(64, Math.floor(width));
  }

  function dropCapLayoutWidth() {
    const drop = epitaphSizer.querySelector(".epitaph-drop");
    if (!drop) return 0;
    return drop.getBoundingClientRect().width + (parseFloat(drop.style.marginRight) || 0);
  }

  function liveEpitaphPaintedWidth() {
    let left = Infinity;
    let right = -Infinity;
    const note = (rect) => {
      if (!rect || rect.width <= 0) return;
      left = Math.min(left, rect.left);
      right = Math.max(right, rect.right);
    };
    note(epitaphSizer.getBoundingClientRect());
    epitaphSizer.querySelectorAll(".epitaph-drop, .epitaph-drop canvas").forEach((el) => note(el.getBoundingClientRect()));
    const body = epitaphSizer.querySelector(".epitaph-body");
    if (body) [...body.getClientRects()].forEach(note);
    if (!Number.isFinite(left) || !Number.isFinite(right)) return 0;
    return right - left;
  }

  function prepareEpitaphText(raw) {
    const broken = breakEpitaph(raw || "");
    if (!isMobileShareDevice()) {
      epitaphSizer.style.fontSize = "";
      epitaphEl.style.fontSize = "";
      return wrapEpitaph(broken);
    }
    void overEl.offsetWidth;
    const maxW = liveEpitaphMaxWidth();
    let size = parseFloat(getComputedStyle(epitaphSizer).fontSize) || 28;
    const minSize = 16;
    let extra = size * 1.2;
    let wrapped = wrapEpitaphToWidth(broken, maxW, size, extra);
    epitaphSizer.style.fontSize = `${size}px`;
    epitaphEl.style.fontSize = `${size}px`;
    paintEpitaph(epitaphSizer, wrapped);
    extra = dropCapLayoutWidth();
    wrapped = wrapEpitaphToWidth(broken, maxW, size, extra);
    paintEpitaph(epitaphSizer, wrapped);
    while (liveEpitaphPaintedWidth() > maxW + 1 && size > minSize) {
      size -= 1;
      epitaphSizer.style.fontSize = `${size}px`;
      epitaphEl.style.fontSize = `${size}px`;
      extra = dropCapLayoutWidth() || size * 1.2;
      wrapped = wrapEpitaphToWidth(broken, maxW, size, extra);
      paintEpitaph(epitaphSizer, wrapped);
    }
    return wrapped;
  }

  function playWinFlash() {
    cancelWinFlash();
    winFlash.classList.add("hit");
    winFlashTimer = setTimeout(() => {
      winFlashTimer = 0;
      winFlash.classList.remove("hit");
    }, WIN_FLASH_HIT_MS);
  }

  function cancelWinFlash() {
    if (winFlashTimer) {
      clearTimeout(winFlashTimer);
      winFlashTimer = 0;
    }
    winFlash.classList.remove("hit");
  }

  function cancelEpitaphType() {
    if (epitaphTimer) {
      clearInterval(epitaphTimer);
      epitaphTimer = 0;
    }
  }

  function paintEpitaph(el, text) {
    const chars = [...text];
    const index = chars.findIndex((ch) => /\p{L}/u.test(ch));
    el.replaceChildren();
    if (index < 0) {
      el.textContent = text;
      return;
    }
    if (index > 0) el.append(chars.slice(0, index).join(""));
    const drop = document.createElement("span");
    drop.className = "epitaph-drop";
    const initial = document.createElement("span");
    initial.className = "epitaph-initial";
    initial.textContent = chars[index];
    drop.append(initial);
    el.append(drop);
    const rest = chars.slice(index + 1).join("");
    if (rest) {
      const body = document.createElement("span");
      body.className = "epitaph-body";
      body.textContent = rest;
      el.append(body);
    }
    fitEpitaphDrop(el);
  }

  function measureDropInk(ch, fontFamily, fontSize, band) {
    const canvas = measureDropInk.canvas || (measureDropInk.canvas = document.createElement("canvas"));
    const ctx = measureDropInk.ctx || (measureDropInk.ctx = canvas.getContext("2d", { willReadFrequently: true }));
    const pad = Math.ceil(fontSize * 0.5);
    const width = Math.ceil(fontSize * 2) + pad * 2;
    const height = Math.ceil(fontSize * 2) + pad * 2;
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    ctx.font = `400 ${fontSize}px ${fontFamily}`;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#000";
    const originX = pad;
    const originY = pad + fontSize;
    ctx.fillText(ch, originX, originY);
    const pixels = ctx.getImageData(0, 0, width, height).data;
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    const rowRights = [];
    let found = false;
    const useBand = band && Number.isFinite(band.top) && Number.isFinite(band.bottom);
    for (let y = 0; y < height; y++) {
      const row = y * width * 4;
      const relY = y - originY;
      const inBand = useBand && relY >= band.top && relY <= band.bottom;
      let rowMax = -1;
      for (let x = 0; x < width; x++) {
        if (pixels[row + x * 4 + 3] < 20) continue;
        found = true;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (inBand && x > rowMax) rowMax = x;
      }
      if (rowMax >= 0) rowRights.push(rowMax);
    }
    if (!found) return null;
    // A thin serif or swash on a few rows should not hold the next letter away from the stroke.
    rowRights.sort((a, b) => a - b);
    const rank = rowRights.length ? Math.floor(0.9 * (rowRights.length - 1)) : 0;
    const bandEdge = rowRights.length ? rowRights[rank] : maxX;
    return {
      top: minY - originY,
      height: maxY - minY + 1,
      width: maxX - minX + 1,
      left: minX - originX,
      right: maxX - originX,
      bandRight: bandEdge - originX,
    };
  }

  function bodyLetterGap(family, fontSize) {
    const key = `${family}|${fontSize}`;
    if (bodyLetterGap.cache[key] != null) return bodyLetterGap.cache[key];
    const probe = 96;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const width = probe * 4;
    const height = probe * 3;
    canvas.width = width;
    canvas.height = height;
    ctx.font = `500 ${probe}px ${family}`;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#000";
    ctx.fillText("nn", probe, probe * 1.6);
    const pixels = ctx.getImageData(0, 0, width, height).data;
    let seen = false;
    let gap = 0;
    let counting = false;
    for (let x = 0; x < width; x++) {
      let on = false;
      for (let y = 0; y < height; y++) {
        if (pixels[(y * width + x) * 4 + 3] < 20) continue;
        on = true;
        break;
      }
      if (!seen) {
        if (on) seen = true;
        continue;
      }
      if (!on) {
        counting = true;
        gap += 1;
        continue;
      }
      if (counting) break;
    }
    const scaled = gap > probe * 0.15 ? fontSize * 0.02 : gap * (fontSize / probe);
    bodyLetterGap.cache[key] = scaled;
    return scaled;
  }
  bodyLetterGap.cache = {};

  function fitEpitaphDrop(el) {
    const drop = el.querySelector(".epitaph-drop");
    const initial = drop?.querySelector(".epitaph-initial");
    if (!initial) return;
    drop.querySelector("canvas")?.remove();
    const style = getComputedStyle(el);
    const fontSize = parseFloat(el.style.fontSize) || parseFloat(style.fontSize) || 36;
    const rawLine = parseFloat(style.lineHeight);
    const lineHeight = el.style.fontSize
      ? fontSize * 1.25
      : Number.isFinite(rawLine)
        ? rawLine
        : fontSize * 1.25;
    const targetH = lineHeight * 2;
    const family = getComputedStyle(initial).fontFamily;
    const color = getComputedStyle(el).color;
    const probe = 400;
    const ink = measureDropInk(initial.textContent, family, probe);
    if (!ink || ink.height < 1) return;
    const scale = targetH / ink.height;
    const bodyFamily = style.fontFamily;
    const alignInk = measureDropInk("Hg", bodyFamily, fontSize);
    const bandInk = measureDropInk("fhlkgj", bodyFamily, fontSize);
    const bodyAscent = alignInk ? -alignInk.top : fontSize * 0.75;
    const bandTop = bandInk ? bandInk.top : -bodyAscent;
    const bandBottom = bandInk ? bandInk.top + bandInk.height - 1 : fontSize * 0.25;
    const banded = measureDropInk(initial.textContent, family, probe, {
      top: bandTop / scale,
      bottom: bandBottom / scale,
    });
    const fullWidth = Math.max(1, Math.ceil(ink.width * scale));
    const edge = banded ? banded.bandRight : ink.right;
    const layoutWidth = Math.max(1, Math.min(fullWidth, Math.ceil((edge - ink.left + 1) * scale)));
    const height = Math.max(1, Math.round(targetH));
    const dpr = window.devicePixelRatio || 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(fullWidth * dpr);
    canvas.height = Math.ceil(height * dpr);
    canvas.style.width = `${fullWidth}px`;
    canvas.style.height = `${height}px`;
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.font = `400 ${probe * scale}px ${family}`;
    ctx.fillStyle = color;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(initial.textContent, -ink.left * scale, -ink.top * scale);
    initial.classList.add("sr-only");
    drop.style.height = `${height}px`;
    drop.style.width = `${layoutWidth}px`;
    drop.style.overflow = "visible";
    const belowBaseline = Math.max(0, height + ink.top * scale);
    const aboveBaseline = height - belowBaseline;
    drop.style.verticalAlign = `${-belowBaseline}px`;
    drop.style.marginTop = `${-(aboveBaseline - bodyAscent)}px`;
    const next = [...(el.querySelector(".epitaph-body")?.textContent || "")][0] || "";
    let marginRight = 0;
    if (/^\p{L}$/u.test(next)) {
      const nextInk = measureDropInk(next, bodyFamily, fontSize);
      const bearing = nextInk ? nextInk.left : 0;
      marginRight = bodyLetterGap(bodyFamily, fontSize) - bearing;
    }
    drop.style.marginRight = `${marginRight}px`;
    drop.append(canvas);
  }

  function refreshEpitaphDrops() {
    fitEpitaphDrop(epitaphSizer);
    fitEpitaphDrop(epitaphEl);
  }

  function typeEpitaph(text, done) {
    cancelEpitaphType();
    const chars = [...text];
    paintEpitaph(epitaphSizer, text);
    epitaphEl.replaceChildren();
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      cancelEpitaphType();
      if (done) done();
    };
    if (!chars.length) {
      finish();
      return;
    }
    let i = 0;
    const tick = () => {
      i += 1;
      paintEpitaph(epitaphEl, chars.slice(0, i).join(""));
      if (i >= chars.length) finish();
    };
    tick();
    if (!finished) epitaphTimer = setInterval(tick, EPITAPH_TYPE_MS);
  }

  function drawStartGrid(w, h) {
    const spacing = GRID_SPACING;
    const r = GRID_DOT_R;
    ctx.fillStyle = inkAlpha(0.32);
    const startX = -spacing;
    const startY = -spacing;
    const time = performance.now() / 1000;
    let row = Math.floor(startY / spacing);
    for (let y = startY; y <= h + spacing; y += spacing, row++) {
      const offset = row % 2 ? spacing / 2 : 0;
      for (let x = startX + offset; x <= w + spacing; x += spacing) {
        const spot = trippyOffset(x, y, time);
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, r, 0, TAU);
        ctx.fill();
      }
    }
  }

  function menuHole(w, h) {
    const pad = 36;
    const cullPad = 18;
    const el = document.querySelector("#start .start-menu [data-screen]:not(.hidden)");
    const rect = el
      ? el.getBoundingClientRect()
      : { left: w * 0.5 - 80, top: h * 0.5 - 80, right: w * 0.5 + 80, bottom: h * 0.5 + 80 };
    return {
      cx: (rect.left + rect.right) / 2,
      cy: (rect.top + rect.bottom) / 2,
      rx: Math.max((rect.right - rect.left) / 2 + pad, 120),
      ry: Math.max((rect.bottom - rect.top) / 2 + pad, 95),
      left: rect.left - cullPad,
      top: rect.top - cullPad,
      right: rect.right + cullPad,
      bottom: rect.bottom + cullPad,
    };
  }

  function drawIdle() {
    const { w, h } = sizeCanvas();
    ctx.fillStyle = CANVAS_COLOR;
    ctx.fillRect(0, 0, w, h);
    drawStartGrid(w, h);
    if (startScreen !== "score" && startScreen !== "rules-detail") {
      titleMarquee.pinKeep = pinMarqueeKeep(startScreen);
      titleMarquee.draw(ctx, w, h, menuHole(w, h));
    }
  }

  function drawPlayfield(w, h, opts) {
    const share = !!(opts && opts.share);
    paint.fillStyle = CANVAS_COLOR;
    paint.fillRect(0, 0, w, h);
    if (engine.curtain) return;
    if (!share) syncTutorialLetterIntro();
    if (!playing) return;
    frameTime = performance.now() / 1000;
    const cam = engine.camera;
    paint.save();
    paint.translate(-cam.x, -cam.y);
    const arena = {
      x: engine.worldCenter.x - engine.worldRadius,
      y: engine.worldCenter.y - engine.worldRadius,
      r: engine.worldRadius,
    };
    const gridScale = tutorialGridScale();
    if (gridScale > 0.001) {
      drawGrid(cam, w, h, gridScale);
      drawWorldBounds(arena);
    }
    paint.restore();
    if (!share && settings.trippy && playing) {
      if (!paused) updateMotionTrail(cam);
      drawMotionTrail();
    }
    paint.save();
    paint.translate(-cam.x, -cam.y);
    drawFloaters();
    drawFireworks();
    drawGlyphs();
    drawEatCrumbs();
    paint.restore();
  }

  function draw() {
    const { w, h } = viewportSize();
    paint = ctx;
    if (!playing) {
      ctx.fillStyle = CANVAS_COLOR;
      ctx.fillRect(0, 0, w, h);
      if (engine.curtain) return;
      syncTutorialLetterIntro();
      drawStartGrid(w, h);
      if (startScreen !== "score" && startScreen !== "rules-detail") {
        titleMarquee.pinKeep = pinMarqueeKeep(startScreen);
        titleMarquee.draw(ctx, w, h, menuHole(w, h));
      }
      return;
    }
    drawPlayfield(w, h);
  }

  function gridDotKey(x, y) {
    return `${x},${y}`;
  }

  function stampGridCrush(crush, px, py, inner, outer) {
    const spacing = GRID_SPACING;
    const range = outer;
    const outer2 = range * range;
    const startY = Math.floor((py - range) / spacing) * spacing;
    const endY = Math.ceil((py + range) / spacing) * spacing;
    for (let y = startY; y <= endY; y += spacing) {
      const offset = y / spacing % 2 ? spacing / 2 : 0;
      const startX = Math.floor((px - range - offset) / spacing) * spacing + offset;
      for (let x = startX; x <= px + range; x += spacing) {
        const dx = x - px;
        const dy = y - py;
        const d2 = dx * dx + dy * dy;
        if (d2 > outer2) continue;
        const d = Math.sqrt(d2);
        let target = 0;
        if (d > inner) {
          const t = (d - inner) / Math.max(outer - inner, 1e-6);
          target = t * t * (3 - 2 * t);
        }
        const key = gridDotKey(x, y);
        const prev = crush.get(key);
        if (prev == null || target < prev) crush.set(key, target);
      }
    }
  }

  function snakeGridCrush() {
    const crush = new Map();
    const glyphs = engine.glyphs;
    if (!glyphs.length) return crush;
    const inner = engine.fontSize * 0.5;
    const outer = engine.fontSize * 1.05;
    let prev = null;
    for (const glyph of glyphs) {
      const p = glyph.position;
      const grow = glyph.scale || 1;
      stampGridCrush(crush, p.x, p.y, inner * grow, outer * grow);
      if (prev) {
        const dx = p.x - prev.x;
        const dy = p.y - prev.y;
        const span = hypot(dx, dy);
        const steps = Math.max(1, Math.ceil(span / 16));
        for (let i = 1; i < steps; i++) {
          const t = i / steps;
          stampGridCrush(crush, prev.x + dx * t, prev.y + dy * t, inner, outer);
        }
      }
      prev = p;
    }
    return crush;
  }

  function drawGrid(cam, w, h, grow = 1) {
    const spacing = GRID_SPACING;
    const now = performance.now() / 1000;
    const dt = lastGridDotTime ? Math.min(0.05, Math.max(0, now - lastGridDotTime)) : 1 / 60;
    lastGridDotTime = now;
    const crush = snakeGridCrush();
    const nextCrush = new Map();
    const cx = engine.worldCenter.x;
    const cy = engine.worldCenter.y;
    paint.fillStyle = inkAlpha(0.32);
    const startX = Math.floor((cam.x - spacing) / spacing) * spacing;
    const startY = Math.floor((cam.y - spacing) / spacing) * spacing;
    let row = Math.floor(startY / spacing);
    for (let y = startY; y <= cam.y + h + spacing; y += spacing, row++) {
      const offset = row % 2 ? spacing / 2 : 0;
      for (let x = startX + offset; x <= cam.x + w + spacing; x += spacing) {
        if (hypot(x - cx, y - cy) > engine.worldRadius) continue;
        const introGrow = tutorialDotScale(x, y, grow);
        if (introGrow < 0.001) continue;
        const key = gridDotKey(x, y);
        const target = 1 - (crush.get(key) ?? 1);
        const prev = gridDotCrush.get(key) ?? 0;
        const duration = target > prev ? GRID_DOT_CRUSH_IN : GRID_DOT_CRUSH_OUT;
        const step = dt / duration;
        const amount = prev + clamp(target - prev, -step, step);
        nextCrush.set(key, amount);
        const scale = 1 - easeInOutCubic(amount);
        if (scale < 0.001) continue;
        const spot = trippyOffset(x, y, now);
        paint.beginPath();
        paint.arc(spot.x, spot.y, GRID_DOT_R * introGrow * scale, 0, TAU);
        paint.fill();
      }
    }
    gridDotCrush = nextCrush;
  }

  function drawWorldBounds(arena) {
    const cx = engine.worldCenter.x;
    const cy = engine.worldCenter.y;
    const r = arena.r;
    const cam = engine.camera;
    const view = viewportSize();
    const vw = engine.viewport.w || view.w;
    const vh = engine.viewport.h || view.h;
    const inner = Math.max(0, r - 44);
    const outer = r + 220;
    const rimT = (r - inner) / Math.max(outer - inner, 1);
    const glow = paint.createRadialGradient(cx, cy, inner, cx, cy, outer);
    glow.addColorStop(0, inkAlpha(0));
    glow.addColorStop(Math.max(0, rimT - 0.1), inkAlpha(0.025));
    glow.addColorStop(Math.max(0, rimT - 0.03), inkAlpha(0.08));
    glow.addColorStop(rimT, inkAlpha(0.16));
    glow.addColorStop(Math.min(1, rimT + 0.07), inkAlpha(0.1));
    glow.addColorStop(Math.min(1, rimT + 0.22), inkAlpha(0.045));
    glow.addColorStop(0.72, inkAlpha(0.018));
    glow.addColorStop(1, inkAlpha(0));

    paint.save();
    paint.fillStyle = glow;
    paint.fillRect(cam.x - 4, cam.y - 4, vw + 8, vh + 8);
    paint.beginPath();
    paint.arc(cx, cy, r, 0, TAU);
    paint.strokeStyle = inkAlpha(0.1);
    paint.lineWidth = 2.5;
    paint.stroke();
    paint.strokeStyle = inkAlpha(0.55);
    paint.lineWidth = 1;
    paint.stroke();
    paint.restore();
  }

  function paintChromaFringe(target, text, amount = 1) {
    if (settings.chroma === false || amount <= 0) return;
    let spread = CHROMA_SPREAD * amount;
    let dy = 0;
    if (settings.trippy) {
      const t = performance.now() / 1000;
      spread = (3.4 + Math.sin(t * 2.3) * 0.9) * amount;
      dy = Math.sin(t * 1.6) * 0.45 * amount;
    }
    const alpha = target.globalAlpha;
    target.globalAlpha = alpha * 0.9 * amount;
    target.fillStyle = "#ff2a3a";
    target.fillText(text, spread, dy);
    target.fillStyle = "#22d7ff";
    target.fillText(text, -spread, -dy);
    target.globalAlpha = alpha;
    target.fillStyle = INK;
  }

  function trippyOffset(x, y, time) {
    if (!settings.trippy) return { x, y };
    return {
      x: x + Math.sin(y * 0.045 + time * 0.7) * 22 + Math.sin(x * 0.02 + time) * 10,
      y: y + Math.cos(x * 0.04 + time * 0.55) * 18 + Math.cos(y * 0.03 + time * 0.4) * 8,
    };
  }

  function trippyLetterScale(time, phase) {
    return 0.72 + 0.46 * (0.5 + 0.5 * Math.sin(time * 0.75 + phase));
  }

  function sizeMotionTrail(pixelW, pixelH) {
    for (const layer of [trailA, trailB]) {
      if (layer.canvas.width !== pixelW || layer.canvas.height !== pixelH) {
        layer.canvas.width = pixelW;
        layer.canvas.height = pixelH;
        trailReady = false;
      }
    }
  }

  function clearMotionTrail() {
    trailReady = false;
    for (const layer of [trailA, trailB]) {
      const g = layer.ctx;
      if (!g || !layer.canvas.width) continue;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
    }
  }

  function stampTrailLetter(g, x, y, angle, scale, fontSize, ch, alpha) {
    if (alpha < 0.02) return;
    g.save();
    g.globalAlpha = alpha;
    g.translate(x, y);
    g.rotate(angle);
    g.scale(scale, scale);
    g.fillStyle = INK;
    g.font = `700 ${fontSize}px ${FONT_NAME}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(ch, 0, 0);
    g.restore();
  }

  function updateMotionTrail(cam) {
    const pw = canvas.width;
    const ph = canvas.height;
    if (!pw || !ph) return;
    sizeMotionTrail(pw, ph);
    const src = trailFront;
    const dst = trailBack;
    const dpr = pw / Math.max(canvas.clientWidth || 1, 1);
    dst.ctx.setTransform(1, 0, 0, 1, 0, 0);
    dst.ctx.clearRect(0, 0, pw, ph);
    if (trailReady) {
      const dx = (trailCam.x - cam.x) * dpr;
      const dy = (trailCam.y - cam.y) * dpr;
      dst.ctx.globalAlpha = TRAIL_FADE;
      dst.ctx.drawImage(src.canvas, dx, dy);
      dst.ctx.globalAlpha = 1;
    }
    dst.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const time = frameTime;
    for (const glyph of engine.glyphs) {
      stampTrailLetter(
        dst.ctx,
        glyph.position.x - cam.x,
        glyph.position.y - cam.y,
        glyph.angle,
        glyph.scale || 1,
        engine.fontSize,
        glyph.character,
        0.42 * (glyph.opacity ?? 1)
      );
    }
    if (!engine.hasWon) for (const floater of engine.floaters) {
      if (floater.isCollected) continue;
      if (!engine.inView(floater.position, 80)) continue;
      const breathe = trippyLetterScale(time, floater.pulsePhase || (floater.pulsePhase = Math.random() * TAU));
      const spot = trippyOffset(floater.position.x, floater.position.y, time);
      stampTrailLetter(
        dst.ctx,
        spot.x - cam.x,
        spot.y - cam.y,
        floater.angle,
        (floater.visualScale || 1) * breathe,
        floater.fontSize,
        floater.character,
        0.42 * (floater.opacity ?? 1) * Math.min(1, (floater.visualScale || 1) * 1.4)
      );
    }
    for (const crumb of engine.eatCrumbs || []) {
      if (!engine.inView(crumb.position, crumb.size)) continue;
      const t = clamp(crumb.age / crumb.life, 0, 1);
      const fade = t < 0.58 ? 1 : 1 - easeOut((t - 0.58) / 0.42);
      stampTrailLetter(
        dst.ctx,
        crumb.position.x - cam.x,
        crumb.position.y - cam.y,
        crumb.angle,
        1,
        crumb.size,
        crumb.character,
        fade * 0.42
      );
    }
    trailFront = dst;
    trailBack = src;
    trailCam.x = cam.x;
    trailCam.y = cam.y;
    trailReady = true;
  }

  function drawMotionTrail() {
    if (!trailReady) return;
    paint.save();
    paint.setTransform(1, 0, 0, 1, 0, 0);
    paint.drawImage(trailFront.canvas, 0, 0);
    paint.restore();
  }

  function drawFloaterGlyph(target, floater, x, y, angle, scale, alpha, fringe) {
    target.save();
    target.globalAlpha = alpha;
    target.translate(x, y);
    target.rotate(angle);
    target.scale(scale, scale);
    target.fillStyle = INK;
    target.font = `700 ${floater.fontSize}px ${FONT_NAME}`;
    target.textAlign = "center";
    target.textBaseline = "middle";
    if (fringe) paintChromaFringe(target, floater.character);
    target.fillText(floater.character, 0, 0);
    target.restore();
  }

  function drawFloaters() {
    if (engine.hasWon) return;
    const time = frameTime || performance.now() / 1000;
    for (const floater of engine.floaters) {
      if (floater.isCollected) continue;
      if (!engine.inView(floater.position, 80)) continue;
      const breathe = settings.trippy
        ? trippyLetterScale(time, floater.pulsePhase || (floater.pulsePhase = Math.random() * TAU))
        : 1;
      const spot = trippyOffset(floater.position.x, floater.position.y, time);
      drawFloaterGlyph(
        paint,
        floater,
        spot.x,
        spot.y,
        floater.angle,
        floater.visualScale * breathe,
        floater.opacity * Math.min(1, floater.visualScale * 1.4),
        true
      );
    }
  }

  function heroStrobe() {
    const period = 2.2;
    const wave = (Math.sin((performance.now() / 1000) * TAU / period) + 1) * 0.5;
    return engine.mode === "tutorial" && engine.introLock
      ? 0.55 + wave * 1.15
      : 0.28 + wave * 0.72;
  }

  function drawGlyphs() {
    paint.fillStyle = INK;
    paint.textAlign = "center";
    paint.textBaseline = "middle";
    engine.glyphs.forEach((glyph) => {
      paint.save();
      paint.translate(glyph.position.x, glyph.position.y);
      paint.rotate(
        engine.mode === "tutorial" && glyph.isHead && (engine.introLock || engine.awaitingSteer) ? 0 : glyph.angle
      );
      paint.scale(glyph.scale, glyph.scale);
      paint.font = `700 ${engine.fontSize}px ${FONT_NAME}`;
      const introAlpha = engine.tutorialLetterAlpha ?? 1;
      const intro = engine.mode === "tutorial" && engine.introLock;
      const glowMul = intro ? (engine.tutorialGlow || 0) : 1;
      const strobeOn = glyph.isHead && engine.awaitingSteer && engine.tutorialStrobe && glowMul > 0.001;
      const glow = Math.max(glyph.glow || 0, strobeOn ? heroStrobe() * glowMul : 0);
      const wide = intro ? 46 : 12;
      const tight = intro ? 18 : 5;
      const wideAlpha = intro ? 0.62 : 0.9;
      const tightAlpha = intro ? 0.48 : 1;
      if (glow > 0.02) {
        paint.save();
        paint.globalAlpha = glyph.opacity * introAlpha * glow * wideAlpha;
        paint.filter = `blur(${wide}px)`;
        paint.fillText(glyph.character, 0, 0);
        paint.restore();
        paint.save();
        paint.globalAlpha = glyph.opacity * introAlpha * glow * tightAlpha;
        paint.filter = `blur(${tight}px)`;
        paint.fillText(glyph.character, 0, 0);
        paint.restore();
      }
      paint.globalAlpha = glyph.opacity * introAlpha;
      paintChromaFringe(paint, glyph.character);
      paint.fillText(glyph.character, 0, 0);
      paint.restore();
    });
  }

  function drawEatCrumbs() {
    if (!engine.eatCrumbs.length) return;
    paint.fillStyle = INK;
    paint.textAlign = "center";
    paint.textBaseline = "middle";
    for (const crumb of engine.eatCrumbs) {
      if (!engine.inView(crumb.position, crumb.size)) continue;
      const t = clamp(crumb.age / crumb.life, 0, 1);
      const fade = t < 0.58 ? 1 : 1 - easeOut((t - 0.58) / 0.42);
      paint.save();
      paint.globalAlpha = fade;
      paint.translate(crumb.position.x, crumb.position.y);
      paint.rotate(crumb.angle);
      paint.font = `700 ${crumb.size}px ${FONT_NAME}`;
      paint.fillText(crumb.character, 0, 0);
      paint.restore();
    }
  }

  function drawFireworks() {
    for (const cube of engine.fireworkCubes) {
      const t = clamp(cube.age / cube.life, 0, 1);
      paint.save();
      paint.globalAlpha = 1 - t * t;
      paint.translate(cube.position.x, cube.position.y);
      paint.rotate(cube.angle);
      paint.fillStyle = INK;
      paint.font = `500 ${cube.size}px ${FONT_NAME}`;
      paint.textAlign = "center";
      paint.textBaseline = "middle";
      paint.fillText(cube.character, 0, 0);
      paint.restore();
    }
  }

  function showsDailyLossSpoiler() {
    return engine.mode === "dailyWord" && engine.isDead && !engine.hasWon;
  }

  function hideDailySpoiler() {
    dailySpoilerRevealed = false;
    dailySpoilerBtn.classList.add("hidden");
    topMeter.classList.remove("spoiler", "revealed");
    topMeter.removeAttribute("role");
    topMeter.removeAttribute("aria-label");
    topMeter.tabIndex = -1;
  }

  function syncDailySpoiler() {
    const word = (engine.word || []).join("");
    const next = dailySpoilerRevealed ? word : "*".repeat(word.length);
    topMeter.classList.remove("hidden");
    topMeter.classList.add("spoiler");
    topMeter.classList.toggle("revealed", dailySpoilerRevealed);
    if (topMeter.childElementCount) topMeter.replaceChildren();
    if (topMeter.textContent !== next) topMeter.textContent = next;
    if (dailySpoilerRevealed) topMeter.removeAttribute("role");
    else topMeter.setAttribute("role", "button");
    topMeter.setAttribute("aria-label", dailySpoilerRevealed ? word : "Hidden word");
    topMeter.tabIndex = dailySpoilerRevealed ? -1 : 0;
    dailySpoilerBtn.classList.toggle("hidden", dailySpoilerRevealed);
  }

  function revealDailySpoiler(event) {
    event.preventDefault();
    event.stopPropagation();
    if (dailySpoilerRevealed || !showsDailyLossSpoiler()) return;
    dailySpoilerRevealed = true;
    syncDailySpoiler();
  }

  function syncDailyBoard() {
    const word = engine.word || [];
    const count = word.length;
    topMeter.style.setProperty("--n", String(Math.max(count, 1)));
    if (topMeter.childElementCount !== count) {
      topMeter.replaceChildren(...word.map(() => {
        const slot = document.createElement("span");
        slot.className = "letter-slot";
        return slot;
      }));
    }
    [...topMeter.children].forEach((slot, index) => {
      const found = engine.revealedSlots.has(index);
      slot.classList.toggle("on", found);
      const next = found ? word[index] : "";
      if (slot.textContent !== next) slot.textContent = next;
    });
  }

  function updateHud() {
    if (engine.introLock || engine.tutorialHudHold) hud.classList.add("hidden");
    boostBtn.classList.toggle("dim", !engine.canBoost);
    purgeBtn.classList.toggle("dim", !(engine.mode === "tutorial" && engine.tutorialTour) && !engine.canPurge);
    hintBtn.classList.toggle("dim", engine.mode === "classic");
    hintBtn.classList.toggle("lit", engine.mode !== "classic" && !midLineActive && !hintLine.classList.contains("hidden"));
    const isClassic = engine.mode === "classic";
    const isTimeAttack = engine.mode === "timeAttack";
    const isTutorial = engine.mode === "tutorial";
    topMeter.classList.toggle("hidden", isClassic || isTimeAttack);
    topBar.classList.toggle("hidden", !isClassic && !isTimeAttack);
    scoreLine.classList.toggle("hidden", isClassic || isTimeAttack || isTutorial);
    wordBar.classList.toggle("hidden", !isTimeAttack);
    if (isClassic) {
      const goal = Math.max(engine.classicLetterQuota, 1);
      const got = engine.classicLettersRemaining <= 0 ? (engine.hasWon ? goal : 0) : goal - engine.classicLettersRemaining;
      topBarFill.style.width = `${clamp(got / goal, 0, 1) * 100}%`;
    } else if (isTimeAttack) {
      const duration = Math.max(engine.timeAttackDuration, 1e-6);
      const left = Math.max(engine.timeAttackDuration - engine.timeAttackElapsed, 0);
      topBarFill.style.width = `${clamp(left / duration, 0, 1) * 100}%`;
      const filled = engine.wordsScored.length;
      wordSlots.forEach((slot, index) => slot.classList.toggle("on", index < filled));
    }
    steerLine.classList.toggle("hidden", !engine.awaitingSteer || engine.introLock || engine.mode === "tutorial");
    if (showsDailyLossSpoiler()) {
      syncDailySpoiler();
    } else if (!isClassic && !isTimeAttack) {
      hideDailySpoiler();
      if (!isTutorial) {
        scoreLine.textContent = String(DailyProgress.displayedScore(score.total(engine.hasWon, engine.mode)) | 0);
      }
      syncDailyBoard();
    } else {
      hideDailySpoiler();
    }
  }

  function loop(nowMs) {
    const now = nowMs / 1000;
    if (playing) syncTutorialMuteEat();
    if (playing && !paused && (!tutorialLocked() || engine.tutorialHunt)) {
      if (engine.awaitingSteer) {
        const startHeading = headingFromStartKeys() ?? headingFromPointer();
        if (startHeading != null && !engine.hasWon && !engine.isDead) noteSteer(startHeading);
        else if (pointer.held && !engine.hasWon && !engine.isDead) noteSteer(engine.heading);
      } else {
        const steer = headingFromKeys() ?? headingFromPointer();
        if (steer != null && !engine.hasWon && !engine.isDead) engine.desiredHeading = steer;
      }
      engine.advance(now);
      if (engine.isDead && engine.mode === "tutorial" && engine.onTutorialHuntEdge) {
        engine.isDead = false;
        engine.onTutorialHuntEdge();
      } else if ((engine.isDead || engine.hasWon) && !overlayOpen) {
        if (engine.hasWon) {
          audio.playEffect("win");
          audio.setRate(BOOST_MUSIC_RATE);
          showOver();
        } else if (!lossOverlayAt) {
          audio.playEffect("die");
          audio.setRate(HINT_MUSIC_RATE);
          lossOverlayAt = now + LOSS_OVERLAY_DELAY;
        } else if (now >= lossOverlayAt) {
          showOver();
        }
      } else if (!engine.isDead && !engine.hasWon) {
        syncMusicRate();
        maybeShowMidLine();
      }
    }
    if (settings.chroma !== false && settings.trippy) applyChroma();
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

  function closePauseSubmenu() {
    start.classList.add("hidden");
    start.classList.remove("over-run");
    showStartRoot();
    pauseEl.classList.remove("hidden");
  }

  function openOverSettings() {
    syncSettingsUI();
    showStartScreen("settings");
    overEl.classList.add("settings-open");
    overEl.classList.remove("hidden");
    endLossFade();
    closeShareChoices();
    start.classList.add("over-run");
    start.classList.remove("hidden");
  }

  function closeOverSettings() {
    start.classList.add("hidden");
    start.classList.remove("over-run");
    showStartRoot();
    overEl.classList.remove("settings-open");
    overEl.classList.remove("hidden");
  }

  function openPauseSubmenu(name) {
    if (name === "score") renderScoreTable();
    if (name === "settings") syncSettingsUI();
    showStartScreen(name);
    pauseEl.classList.add("hidden");
    start.classList.add("over-run");
    start.classList.remove("hidden");
  }

  function setPaused(next) {
    if (!playing || overlayOpen || tutorialLocked() || paused === next) return;
    paused = next;
    if (paused) endPointerSteer();
    else closePauseSubmenu();
    pauseEl.classList.toggle("hidden", !paused);
    pauseBtn.classList.toggle("playing", paused);
    pauseBtn.setAttribute("aria-label", paused ? "resume" : "pause");
    if (paused) {
      freezeHintClock();
      audio.playEffect("Pause Fx");
      audio.pauseBed();
    } else {
      audio.resumeBed();
      syncMusicRate();
      resumeHintClock();
    }
  }

  function cancelHintTimer() {
    if (hintTimer) {
      clearTimeout(hintTimer);
      hintTimer = 0;
    }
    hintDeadline = 0;
  }

  function scheduleHintHide(seconds) {
    cancelHintTimer();
    hintRemaining = Math.max(seconds, 0);
    if (paused || hintRemaining <= 0) {
      if (hintRemaining <= 0) clearHint();
      return;
    }
    hintDeadline = performance.now() + hintRemaining * 1000;
    hintTimer = setTimeout(() => {
      hintTimer = 0;
      hintDeadline = 0;
      clearHint();
    }, hintRemaining * 1000);
  }

  function beginTimedHint() {
    engine.timeScale = 0.2;
    audio.setRate(HINT_MUSIC_RATE);
    scheduleHintHide(HINT_HOLD);
  }

  function freezeHintClock() {
    if (hintLine.classList.contains("hidden")) return;
    if (hintDeadline) hintRemaining = Math.max(0, (hintDeadline - performance.now()) / 1000);
    cancelHintTimer();
  }

  function resumeHintClock() {
    if (hintLine.classList.contains("hidden")) return;
    scheduleHintHide(hintRemaining || HINT_HOLD);
  }

  function atHalfway() {
    if (engine.mode === "dailyWord") {
      const total = engine.word.length;
      return total > 0 && engine.revealedSlots.size * 2 >= total;
    }
    if (engine.mode === "classic") {
      const goal = engine.classicLetterGoal;
      if (!goal) return false;
      return (goal - engine.classicLettersRemaining) * 2 >= goal;
    }
    if (engine.mode === "timeAttack") return engine.wordsScored.length >= 2;
    return false;
  }

  function maybeShowMidLine() {
    if (midLineShown || midLineActive || !playing || paused || overlayOpen) return;
    if (engine.awaitingSteer || engine.isDead || engine.hasWon || engine.mode === "tutorial") return;
    if (!atHalfway() || !hintLine.classList.contains("hidden")) return;
    midLineShown = true;
    midLineActive = true;
    hintLine.textContent = pickEpitaph(MID_LINES);
    hintLine.classList.remove("hidden");
    scheduleHintHide(HINT_HOLD);
  }

  function toggleHint() {
    if (!playing || paused || engine.awaitingSteer || engine.mode === "classic" || engine.isDead || engine.hasWon) return;
    if (engine.mode === "tutorial") {
      cycleTutorialHint();
      return;
    }
    if (midLineActive) clearHint();
    if (!hintLine.classList.contains("hidden")) return;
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
      beginTimedHint();
      return;
    }
    if (hintIndex < 6 && engine.hints[hintIndex]) {
      hintLine.textContent = engine.hints[hintIndex];
      hintLine.classList.remove("hidden");
      hintIndex += 1;
      score.hints += 1;
      engine.hintsUsed += 1;
      beginTimedHint();
    } else {
      const letter = engine.revealNextLetterFromHint();
      score.hints += 1;
      if (letter) {
        hintLine.textContent = letter;
        hintLine.classList.remove("hidden");
        scheduleHintHide(HINT_HOLD);
      } else {
        hintLine.classList.add("hidden");
        engine.timeScale = 1;
      }
    }
  }

  function cycleTutorialHint() {
    if (!engine.tutorialHintReady) return;
    const hints = engine.hints || [];
    if (!hints.length) return;
    audio.playEffect("Hint");
    hintLine.textContent = hints[hintIndex % hints.length];
    hintIndex = (hintIndex + 1) % hints.length;
    hintLine.classList.remove("hidden");
    beginTimedHint();
  }

  function clearHint() {
    cancelHintTimer();
    hintRemaining = 0;
    midLineActive = false;
    hintLine.classList.add("hidden");
    if (!engine.isDead && !engine.hasWon) {
      if (tutorialCopyVisible()) {
        engine.timeScale = 0.2;
        audio.setRate(HINT_MUSIC_RATE);
      } else {
        engine.timeScale = 1;
        syncMusicRate();
      }
    }
  }

  function typingInField() {
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || el.isContentEditable;
  }

  function onGameKeyDown(event) {
    if (typingInField()) return;
    const key = event.key;
    if (
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Spacebar"].includes(key) ||
      ["KeyQ", "KeyW", "KeyE", "KeyA", "KeyS", "KeyD", "KeyZ", "KeyC"].includes(event.code)
    ) {
      event.preventDefault();
    }
    keys.add(key);
    keys.add(event.code);
    if (key.length === 1) keys.add(key.toLowerCase());
    resumeGameAudio();
    if (!playing && (key === "Enter" || key === " ")) {
      startRun("dailyWord");
      return;
    }
    if (!playing) {
      audio.playLobby();
      return;
    }
    const eventHeading = headingFromKeyEvent(event);
    const canSteerNow =
      !paused &&
      !engine.isDead &&
      !engine.hasWon &&
      (overlayOpen ? engine.mode === "tutorial" : true);
    if (canSteerNow && eventHeading != null) {
      noteSteer(eventHeading);
    }
    if (key === "q" || key === "Q" || key === " " || key === "Spacebar" || key === "Escape") {
      if (!(engine.mode === "tutorial" && engine.awaitingSteer && eventHeading != null)) {
        setPaused(!paused);
        return;
      }
    }
    if (paused) return;
    if (overlayOpen && engine.mode !== "tutorial") return;
    if (tutorialLocked() && !(engine.mode === "tutorial" && (engine.tutorialHunt || engine.awaitingSteer))) return;
    if ((key === "z" || key === "Z") && engine.tryBoost()) audio.setRate(BOOST_MUSIC_RATE);
    if (key === "Control" && engine.tryBrake()) {
      audio.setRate(HINT_MUSIC_RATE);
    }
    if (key === "e" || key === "E") toggleHint();
    if (key === "c" || key === "C") {
      if (engine.tryPurge()) {
        audio.playEffect("Purge");
        score.purges += 1;
      }
    }
    clearHintOnMove(key);
  }

  window.addEventListener("keydown", onGameKeyDown, true);

  window.addEventListener(
    "keyup",
    (event) => {
    keys.delete(event.key);
    keys.delete(event.code);
    },
    true
  );

    canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    if (!playing || paused || engine.isDead || engine.hasWon) return;
    if (overlayOpen && engine.mode !== "tutorial") return;
    if (tutorialLocked() && !(engine.mode === "tutorial" && (engine.tutorialHunt || engine.awaitingSteer))) return;
    event.preventDefault();
    try {
      canvas.focus({ preventScroll: true });
    } catch (_) {
      canvas.focus();
    }
    beginPointerSteer(event);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!pointer.held || event.pointerId !== pointer.id) return;
    pointerFromEvent(event);
    const heading = headingFromPointer();
    if (heading == null) return;
    if (engine.awaitingSteer) noteSteer(heading);
    else engine.desiredHeading = heading;
  });
  canvas.addEventListener("pointerup", endPointerSteer);
  canvas.addEventListener("pointercancel", endPointerSteer);

  function clearHintOnMove(key) {
    if (midLineActive) return;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d", "W", "A", "S", "D"].includes(key)) {
      if (engine.isWordHunt()) clearHint();
    }
  }

  function onViewportChange() {
    titleMarquee.size = { w: 0, h: 0 };
    const { w, h } = sizeCanvas();
    if (playing) {
      engine.viewport = { w, h };
      engine.updateCamera();
    }
    if (!overEl.classList.contains("hidden") && engine.epitaph) {
      fillOverScreen(engine.hasWon, Number(overScore.textContent) || 0, engine.epitaph, false);
    }
  }

  window.addEventListener("resize", onViewportChange);
  window.visualViewport?.addEventListener("resize", onViewportChange);

  const startScreens = [...start.querySelectorAll("[data-screen]")];
  const speedSlider = document.getElementById("speed-slider");
  const speedValue = document.getElementById("speed-value");
  const usernameInput = document.getElementById("username-input");
  const usernameForm = document.getElementById("username-form");
  const musicToggle = document.getElementById("music-toggle");
  const sfxToggle = document.getElementById("sfx-toggle");
  const invertToggle = document.getElementById("invert-toggle");
  const chromaToggle = document.getElementById("chroma-toggle");
  const trippyToggle = document.getElementById("trippy-toggle");

  function pinMarqueeKeep(name) {
    return name === "modes" || name === "settings";
  }

  function showStartScreen(name) {
    startScreen = name;
    titleMarquee.pinKeep = pinMarqueeKeep(name);
    startScreens.forEach((el) => {
      el.classList.toggle("hidden", el.dataset.screen !== name);
    });
  }

  function showStartRoot() {
    showStartScreen("root");
  }

  let scoreTableSeq = 0;

  function syncStreakUI() {
    const el = document.getElementById("score-streak");
    if (!el) return;
    const streak = DailyStreak.ensure();
    const current = streak.current | 0;
    const max = streak.max | 0;
    el.textContent = `${current} / ${max}`;
    el.setAttribute("aria-label", `streak ${current}, max ${max}`);
  }

  function renderScoreTable() {
    const table = document.getElementById("score-table");
    PlayerIdentity.ensure();
    const career = ScoreBoard.career();
    const youHtml = escapeHtml(PlayerIdentity.name || "you");
    syncStreakUI();
    const localRow = `<div class="score-row"><span>${youHtml}</span><span>${career}</span></div>`;
    table.innerHTML = localRow;
    const seq = ++scoreTableSeq;
    const dateKey = DailyClock.dateKey();
    const playerId = PlayerIdentity.id || "";
    fetch(
      `${SUPABASE_SCORES}?date_key=eq.${encodeURIComponent(dateKey)}&select=name,score,player_id&order=score.desc,updated_at.asc&limit=20`,
      { headers: supabaseHeaders() }
    )
      .then((res) => {
        if (!res.ok) throw new Error("leaderboard");
        return res.json();
      })
      .then((rows) => {
        if (seq !== scoreTableSeq || startScreen !== "score") return;
        const extra = (Array.isArray(rows) ? rows : [])
          .filter((entry) => entry.player_id !== playerId)
          .map((entry) => {
            const name = escapeHtml(entry.name || "—");
            const scoreValue = Number(entry.score) || 0;
            return `<div class="score-row"><span>${name}</span><span>${scoreValue}</span></div>`;
          });
        table.innerHTML = [localRow].concat(extra).join("");
      })
      .catch(() => {});
  }

  function syncUsernameUI() {
    PlayerIdentity.ensure();
    usernameInput.value = PlayerIdentity.name || "";
  }

  function saveUsername(event) {
    event.preventDefault();
    audio.playClick();
    PlayerIdentity.setName(usernameInput.value);
    syncUsernameUI();
    syncLeaderboardName();
    showStartScreen("gameplay");
  }

  function syncSpeedFill() {
    const min = Number(speedSlider.min);
    const max = Number(speedSlider.max);
    const value = Number(speedSlider.value);
    const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;
    speedSlider.style.setProperty("--fill", `${pct}%`);
  }

  function syncSettingsUI() {
    const speed = settings.speed == null ? MODE.dailyWord.cruise : settings.speed;
    speedSlider.value = String(speed);
    speedValue.textContent = `${Math.round(speed)} pt/s`;
    syncSpeedFill();
    musicToggle.classList.toggle("on", audio.musicEnabled);
    sfxToggle.classList.toggle("on", audio.sfxEnabled);
    invertToggle.classList.toggle("on", settings.invert);
    chromaToggle.classList.toggle("on", settings.chroma !== false);
    trippyToggle.classList.toggle("on", !!settings.trippy);
    start.querySelectorAll("[data-theme]").forEach((el) => {
      const theme = THEMES[el.dataset.theme];
      const selected = (settings.theme || "bw") === el.dataset.theme;
      el.classList.toggle("on", selected);
      el.setAttribute("aria-pressed", selected ? "true" : "false");
      if (!theme) return;
      const chips = el.querySelectorAll(".theme-chip");
      if (chips[0]) chips[0].style.background = theme.canvas;
      if (chips[1]) chips[1].style.background = theme.ink;
    });
  }

  start.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-open], [data-mode], [data-howto], [data-rules], [data-theme]");
    if (!btn || !start.contains(btn)) return;
    if (btn.dataset.open) {
      audio.playClick();
      if (playing && paused && btn.dataset.open === "root") {
        closePauseSubmenu();
        return;
      }
      if (overlayOpen && btn.dataset.open === "root") {
        closeOverSettings();
        return;
      }
      if (btn.dataset.open === "score") renderScoreTable();
      if (["settings", "gameplay", "graphics", "audio"].includes(btn.dataset.open)) {
        syncSettingsUI();
      }
      if (btn.dataset.open === "username") {
        syncUsernameUI();
        showStartScreen("username");
        requestAnimationFrame(() => {
          try {
            usernameInput.focus();
            usernameInput.select();
          } catch (_) {
            /* ignore if the field is gone */
          }
        });
        return;
      }
      showStartScreen(btn.dataset.open);
      return;
    }
    if (btn.dataset.theme) {
      audio.playClick();
      settings.theme = btn.dataset.theme;
      applyAppearance();
      persistSettings();
      syncSettingsUI();
      return;
    }
    if (btn.dataset.mode) {
      audio.playClick();
      startRun(btn.dataset.mode);
      return;
    }
    if (btn.dataset.howto) {
      audio.playClick();
      if (btn.dataset.howto === "dailyWord") {
        startRun("tutorial");
        return;
      }
      howtoMode = btn.dataset.howto;
      document.getElementById("howto-copy").textContent = HOWTO[howtoMode];
      showStartScreen("howto-detail");
      return;
    }
    if (btn.dataset.rules) {
      audio.playClick();
      document.getElementById("rules-copy").textContent = RULES[btn.dataset.rules];
      showStartScreen("rules-detail");
    }
  });

  document.getElementById("howto-start").addEventListener("click", () => {
    audio.playClick();
    startRun(howtoMode);
  });

  usernameForm.addEventListener("submit", saveUsername);

  speedSlider.addEventListener("input", () => {
    settings.speed = clamp(Number(speedSlider.value), SPEED_MIN, SPEED_MAX);
    speedValue.textContent = `${Math.round(settings.speed)} pt/s`;
    syncSpeedFill();
    applyTrippyPace();
    persistSettings();
  });

  musicToggle.addEventListener("click", () => {
    audio.playClick();
    settings.music = !audio.musicEnabled;
    audio.setMusicEnabled(settings.music);
    persistSettings();
    syncSettingsUI();
    if (settings.music && !playing) audio.playLobby();
  });

  sfxToggle.addEventListener("click", () => {
    settings.sfx = !audio.sfxEnabled;
    audio.sfxEnabled = settings.sfx;
    persistSettings();
    syncSettingsUI();
    audio.playClick();
  });

  invertToggle.addEventListener("click", () => {
    audio.playClick();
    settings.invert = !settings.invert;
    applyAppearance();
    persistSettings();
    syncSettingsUI();
  });

  chromaToggle.addEventListener("click", () => {
    audio.playClick();
    settings.chroma = settings.chroma === false;
    applyAppearance();
    applyChroma();
    persistSettings();
    syncSettingsUI();
  });

  trippyToggle.addEventListener("click", () => {
    audio.playClick();
    settings.trippy = !settings.trippy;
    applyAppearance();
    applyChroma();
    applyTrippyPace();
    persistSettings();
    syncSettingsUI();
  });

  boostBtn.addEventListener("click", () => {
    if (engine.tryBoost()) audio.setRate(BOOST_MUSIC_RATE);
  });
  hintBtn.addEventListener("click", toggleHint);
  topMeter.addEventListener("click", revealDailySpoiler);
  topMeter.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") revealDailySpoiler(event);
  });
  dailySpoilerBtn.addEventListener("click", revealDailySpoiler);
  tutorialSkip.addEventListener("click", () => {
    audio.playClick();
    goHome();
  });
  purgeBtn.addEventListener("click", () => {
    if (engine.tryPurge()) {
      audio.playEffect("Purge");
      score.purges += 1;
    }
  });
  pauseBtn.addEventListener("click", () => setPaused(!paused));
  document.getElementById("resume-btn").addEventListener("click", () => {
    audio.playClick();
    setPaused(false);
  });
  document.getElementById("pause-home-btn").addEventListener("click", () => {
    audio.playClick();
    goHome();
  });
  document.getElementById("pause-score-btn").addEventListener("click", () => {
    audio.playClick();
    openPauseSubmenu("score");
  });
  document.getElementById("pause-settings-btn").addEventListener("click", () => {
    audio.playClick();
    openPauseSubmenu("settings");
  });
  document.getElementById("retry-btn").addEventListener("click", () => {
    audio.playClick();
    startRun(currentMode, currentMode === "tutorial" ? { skipIntro: true } : undefined);
  });
  document.getElementById("over-share-btn").addEventListener("click", (event) => {
    audio.playClick();
    if (isMobileShareDevice()) {
      shareResultFromMenu(event.currentTarget);
      return;
    }
    openShareChoices();
  });
  document.getElementById("share-download-btn").addEventListener("click", () => {
    audio.playClick();
    downloadResultImage();
  });
  document.getElementById("share-copy-btn").addEventListener("click", () => {
    audio.playClick();
    copyResultImage();
  });
  document.getElementById("share-socials-btn").addEventListener("click", () => {
    audio.playClick();
    openShareSocials();
  });
  document.getElementById("share-whatsapp-btn").addEventListener("click", (event) => {
    audio.playClick();
    shareResultToPlatform(event.currentTarget, "https://web.whatsapp.com/");
  });
  document.getElementById("share-instagram-btn").addEventListener("click", (event) => {
    audio.playClick();
    shareResultToPlatform(event.currentTarget, "https://www.instagram.com/");
  });
  document.getElementById("share-x-btn").addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || prefersNativeShare()) return;
    armXShare(event.currentTarget);
  });
  document.getElementById("share-x-btn").addEventListener("click", (event) => {
    audio.playClick();
    const button = event.currentTarget;
    event.preventDefault();
    if (prefersNativeShare()) {
      shareResultToX(button);
      return;
    }
    if (button.dataset.xArmed !== "1") armXShare(button);
    finishXShare(button, true);
  });
  document.getElementById("share-discord-btn").addEventListener("click", (event) => {
    audio.playClick();
    shareResultToPlatform(event.currentTarget, "https://discord.com/channels/@me");
  });
  document.getElementById("share-socials-back-btn").addEventListener("click", () => {
    audio.playClick();
    openShareChoices();
  });
  document.getElementById("share-back-btn").addEventListener("click", () => {
    audio.playClick();
    closeShareChoices();
  });
  document.getElementById("over-home-btn").addEventListener("click", () => {
    audio.playClick();
    goHome();
  });
  document.getElementById("over-settings-btn").addEventListener("click", () => {
    audio.playClick();
    openOverSettings();
  });

  document.addEventListener("pointerover", (event) => {
    if (event.pointerType && event.pointerType !== "mouse") return;
    const btn = event.target.closest(".text-btn, .check-btn, .theme-option");
    if (!btn) return;
    const from = event.relatedTarget;
    if (from && btn.contains(from)) return;
    audio.playClick();
  });

  window.addEventListener("pagehide", () => {
    persistDailyScore();
  });

  function resumeGameAudio() {
    if (splashGate && !splashPlaying) {
      if (releaseSplashHold) releaseSplashHold();
      return;
    }
    audio.unlock({ deferGraph: true });
    if (splashPlaying) {
      if (audio.splash.paused || audio.splash.ended) audio.playSplash();
      audio.ensureGraph();
      return;
    }
    if (!playing) audio.playLobby();
    else if (!paused && engine.mode === "tutorial" && !engine.tutorialBed) {
      audio.stopLobby();
      audio.resumeAmbience();
    } else if (!paused) {
      audio.stopLobby();
      audio.resumeBed();
    }
    audio.ensureGraph();
  }

  ["pointerdown", "pointerup", "touchstart", "touchend", "click", "keydown"].forEach((type) => {
    document.addEventListener(type, resumeGameAudio, { capture: true, passive: true });
  });

  document.addEventListener("visibilitychange", () => {
    titleMarquee.setPaused(document.hidden);
    if (document.hidden) {
      persistDailyScore();
      audio.pauseAll();
      return;
    }
    if (splashGate && !splashPlaying) return;
    if (splashPlaying) {
      if (audio.splash.paused || audio.splash.ended) audio.playSplash();
      audio.ensureGraph();
      return;
    }
    if (playing && !paused && engine.mode === "tutorial" && !engine.tutorialBed) audio.resumeAmbience();
    else if (playing && !paused && !tutorialLocked()) audio.resumeBed();
    else if (!playing) audio.playLobby();
    else audio.ensureGraph();
  });

  function applyTrippyPace() {
    if (!playing) return;
    const mode = MODE[engine.mode] ? engine.mode : "dailyWord";
    const base = settings.speed == null ? MODE[mode].cruise : settings.speed;
    const pace = settings.trippy ? base * 0.75 : base;
    engine.cruiseSpeed = pace;
    engine.speed = Math.min(engine.speed, pace);
  }

  function applyChroma() {
    const red = document.getElementById("chroma-red");
    const cyan = document.getElementById("chroma-cyan");
    if (!red || !cyan) return;
    if (settings.chroma === false) {
      red.setAttribute("dx", "0");
      red.setAttribute("dy", "0");
      cyan.setAttribute("dx", "0");
      cyan.setAttribute("dy", "0");
      return;
    }
    let spread = CHROMA_SPREAD;
    let dy = 0;
    if (settings.trippy) {
      const t = performance.now() / 1000;
      spread = 3.4 + Math.sin(t * 2.3) * 0.9;
      dy = Math.sin(t * 1.6) * 0.45;
    }
    red.setAttribute("dx", String(spread));
    red.setAttribute("dy", String(dy));
    cyan.setAttribute("dx", String(-spread));
    cyan.setAttribute("dy", String(-dy));
  }

  let dailyRolloverTimer = 0;

  function onDailyRollover() {
    if (!(playing && engine.mode === "dailyWord" && dailyRun)) {
      DailyProgress.ensure();
      DailyStreak.ensure();
    }
    scheduleDailyRollover();
  }

  function scheduleDailyRollover() {
    clearTimeout(dailyRolloverTimer);
    const wait = Math.min(DailyClock.msUntilNextMidnight(), 2147483647);
    dailyRolloverTimer = setTimeout(onDailyRollover, wait);
  }

  let splashPlaying = false;
  let splashHolding = false;
  let splashGate = false;
  let releaseSplashHold = null;
  const SPLASH_MS = 1200;
  const SPLASH_FADE_MS = 500;

  function playSplash() {
    return new Promise((resolve) => {
      const splash = document.getElementById("splash");
      const img = document.getElementById("splash-img");
      splashGate = true;
      const finish = () => {
        if (finish.done) return;
        finish.done = true;
        splashPlaying = false;
        splashHolding = false;
        splashGate = false;
        releaseSplashHold = null;
        audio.stopSplash();
        if (splash) splash.remove();
        resolve();
      };
      if (!splash || !img) {
        splashGate = false;
        resolve();
        return;
      }
      img.src = tutorialUsesTouch() ? "assets/ph_splash.jpg" : "assets/web_splash.jpg";
      let visualStarted = false;
      let gestureUsed = false;
      let attemptGen = 0;
      const wantsSfx = () => !SOUND_OFF && audio.sfxEnabled;
      const wantsMusic = () => !SOUND_OFF && audio.musicEnabled;
      const beginVisual = (fromHold) => {
        if (visualStarted || finish.done) return;
        visualStarted = true;
        splashHolding = false;
        releaseSplashHold = null;
        splash.classList.remove("hold");
        if (fromHold) splash.classList.add("from-hold");
        if (!splash.classList.contains("show")) {
          void splash.offsetWidth;
          splash.classList.add("show");
        }
        splashPlaying = true;
        setTimeout(() => {
          if (!splashPlaying) return;
          if (wantsSfx()) audio.fadeSplashOut(SPLASH_FADE_MS);
          if (wantsMusic() && tutorialSeen()) audio.releaseLobby();
        }, SPLASH_MS - SPLASH_FADE_MS);
        setTimeout(finish, SPLASH_MS + 80);
      };
      const primeMusic = () => (tutorialSeen() ? audio.armLobby() : audio.armAmbience());
      const attempt = (fromGesture) => {
        if (visualStarted || finish.done) return;
        const gen = ++attemptGen;
        const splashAttempt = wantsSfx() ? audio.playSplash() : Promise.resolve(true);
        const musicAttempt = wantsMusic() ? primeMusic() : Promise.resolve(true);
        if (fromGesture) audio.unlock({ deferGraph: true });
        Promise.all([splashAttempt, musicAttempt]).then(([splashOk, musicOk]) => {
          if (gen !== attemptGen || visualStarted || finish.done) return;
          const splashReady = !wantsSfx() || splashOk;
          const musicReady = !wantsMusic() || musicOk;
          if (splashReady && musicReady) beginVisual(fromGesture);
          else if (wantsSfx() && splashOk) beginVisual(fromGesture);
          else {
            gestureUsed = false;
            hold();
          }
        });
      };
      const hold = () => {
        if (visualStarted || finish.done || gestureUsed) return;
        splashHolding = true;
        splash.classList.add("hold");
      };
      releaseSplashHold = () => {
        if (gestureUsed || visualStarted || finish.done) return;
        gestureUsed = true;
        attempt(true);
      };
      const start = () => {
        if (!wantsSfx() && !wantsMusic()) {
          beginVisual(false);
          return;
        }
        attempt(false);
      };
      splash.addEventListener("animationend", (event) => {
        if (event.target === splash && event.animationName === "splash-veil") finish();
      });
      if (img.complete && img.naturalWidth) start();
      else {
        img.addEventListener("load", start, { once: true });
        img.addEventListener("error", finish, { once: true });
      }
    });
  }

  function beginSession() {
    if (!tutorialSeen()) startRun("tutorial");
    else {
      drawIdle();
      audio.playLobby();
    }
  }

  function boot() {
    syncTutorialSteerMode();
    const steerPointer = window.matchMedia("(pointer: coarse)");
    if (steerPointer.addEventListener) steerPointer.addEventListener("change", syncTutorialSteerMode);
    if (SOUND_OFF) {
      audio.pauseAll();
      audio.stopBed();
      audio.stopLobby();
    }
    DailyProgress.ensure();
    DailyStreak.ensure();
    PlayerIdentity.ensure();
    scheduleDailyRollover();
    applyChroma();
    acceptMenuAudio = true;
    loadSettings();
    syncSettingsUI();
    showStartRoot();
    engine.measure.cache.clear();
    sizeCanvas();
    requestAnimationFrame(loop);
    window.__startRun = startRun;
  }

  const interReady =
    document.fonts && document.fonts.load
      ? Promise.all([
          document.fonts.load("400 16px Inter"),
          document.fonts.load("500 16px Inter"),
          document.fonts.load("600 150px Inter"),
          document.fonts.load("700 110px Inter"),
          document.fonts.load("700 48px Inter"),
          document.fonts.load("500 28px \"EB Garamond\""),
          document.fonts.load("400 28px OPTIEngraversOldEnglish"),
          document.fonts.load("400 88px OPTIEngraversOldEnglish"),
        ])
      : Promise.resolve();
  loadSettings();
  const splashReady = playSplash();
  Promise.all([interReady.catch(() => {}), splashReady]).then(() => {
    boot();
    beginSession();
  });
})();
