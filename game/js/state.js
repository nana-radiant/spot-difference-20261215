// Twinlight Atelier — Game state, scoring, combo timer, progression, and localStorage persistence.

import { LEVEL_DEFINITIONS, getLevelDefinition } from './differences.js';

const STORAGE_KEY = 'twinlight_atelier_progress_v1';

export const COMBO_WINDOW_SEC = 6.0;
export const MAX_COMBO = 4;
export const BASE_FIND_POINTS = 100;
export const HINT_COST = 50;
export const WRONG_TIME_PENALTY = 5;
export const HINTS_PER_LEVEL = 3;
export const HINT_DURATION_SEC = 2.6;

export function loadProgress() {
  const count = LEVEL_DEFINITIONS.length;
  const fallback = {
    unlockedLevel: 0,
    bestStars: new Array(count).fill(0),
    bestScores: new Array(count).fill(0),
    muted: false,
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    const bestStars = new Array(count).fill(0).map((_, i) => {
      const v = Array.isArray(parsed.bestStars) ? Number(parsed.bestStars[i]) : 0;
      return Number.isFinite(v) ? Math.max(0, Math.min(3, Math.floor(v))) : 0;
    });
    const bestScores = new Array(count).fill(0).map((_, i) => {
      const v = Array.isArray(parsed.bestScores) ? Number(parsed.bestScores[i]) : 0;
      return Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
    });
    const unlockedLevel = Number.isFinite(Number(parsed.unlockedLevel))
      ? Math.max(0, Math.min(count - 1, Math.floor(Number(parsed.unlockedLevel))))
      : 0;
    return {
      unlockedLevel,
      bestStars,
      bestScores,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return fallback;
  }
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      unlockedLevel: progress.unlockedLevel,
      bestStars: progress.bestStars,
      bestScores: progress.bestScores,
      muted: progress.muted,
    }));
  } catch {
    // Ignore storage errors under restricted file:// contexts.
  }
}

export function createGameState(seed = 7) {
  const progress = loadProgress();
  return {
    screen: 'title',
    seed,
    shotMode: null,
    progress,
    levelIndex: 0,
    foundIds: new Set(),
    foundAnims: new Map(),
    score: 0,
    timeBonus: 0,
    combo: 1,
    comboTimer: 0,
    timeLeft: 150,
    duration: 150,
    lastTickSecond: null,
    hintsLeft: HINTS_PER_LEVEL,
    mistakes: 0,
    clicks: 0,
    paused: false,
    finished: null, // null | 'complete' | 'timeout'
    magnifierOn: false,
    pointer: { active: false, panel: 'left', x: 300, y: 300 },
    reticle: { active: false, panel: 'right', x: 300, y: 300 },
    hint: null, // { diffId, x, y, timer, duration }
    floaters: [], // { x, y, panel, text, color, age, life }
    wrongRipples: [], // { x, y, panel, age, life }
    sparkles: [], // { x, y, vx, vy, color, size, age, life }
    shake: { left: 0, right: 0 },
    statusMessage: 'Inspect both folios carefully and click any difference.',
    statusWarn: false,
    elapsedTime: 0,
  };
}

export function startLevelState(state, levelIndex) {
  const level = getLevelDefinition(levelIndex);
  state.screen = 'play';
  state.levelIndex = levelIndex;
  state.foundIds = new Set();
  state.foundAnims = new Map();
  state.score = 0;
  state.timeBonus = 0;
  state.combo = 1;
  state.comboTimer = 0;
  state.timeLeft = level.durationSec;
  state.duration = level.durationSec;
  state.lastTickSecond = null;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.mistakes = 0;
  state.clicks = 0;
  state.paused = false;
  state.finished = null;
  state.hint = null;
  state.floaters = [];
  state.wrongRipples = [];
  state.sparkles = [];
  state.shake = { left: 0, right: 0 };
  state.reticle = { active: false, panel: 'right', x: 300, y: 300 };
  state.statusMessage = `Folio ${level.number}: ${level.name} — spot all ${level.differences.length} differences.`;
  state.statusWarn = false;
}

export function registerFind(state, diff, panelSide) {
  const level = getLevelDefinition(state.levelIndex);
  state.clicks += 1;
  state.foundIds.add(diff.id);
  state.foundAnims.set(diff.id, { progress: 0 });

  if (state.comboTimer > 0) {
    state.combo = Math.min(MAX_COMBO, state.combo + 1);
  } else {
    state.combo = 1;
  }
  state.comboTimer = COMBO_WINDOW_SEC;

  const gained = BASE_FIND_POINTS * state.combo;
  state.score += gained;

  if (state.hint && state.hint.diffId === diff.id) {
    state.hint = null;
  }

  state.floaters.push({
    x: diff.x,
    y: diff.y - 14,
    panel: panelSide,
    text: state.combo > 1 ? `+${gained} (x${state.combo})` : `+${gained}`,
    color: '#d94e43',
    age: 0,
    life: 1.15,
  });

  const colors = ['#d94e43', '#efc562', '#fffdf8', '#23747e'];
  for (let i = 0; i < 12; i++) {
    const angle = (Math.PI * 2 * i) / 12 + (i % 2) * 0.14;
    const speed = 48 + (i % 3) * 28;
    state.sparkles.push({
      x: diff.x,
      y: diff.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: colors[i % colors.length],
      size: 3.5 + (i % 3) * 1.4,
      age: 0,
      life: 0.65,
    });
  }

  const remaining = level.differences.length - state.foundIds.size;
  state.statusWarn = false;
  if (remaining > 0) {
    state.statusMessage = `Found: ${diff.label}! ${remaining} more to uncover.`;
  } else {
    const bonus = Math.round(state.timeLeft) * 10;
    state.timeBonus = bonus;
    state.score += bonus;
    state.finished = 'complete';
    state.statusMessage = `All ${level.differences.length} differences found! Time bonus +${bonus}.`;
    recordLevelCompletion(state);
  }

  return { gained, completed: state.finished === 'complete' };
}

