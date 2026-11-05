(() => {
  const PI = Math.PI;
  const TAU = PI * 2;
  const ALPHABET = "abcdefghijklmnopqrstuvwxyz".split("");
  const FONT_NAME = 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif';
  let INK = "#ffffff";
  let CANVAS_COLOR = "#010101";
  const SETTINGS_KEY = "snakespeare.settings";
  const SCORES_KEY = "snakespeare.scores";
  const CAREER_KEY = "snakespeare.careerScore";
  const SPEED_MIN = 100;
  const SPEED_MAX = 220;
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

  class MarqueeLayout {
    constructor(word, size, measure, verticalOffset, fontSize, hole, stackReach = 0) {
      this.word = word;
      this.size = size;
      this.fontSize = fontSize;
      this.hole = hole;
      this.waveAmplitude = 14;
      this.wavePeriod = 5.5;
      this.advances = [...word].map((ch) => measure.width(ch, fontSize));
      this.cycleLength = this.advances.reduce((sum, w) => sum + w, 0);
      const cx = hole?.cx ?? 0;
      const cy = hole?.cy ?? 0;
      const radians = (MarqueeLayout.pathRotation * PI) / 180;
      const segments = MarqueeLayout.rotateSegments(
        MarqueeLayout.makePath(),
        cx,
        cy,
        MarqueeLayout.pathRotation
      );
      const base = MarqueeLayout.sample(segments);
      const bent = MarqueeLayout.bendAroundHole(base, hole);
      const start = MarqueeLayout.rotatePoint(MarqueeLayout.pathStart, cx, cy, radians);
      const end = MarqueeLayout.rotatePoint(MarqueeLayout.pathEnd, cx, cy, radians);
      const withEnds = MarqueeLayout.attachEnds(bent, start, end);
      const offsetSamples = MarqueeLayout.offset(withEnds, verticalOffset, stackReach, fontSize);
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
          if (MarqueeLayout.hitsHole(pose.x, pose.y, this.fontSize * 0.18, this.hole)) continue;
          if (pose.fit < 0.12) continue;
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

    static makePath() {
      const scale = 0.2;
      const origin = { x: -80, y: -40 };
      const mapped = (x, y) => ({ x: origin.x + x * scale, y: origin.y + y * scale });
      const start = MarqueeLayout.pathStart;
      const end = MarqueeLayout.pathEnd;
      const p1 = mapped(1068, 1068.07);
      const p2 = mapped(3959, 1355.07);
      const p3 = mapped(5224, 3121.07);
      return [
        { start, c1: mapped(41.6628, 298.568), c2: mapped(371.596, 910.468), end: p1 },
        { start: p1, c1: mapped(1938.5, 1265.07), c2: mapped(3187, 944.068), end: p2 },
        { start: p2, c1: mapped(4731, 1766.07), c2: mapped(5043.5, 2743.07), end: p3 },
        { start: p3, c1: mapped(5404.5, 3499.07), c2: mapped(5724.5, 4460.07), end },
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

    static offset(samples, distance, stackReach = 0, fontSize = 72) {
      if (Math.abs(distance) <= 0.5 || samples.length < 2) return samples;
      const reach = Math.max(Math.abs(stackReach) || Math.abs(distance), 1);
      const sign = distance < 0 ? -1 : 1;
      const desired = Math.max(fontSize * 0.38, 48);
      const kappa = new Array(samples.length).fill(0);
      for (let i = 1; i < samples.length - 1; i++) {
        const ds = samples[i + 1].length - samples[i - 1].length;
        if (ds < 0.001) continue;
        kappa[i] = normAngle(samples[i + 1].angle - samples[i - 1].angle) / ds;
      }
      kappa[0] = kappa[1];
      kappa[kappa.length - 1] = kappa[kappa.length - 2];
      const smoothK = MarqueeLayout.blurSeries(kappa, 5);
      const scales = smoothK.map((k) => {
        if (Math.abs(k) < 1e-5 || k * sign <= 0) return 1;
        const budget = Math.abs(1 / k) - desired;
        return clamp(budget / reach, 0.28, 1);
      });
      const smoothed = MarqueeLayout.blurSeries(scales, 20);
      const points = [];
      let length = 0;
      let prevPoint = null;
      for (let i = 0; i < samples.length; i++) {
        const sample = samples[i];
        const d = distance * smoothed[i];
        const point = {
          x: sample.x - Math.sin(sample.angle) * d,
          y: sample.y + Math.cos(sample.angle) * d,
          angle: sample.angle,
          fit: smoothed[i],
          length,
        };
        if (prevPoint) {
          const step = hypot(point.x - prevPoint.x, point.y - prevPoint.y);
          if (step < 0.35) continue;
          const forward =
            ((point.x - prevPoint.x) * Math.cos(sample.angle) + (point.y - prevPoint.y) * Math.sin(sample.angle)) /
            step;
          const bend = Math.abs(normAngle(sample.angle - prevPoint.angle));
          if (forward < 0.2 || bend > 1.05) point.fit = Math.max(point.fit * 0.45, 0.2);
          length += step;
          point.length = length;
        }
        prevPoint = point;
        points.push(point);
      }
      if (points.length < 2) return samples;
      for (let i = 0; i < points.length; i++) {
        const prev = points[Math.max(i - 1, 0)];
        const next = points[Math.min(i + 1, points.length - 1)];
        if (next === prev) continue;
        const own = Math.atan2(next.y - prev.y, next.x - prev.x);
        const turn = normAngle(own - points[i].angle);
        if (Math.abs(turn) > 0.55) continue;
        points[i].angle += turn * 0.65;
      }
      return MarqueeLayout.smoothHeadings(points, 2);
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

    rebuild(w, h, hole) {
      if (this.size.w === w && this.size.h === h && this.layouts.length && this.holeUnchanged(hole)) {
        return;
      }
      this.size = { w, h };
      this.hole = hole;
      const m1 = Math.max(Math.min(w * 0.31, 140), 72);
      this.layouts = [new MarqueeLayout(this.word, this.size, this.measure, 0, m1, hole)];
    }

    draw(ctx, w, h, hole) {
      this.rebuild(w, h, hole);
      const elapsed = this.elapsed();
      const shift = elapsed * this.speed;
      ctx.fillStyle = INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const layout of this.layouts) {
        const cycle = Math.max(layout.cycleLength, 1);
        const wrapped = shift - Math.trunc(shift / cycle) * cycle;
        ctx.font = `700 ${layout.fontSize}px ${FONT_NAME}`;
        for (const glyph of layout.glyphs(wrapped, elapsed)) {
          ctx.save();
          ctx.translate(glyph.x, glyph.y);
          ctx.rotate(glyph.angle);
          ctx.fillText(glyph.ch, 0, 0);
          ctx.restore();
        }
      }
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
      this.musicEnabled = true;
      this.sfxEnabled = true;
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
      if (!this.musicEnabled) return;
      this.bed.currentTime = 0;
      this.bed.volume = LOOP_VOLUME;
      this.setRate(1);
      this.bed.play().catch(() => {});
    }

    resumeBed() {
      if (!this.musicEnabled) return;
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
      if (!this.musicEnabled) return;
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
      if (!this.sfxEnabled) return;
      const sfx = new Audio(src);
      sfx.play().catch(() => {});
    }

    setMusicEnabled(on) {
      this.musicEnabled = on;
      if (!on) this.pauseAll();
    }
  }

  const ScoreBoard = {
    load() {
      try {
        return JSON.parse(localStorage.getItem(SCORES_KEY) || "[]");
      } catch (_) {
        return [];
      }
    },
    career() {
      return Number(localStorage.getItem(CAREER_KEY) || 0);
    },
    saveRun(word, points, didWin) {
      const entries = this.load();
      entries.unshift({
        word: word || "",
        score: points,
        didWin: !!didWin,
        at: Date.now(),
      });
      localStorage.setItem(SCORES_KEY, JSON.stringify(entries.slice(0, 200)));
      if (points > 0) {
        localStorage.setItem(CAREER_KEY, String(this.career() + points));
      }
    },
  };

  const puzzles = window.SNAKESPEARE_PUZZLES || [{ word: "lantern", hints: ["A handheld light."] }];
  const words = window.SNAKESPEARE_WORDS || ["cat", "dog", "the", "and", "play", "word", "snake"];
  const lexicon = new Lexicon(words);
  const bank = new WordBank(puzzles);
  const HOWTO = {
    dailyWord:
      "Steer with W A S D or the arrow keys.\nShift boosts, Space brakes, H hints, Q purges, P pauses.\n\nEat the letters to spell one word, once a day.",
    classic:
      "Steer with W A S D or the arrow keys.\nShift boosts, Space brakes, P pauses.\n\nCollect every letter on the board. Touching your own body or the edge of the arena ends the run.",
    timeAttack:
      "Steer with W A S D or the arrow keys.\nShift boosts, Space brakes, H hints, Q purges, P pauses.\n\nLand 3 words before the clock hits zero.",
  };
  const RULES = {
    dailyWord:
      "One word, once a day.\nEat the letters to spell it.\nRetries keep your best score; a win locks it for the day.\n\nScore:\n+10 per correct letter, ±3 for 3-in-a-row streaks\n\n-3 per hint or purge\n\nClean win (No hints, No purges): bonus of half your word's score",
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
  const settings = { music: true, sfx: true, invert: false, speed: null };
  let startScreen = "root";
  let howtoMode = "dailyWord";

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

  function inkAlpha(alpha) {
    const value = settings.invert ? "1,1,1" : "255,255,255";
    return `rgba(${value},${alpha})`;
  }

  function applyAppearance() {
    INK = settings.invert ? "#010101" : "#ffffff";
    CANVAS_COLOR = settings.invert ? "#ffffff" : "#010101";
    document.documentElement.classList.toggle("invert", settings.invert);
  }

  function persistSettings() {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
      if (saved && typeof saved === "object") Object.assign(settings, saved);
    } catch (_) {
      /* keep defaults */
    }
    applyAppearance();
    audio.musicEnabled = settings.music !== false;
    audio.sfxEnabled = settings.sfx !== false;
  }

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
    if (settings.speed != null) {
      engine.cruiseSpeed = settings.speed;
      engine.speed = settings.speed;
    }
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
    showStartRoot();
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
    showStartRoot();
    start.classList.remove("hidden");
    audio.stopBed();
    audio.playLobby();
  }

  function showOver() {
    overlayOpen = true;
    const total = score.total(engine.hasWon, engine.mode);
    ScoreBoard.saveRun(engine.word && engine.word.join(""), total, engine.hasWon);
    document.getElementById("epitaph").textContent = engine.epitaph || "";
    document.getElementById("over-score").textContent = `Score ${total}`;
    overEl.classList.remove("hidden");
  }

  function drawStartGrid(w, h) {
    const spacing = 52;
    const r = 1.15;
    ctx.fillStyle = inkAlpha(0.32);
    const startX = -spacing;
    const startY = -spacing;
    let row = Math.floor(startY / spacing);
    for (let y = startY; y <= h + spacing; y += spacing, row++) {
      const offset = row % 2 ? spacing / 2 : 0;
      for (let x = startX + offset; x <= w + spacing; x += spacing) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      }
    }
  }

  function menuHole(w, h) {
    const m1 = Math.max(Math.min(w * 0.31, 140), 72);
    const pad = m1 * 0.48 + 42;
    const cullPad = 14;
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
      titleMarquee.draw(ctx, w, h, menuHole(w, h));
    }
  }

  function draw() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.fillStyle = CANVAS_COLOR;
    ctx.fillRect(0, 0, w, h);
    if (!playing) {
      drawStartGrid(w, h);
      if (startScreen !== "score" && startScreen !== "rules-detail") {
        titleMarquee.draw(ctx, w, h, menuHole(w, h));
      }
      return;
    }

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
    ctx.fillStyle = inkAlpha(0.32);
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
    ctx.strokeStyle = inkAlpha(0.18);
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = inkAlpha(0.85);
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
        ctx.shadowColor = INK;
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
    titleMarquee.size = { w: 0, h: 0 };
    const { w, h } = sizeCanvas();
    if (playing) {
      engine.viewport = { w, h };
      engine.updateCamera();
    }
  });

  const startScreens = [...start.querySelectorAll("[data-screen]")];
  const speedSlider = document.getElementById("speed-slider");
  const speedValue = document.getElementById("speed-value");
  const musicToggle = document.getElementById("music-toggle");
  const sfxToggle = document.getElementById("sfx-toggle");
  const invertToggle = document.getElementById("invert-toggle");

  function showStartScreen(name) {
    startScreen = name;
    startScreens.forEach((el) => {
      el.classList.toggle("hidden", el.dataset.screen !== name);
    });
  }

  function showStartRoot() {
    showStartScreen("root");
  }

  function renderScoreTable() {
    const table = document.getElementById("score-table");
    const career = ScoreBoard.career();
    const rows = [`<div class="score-row"><span>you</span><span>${career}</span></div>`];
    const history = ScoreBoard.load().slice(0, 8);
    history.forEach((entry) => {
      rows.push(
        `<div class="score-row"><span>${entry.word || "—"}</span><span>${entry.score}</span></div>`
      );
    });
    table.innerHTML = rows.join("");
  }

  function syncSettingsUI() {
    const speed = settings.speed == null ? MODE.dailyWord.cruise : settings.speed;
    speedSlider.value = String(speed);
    speedValue.textContent = `${Math.round(speed)} pt/s`;
    musicToggle.classList.toggle("on", audio.musicEnabled);
    sfxToggle.classList.toggle("on", audio.sfxEnabled);
    invertToggle.classList.toggle("on", settings.invert);
  }

  start.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-open], [data-mode], [data-howto], [data-rules]");
    if (!btn || !start.contains(btn)) return;
    if (btn.dataset.open) {
      audio.playClick();
      if (btn.dataset.open === "score") renderScoreTable();
      if (btn.dataset.open === "settings") syncSettingsUI();
      showStartScreen(btn.dataset.open);
      return;
    }
    if (btn.dataset.mode) {
      audio.playClick();
      startRun(btn.dataset.mode);
      return;
    }
    if (btn.dataset.howto) {
      audio.playClick();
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

  speedSlider.addEventListener("input", () => {
    settings.speed = clamp(Number(speedSlider.value), SPEED_MIN, SPEED_MAX);
    speedValue.textContent = `${Math.round(settings.speed)} pt/s`;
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
    titleMarquee.setPaused(document.hidden);
    if (document.hidden) {
      audio.pauseAll();
      return;
    }
    if (playing && !paused) audio.resumeBed();
    else if (!playing) audio.playLobby();
  });

  function boot() {
    loadSettings();
    syncSettingsUI();
    showStartRoot();
    engine.measure.cache.clear();
    sizeCanvas();
    drawIdle();
    requestAnimationFrame(loop);
  }

  const interReady =
    document.fonts && document.fonts.load
      ? Promise.all([
          document.fonts.load("400 16px Inter"),
          document.fonts.load("500 16px Inter"),
          document.fonts.load("700 48px Inter"),
        ])
      : Promise.resolve();
  interReady.then(boot).catch(boot);
})();