export function registerMistake(state, px, py, panelSide) {
  state.clicks += 1;
  state.mistakes += 1;
  state.combo = 1;
  state.comboTimer = 0;
  state.timeLeft = Math.max(0, state.timeLeft - WRONG_TIME_PENALTY);
  state.shake[panelSide] = 0.32;

  state.wrongRipples.push({
    x: px,
    y: py,
    panel: panelSide,
    age: 0,
    life: 0.6,
  });
  state.floaters.push({
    x: px,
    y: py - 10,
    panel: panelSide,
    text: `-${WRONG_TIME_PENALTY}s`,
    color: '#b8322a',
    age: 0,
    life: 0.95,
  });

  state.statusWarn = true;
  state.statusMessage = `No difference there — ${WRONG_TIME_PENALTY}s penalty & combo reset.`;

  if (state.timeLeft <= 0 && !state.finished) {
    state.finished = 'timeout';
  }
}

export function activateHint(state, targetDiff) {
  if (!targetDiff || state.hintsLeft <= 0 || state.finished || state.paused) return false;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - HINT_COST);
  state.hint = {
    diffId: targetDiff.id,
    x: targetDiff.x,
    y: targetDiff.y,
    timer: HINT_DURATION_SEC,
    duration: HINT_DURATION_SEC,
  };
  state.statusWarn = false;
  state.statusMessage = `Hint active on the original folio (-${HINT_COST} pts). Look within the golden ring.`;
  return true;
}

export function computeAccuracy(state) {
  if (state.clicks === 0) return 100;
  return Math.round((state.foundIds.size / state.clicks) * 100);
}

export function computeStars(state) {
  const ratio = state.duration > 0 ? state.timeLeft / state.duration : 0;
  if (ratio >= 0.42 && state.mistakes <= 2) return 3;
  if (ratio >= 0.18 && state.mistakes <= 5) return 2;
  return 1;
}

export function recordLevelCompletion(state) {
  if (state.shotMode) return;
  const idx = state.levelIndex;
  const stars = computeStars(state);
  if (stars > state.progress.bestStars[idx]) {
    state.progress.bestStars[idx] = stars;
  }
  if (state.score > state.progress.bestScores[idx]) {
    state.progress.bestScores[idx] = state.score;
  }
  if (idx + 1 < LEVEL_DEFINITIONS.length && state.progress.unlockedLevel < idx + 1) {
    state.progress.unlockedLevel = idx + 1;
  }
  saveProgress(state.progress);
}

export function tickState(state, dt, onTimerTick) {
  state.elapsedTime += dt;

  // Update visual animations even in shot mode (gentle idle), except freeze timer/gameplay in shot mode.
  for (const [, meta] of state.foundAnims) {
    if (meta.progress < 1) {
      meta.progress = Math.min(1, meta.progress + dt * 3.8);
    }
  }

  state.floaters = state.floaters.filter((f) => {
    f.age += dt;
    f.y -= dt * 36;
    return f.age < f.life;
  });

  state.wrongRipples = state.wrongRipples.filter((r) => {
    r.age += dt;
    return r.age < r.life;
  });

  state.sparkles = state.sparkles.filter((s) => {
    s.age += dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vx *= 0.94;
    s.vy *= 0.94;
    return s.age < s.life;
  });

  if (state.shake.left > 0) state.shake.left = Math.max(0, state.shake.left - dt);
  if (state.shake.right > 0) state.shake.right = Math.max(0, state.shake.right - dt);

  if (state.shotMode || state.screen !== 'play' || state.paused || state.finished) {
    return;
  }

  if (state.hint) {
    state.hint.timer -= dt;
    if (state.hint.timer <= 0) {
      state.hint = null;
    }
  }

  if (state.comboTimer > 0) {
    state.comboTimer = Math.max(0, state.comboTimer - dt);
    if (state.comboTimer === 0) {
      state.combo = 1;
    }
  }

  state.timeLeft = Math.max(0, state.timeLeft - dt);
  const wholeSec = Math.ceil(state.timeLeft);
  if (wholeSec <= 10 && wholeSec > 0 && state.lastTickSecond !== wholeSec) {
    state.lastTickSecond = wholeSec;
    if (onTimerTick) onTimerTick();
  }

  if (state.timeLeft <= 0) {
    state.finished = 'timeout';
    const level = getLevelDefinition(state.levelIndex);
    state.statusWarn = true;
    state.statusMessage = `Time expired — you found ${state.foundIds.size} of ${level.differences.length}.`;
  }
}

export function formatTimer(seconds) {
  const clamped = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
