// Twinlight Atelier — Boot, screen routing, screenshot staging hooks, and input wiring.

import {
  LEVEL_DEFINITIONS,
  SCENE_SIZE,
  getLevelDefinition,
  hitTestDifference,
  pickHintTarget,
} from './differences.js';
import { createBakedScenePair, renderSceneToCanvas } from './scenes.js';
import { renderPanelFrame } from './render.js';
import { createAudioEngine } from './audio.js';
import {
  COMBO_WINDOW_SEC,
  activateHint,
  computeAccuracy,
  computeStars,
  createGameState,
  formatTimer,
  registerFind,
  registerMistake,
  saveProgress,
  startLevelState,
  tickState,
} from './state.js';

function parseQueryParams() {
  const params = new URLSearchParams(window.location.search);
  const rawSeed = params.get('seed');
  const parsedSeed = rawSeed !== null && Number.isFinite(Number(rawSeed)) ? Math.floor(Number(rawSeed)) : 7;
  const shot = params.get('shot');
  const validShots = new Set(['play', 'title', 'hint', 'complete']);
  return {
    seed: parsedSeed,
    shot: shot && validShots.has(shot) ? shot : null,
  };
}

function bootGame() {
  const { seed, shot } = parseQueryParams();
  const state = createGameState(seed);
  state.shotMode = shot;
  const audio = createAudioEngine(state.progress.muted);

  // DOM References
  const elTitleScreen = document.getElementById('title-screen');
  const elGameScreen = document.getElementById('game-screen');
  const elLevelGrid = document.getElementById('level-grid');
  const elTitleStarsSummary = document.getElementById('title-stars-summary');
  const btnPlayMain = document.getElementById('btn-play-main');
  const btnTitleMute = document.getElementById('btn-title-mute');

  const elHudLevelNum = document.getElementById('hud-level-num');
  const elHudLevelName = document.getElementById('hud-level-name');
  const elHudCounter = document.getElementById('hud-counter');
  const elHudPips = document.getElementById('hud-pips');
  const elHudScore = document.getElementById('hud-score');
  const elHudComboPill = document.getElementById('hud-combo-pill');
  const elHudCombo = document.getElementById('hud-combo');
  const elHudComboBar = document.getElementById('hud-combo-bar');
  const elHudTimerPill = document.getElementById('hud-timer-pill');
  const elHudTimer = document.getElementById('hud-timer');
  const elHudTimerBar = document.getElementById('hud-timer-bar');
  const elHudHintsLeft = document.getElementById('hud-hints-left');
  const elStatusNote = document.getElementById('status-note');

  const btnMenu = document.getElementById('btn-menu');
  const btnHint = document.getElementById('btn-hint');
  const btnMagnifier = document.getElementById('btn-magnifier');
  const btnPause = document.getElementById('btn-pause');
  const btnMute = document.getElementById('btn-mute');

  const canvasLeft = document.getElementById('canvas-left');
  const canvasRight = document.getElementById('canvas-right');

  const overlayPause = document.getElementById('overlay-pause');
  const overlayComplete = document.getElementById('overlay-complete');
  const overlayTimeout = document.getElementById('overlay-timeout');

  const btnResume = document.getElementById('btn-resume');
  const btnPauseRestart = document.getElementById('btn-pause-restart');
  const btnPauseMenu = document.getElementById('btn-pause-menu');

  const elCompleteKicker = document.getElementById('complete-kicker');
  const elCompleteTitle = document.getElementById('complete-title');
  const elCompleteStars = document.getElementById('complete-stars');
  const elResScore = document.getElementById('res-score');
  const elResTime = document.getElementById('res-time');
  const elResAccuracy = document.getElementById('res-accuracy');
  const elResBonus = document.getElementById('res-bonus');
  const btnNextLevel = document.getElementById('btn-next-level');
  const btnReplayLevel = document.getElementById('btn-replay-level');
  const btnCompleteMenu = document.getElementById('btn-complete-menu');

  const elTimeoutSummary = document.getElementById('timeout-summary');
  const btnTimeoutRetry = document.getElementById('btn-timeout-retry');
  const btnTimeoutMenu = document.getElementById('btn-timeout-menu');

  let bakedPair = null;
  let rightHoldZoom = false;

  function syncMuteButtons() {
    const muted = audio.isMuted();
    btnMute.textContent = muted ? 'Muted' : 'SFX';
    btnMute.setAttribute('aria-pressed', String(muted));
    btnTitleMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
    btnTitleMute.setAttribute('aria-pressed', String(muted));
  }

  function toggleMute() {
    const next = !audio.isMuted();
    audio.setMuted(next);
    state.progress.muted = next;
    if (!state.shotMode) saveProgress(state.progress);
    syncMuteButtons();
    if (!next) audio.playUiClick();
  }

  function renderStarString(earned, total = 3) {
    let html = '';
    for (let i = 0; i < total; i++) {
      html += i < earned ? '&#9733;' : '<span class="star-empty">&#9733;</span>';
    }
    return html;
  }

  function buildTitleGallery() {
    elLevelGrid.innerHTML = '';
    const totalStars = state.progress.bestStars.reduce((sum, s) => sum + s, 0);
    elTitleStarsSummary.innerHTML = `${totalStars} / ${LEVEL_DEFINITIONS.length * 3} &#9733;`;

    LEVEL_DEFINITIONS.forEach((level, idx) => {
      const unlocked = idx <= state.progress.unlockedLevel;
      const earned = state.progress.bestStars[idx] || 0;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = unlocked ? 'level-card' : 'level-card level-card--locked';
      card.disabled = !unlocked;

      const previewWrap = document.createElement('div');
      previewWrap.className = 'level-preview-wrap';

      const previewCanvas = document.createElement('canvas');
      previewCanvas.className = 'level-preview-canvas';
      previewCanvas.width = 420;
      previewCanvas.height = 420;
      renderSceneToCanvas(previewCanvas, level.id, new Set(), state.seed);
      previewWrap.appendChild(previewCanvas);

      const numBadge = document.createElement('span');
      numBadge.className = 'level-card-num';
      numBadge.textContent = `Folio ${level.number}`;
      previewWrap.appendChild(numBadge);

      const diffBadge = document.createElement('span');
      diffBadge.className = 'level-card-diffs';
      diffBadge.textContent = `${level.differences.length} diffs`;
      previewWrap.appendChild(diffBadge);

      if (!unlocked) {
        const veil = document.createElement('div');
        veil.className = 'level-lock-veil';
        veil.innerHTML = '<span class="lock-badge">&#128274;</span><span>Locked</span>';
        previewWrap.appendChild(veil);
      }

      const footer = document.createElement('div');
      footer.className = 'level-card-footer';

      const titleSpan = document.createElement('span');
      titleSpan.className = 'level-card-title';
      titleSpan.textContent = level.name;

      const starsSpan = document.createElement('span');
      starsSpan.className = 'level-card-stars';
      starsSpan.innerHTML = renderStarString(earned, 3);

      footer.appendChild(titleSpan);
      footer.appendChild(starsSpan);

      card.appendChild(previewWrap);
      card.appendChild(footer);

      if (unlocked) {
        card.addEventListener('click', () => {
          audio.unlock();
          audio.playUiClick();
          openLevel(idx);
        });
      }

      elLevelGrid.appendChild(card);
    });
  }

  function showTitleScreen() {
    state.screen = 'title';
    state.paused = false;
    state.finished = null;
    state.magnifierOn = false;
    elGameScreen.classList.add('hidden');
    elTitleScreen.classList.remove('hidden');
    buildTitleGallery();
  }

  function openLevel(levelIndex) {
    startLevelState(state, levelIndex);
    const level = getLevelDefinition(levelIndex);
    bakedPair = createBakedScenePair(level, state.seed, 1200);

    elTitleScreen.classList.add('hidden');
    elGameScreen.classList.remove('hidden');
    rebuildPips(level);
    syncHud();
    syncOverlays();
  }

  function rebuildPips(level) {
    elHudPips.innerHTML = '';
    for (let i = 0; i < level.differences.length; i++) {
      const pip = document.createElement('span');
      pip.className = 'pip';
      elHudPips.appendChild(pip);
    }
  }

  function syncHud() {
    const level = getLevelDefinition(state.levelIndex);
    const total = level.differences.length;
    const found = state.foundIds.size;
    const remaining = total - found;

    elHudLevelNum.textContent = `Folio ${level.number}`;
    elHudLevelName.textContent = level.name;
    elHudCounter.textContent = `${found} of ${total} found \u00b7 ${remaining} to go`;

    const pips = elHudPips.children;
    for (let i = 0; i < pips.length; i++) {
      pips[i].classList.toggle('pip--found', i < found);
    }

    elHudScore.textContent = String(state.score);
    elHudCombo.textContent = `\u00d7${state.combo}`;
    elHudComboPill.classList.toggle('combo--active', state.combo > 1);
    const comboPct = state.comboTimer > 0 ? Math.min(100, (state.comboTimer / COMBO_WINDOW_SEC) * 100) : 0;
    elHudComboBar.style.width = `${comboPct.toFixed(1)}%`;

    elHudTimer.textContent = formatTimer(state.timeLeft);
    const timePct = state.duration > 0 ? Math.max(0, Math.min(100, (state.timeLeft / state.duration) * 100)) : 0;
    elHudTimerBar.style.width = `${timePct.toFixed(1)}%`;

    const urgent = state.timeLeft <= 30;
    const warn = !urgent && timePct <= 50;
    elHudTimerBar.classList.toggle('timer-fill--coral', urgent);
    elHudTimerBar.classList.toggle('timer-fill--gold', warn);
    elHudTimerPill.classList.toggle('timer--urgent', urgent && !state.finished);
    elHudTimerPill.classList.toggle('timer--warn', warn && !state.finished);

    elHudHintsLeft.textContent = String(state.hintsLeft);
    btnHint.disabled = state.hintsLeft <= 0 || Boolean(state.finished) || state.paused;

    btnMagnifier.setAttribute('aria-pressed', String(state.magnifierOn));
    canvasLeft.classList.toggle('scene-canvas--magnifier', state.magnifierOn);
    canvasRight.classList.toggle('scene-canvas--magnifier', state.magnifierOn);

    elStatusNote.textContent = state.statusMessage;
    elStatusNote.classList.toggle('status-note--warn', state.statusWarn);
  }

  function syncOverlays() {
    const level = getLevelDefinition(state.levelIndex);
    overlayPause.classList.toggle('hidden', !state.paused || Boolean(state.finished));
    overlayComplete.classList.toggle('hidden', state.finished !== 'complete');
    overlayTimeout.classList.toggle('hidden', state.finished !== 'timeout');

    if (state.finished === 'complete') {
      const stars = computeStars(state);
      const timeUsed = Math.max(0, state.duration - Math.round(state.timeLeft));
      elCompleteKicker.textContent = `Folio ${level.number} Complete`;
      elCompleteTitle.textContent = `${level.name} Mastered`;
      let starHtml = '';
      for (let i = 0; i < 3; i++) {
        starHtml += i < stars
          ? '<span class="star-lit">&#9733;</span>'
          : '<span class="star-dim">&#9733;</span>';
      }
      elCompleteStars.innerHTML = starHtml;
      elResScore.textContent = String(state.score);
      elResTime.textContent = formatTimer(timeUsed);
      elResAccuracy.textContent = `${computeAccuracy(state)}%`;
      elResBonus.textContent = `+${state.timeBonus}`;
      const hasNext = state.levelIndex + 1 < LEVEL_DEFINITIONS.length;
      btnNextLevel.textContent = hasNext ? 'Next Folio' : 'All Folios Done';
      btnNextLevel.disabled = !hasNext;
    } else if (state.finished === 'timeout') {
      elTimeoutSummary.textContent = `You spotted ${state.foundIds.size} of ${level.differences.length} differences in ${level.name}.`;
    }
  }

  function toSceneCoords(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * SCENE_SIZE;
    const y = ((clientY - rect.top) / rect.height) * SCENE_SIZE;
    return {
      x: Math.max(0, Math.min(SCENE_SIZE, x)),
      y: Math.max(0, Math.min(SCENE_SIZE, y)),
    };
  }

  function handleInspectSpot(px, py, panelSide) {
    if (state.screen !== 'play' || state.paused || state.finished || state.shotMode) return;
    audio.unlock();
    const level = getLevelDefinition(state.levelIndex);
    const result = hitTestDifference(level, state.foundIds, px, py);

    if (result.status === 'already_found') {
      state.statusWarn = false;
      state.statusMessage = `Already spotted: ${result.diff.label}.`;
      syncHud();
      return;
    }

    if (result.status === 'found') {
      const outcome = registerFind(state, result.diff, panelSide);
      audio.playFindChime(state.combo);
      if (outcome.completed) {
        audio.playCompleteArpeggio();
      }
      syncHud();
      syncOverlays();
      return;
    }

    registerMistake(state, px, py, panelSide);
    audio.playWrongThud();
    syncHud();
    syncOverlays();
  }

  function triggerHintAction() {
    if (state.screen !== 'play' || state.paused || state.finished || state.shotMode) return;
    audio.unlock();
    const level = getLevelDefinition(state.levelIndex);
    const target = pickHintTarget(level, state.foundIds);
    if (activateHint(state, target)) {
      audio.playHintShimmer();
      syncHud();
    }
  }

  function toggleMagnifier() {
    if (state.screen !== 'play' || state.paused || state.finished || state.shotMode) return;
    audio.unlock();
    audio.playUiClick();
    state.magnifierOn = !state.magnifierOn;
    if (state.magnifierOn && !state.pointer.active) {
      state.pointer.active = true;
      state.pointer.panel = state.reticle.active ? state.reticle.panel : 'right';
      state.pointer.x = state.reticle.active ? state.reticle.x : 300;
      state.pointer.y = state.reticle.active ? state.reticle.y : 300;
    }
    syncHud();
  }

  function togglePause() {
    if (state.screen !== 'play' || state.finished || state.shotMode) return;
    audio.unlock();
    audio.playUiClick();
    state.paused = !state.paused;
    syncHud();
    syncOverlays();
  }

  // Bind Canvas Pointer & Right-Hold Magnifier Events
  function bindCanvasEvents(canvas, panelSide) {
    canvas.addEventListener('pointermove', (ev) => {
      if (state.shotMode) return;
      const pt = toSceneCoords(canvas, ev.clientX, ev.clientY);
      state.pointer.active = true;
      state.pointer.panel = panelSide;
      state.pointer.x = pt.x;
      state.pointer.y = pt.y;
    });

    canvas.addEventListener('pointerleave', () => {
      if (state.shotMode) return;
      if (state.pointer.panel === panelSide) {
        state.pointer.active = false;
      }
      if (rightHoldZoom) {
        rightHoldZoom = false;
        state.magnifierOn = false;
        syncHud();
      }
    });

    canvas.addEventListener('pointerdown', (ev) => {
      if (state.shotMode) return;
      const pt = toSceneCoords(canvas, ev.clientX, ev.clientY);
      state.pointer.active = true;
      state.pointer.panel = panelSide;
      state.pointer.x = pt.x;
      state.pointer.y = pt.y;
      state.reticle.active = false;

      if (ev.button === 2) {
        rightHoldZoom = true;
        state.magnifierOn = true;
        syncHud();
        return;
      }
      if (ev.button === 0) {
        handleInspectSpot(pt.x, pt.y, panelSide);
      }
    });

    canvas.addEventListener('pointerup', (ev) => {
      if (ev.button === 2 && rightHoldZoom) {
        rightHoldZoom = false;
        state.magnifierOn = false;
        syncHud();
      }
    });

    canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
  }

  bindCanvasEvents(canvasLeft, 'left');
  bindCanvasEvents(canvasRight, 'right');

  // Wire HUD & Overlay Buttons
  btnPlayMain.addEventListener('click', () => {
    audio.unlock();
    audio.playUiClick();
    openLevel(state.progress.unlockedLevel);
  });

  btnTitleMute.addEventListener('click', toggleMute);
  btnMute.addEventListener('click', toggleMute);
  btnHint.addEventListener('click', triggerHintAction);
  btnMagnifier.addEventListener('click', toggleMagnifier);
  btnPause.addEventListener('click', togglePause);

  btnMenu.addEventListener('click', () => {
    audio.playUiClick();
    showTitleScreen();
  });
  btnResume.addEventListener('click', () => {
    audio.playUiClick();
    state.paused = false;
    syncHud();
    syncOverlays();
  });
  btnPauseRestart.addEventListener('click', () => {
    audio.playUiClick();
    openLevel(state.levelIndex);
  });
  btnPauseMenu.addEventListener('click', () => {
    audio.playUiClick();
    showTitleScreen();
  });
  btnNextLevel.addEventListener('click', () => {
    audio.playUiClick();
    if (state.levelIndex + 1 < LEVEL_DEFINITIONS.length) {
      openLevel(state.levelIndex + 1);
    }
  });
  btnReplayLevel.addEventListener('click', () => {
    audio.playUiClick();
    openLevel(state.levelIndex);
  });
  btnCompleteMenu.addEventListener('click', () => {
    audio.playUiClick();
    showTitleScreen();
  });
  btnTimeoutRetry.addEventListener('click', () => {
    audio.playUiClick();
    openLevel(state.levelIndex);
  });
  btnTimeoutMenu.addEventListener('click', () => {
    audio.playUiClick();
    showTitleScreen();
  });

  // Keyboard Controls + Crosshair Reticle Mode
  window.addEventListener('keydown', (ev) => {
    if (state.shotMode) return;
    const key = ev.key.toLowerCase();

    if (key === 'm') {
      toggleMute();
      return;
    }

    if (state.screen !== 'play') return;

    if (key === 'p' || key === 'escape') {
      ev.preventDefault();
      togglePause();
      return;
    }
    if (key === 'h') {
      ev.preventDefault();
      triggerHintAction();
      return;
    }
    if (key === 'z') {
      ev.preventDefault();
      toggleMagnifier();
      return;
    }
    if (key === 'r' && !ev.ctrlKey && !ev.metaKey) {
      ev.preventDefault();
      openLevel(state.levelIndex);
      return;
    }

    if (state.paused || state.finished) return;

    const step = ev.shiftKey ? 8 : 22;
    if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
      ev.preventDefault();
      state.reticle.active = true;
      if (ev.key === 'ArrowUp') state.reticle.y = Math.max(12, state.reticle.y - step);
      if (ev.key === 'ArrowDown') state.reticle.y = Math.min(SCENE_SIZE - 12, state.reticle.y + step);
      if (ev.key === 'ArrowLeft') state.reticle.x = Math.max(12, state.reticle.x - step);
      if (ev.key === 'ArrowRight') state.reticle.x = Math.min(SCENE_SIZE - 12, state.reticle.x + step);
      if (state.magnifierOn) {
        state.pointer.active = true;
        state.pointer.panel = state.reticle.panel;
        state.pointer.x = state.reticle.x;
        state.pointer.y = state.reticle.y;
      }
      return;
    }

    if (ev.key === 'Tab') {
      ev.preventDefault();
      state.reticle.active = true;
      state.reticle.panel = state.reticle.panel === 'left' ? 'right' : 'left';
      if (state.magnifierOn) {
        state.pointer.active = true;
        state.pointer.panel = state.reticle.panel;
        state.pointer.x = state.reticle.x;
        state.pointer.y = state.reticle.y;
      }
      return;
    }

    if ((ev.key === 'Enter' || ev.key === ' ') && state.reticle.active) {
      ev.preventDefault();
      handleInspectSpot(state.reticle.x, state.reticle.y, state.reticle.panel);
    }
  });

  // Deterministic Screenshot Staging Hooks (?shot=play|title|hint|complete&seed=7)
  function applyScreenshotState(shotName) {
    if (shotName === 'title') {
      state.progress = {
        unlockedLevel: 2,
        bestStars: [3, 2, 0, 0, 0, 0],
        bestScores: [1860, 1520, 0, 0, 0, 0],
        muted: false,
      };
      showTitleScreen();
      return;
    }

    if (shotName === 'play') {
      openLevel(1); // Level 2: Night Market (8 diffs)
      const level = getLevelDefinition(1);
      const stagedFound = ['market-moon-phase', 'market-sign-glyph', 'market-lucky-cat'];
      stagedFound.forEach((id) => {
        state.foundIds.add(id);
        state.foundAnims.set(id, { progress: 1 });
      });
      state.score = 500;
      state.combo = 2;
      state.comboTimer = 4.3;
      state.timeLeft = 107; // 01:47
      state.hintsLeft = 2;
      state.clicks = 3;
      state.statusMessage = `Found: Ceramic lucky cat! ${level.differences.length - stagedFound.length} more to uncover.`;
      syncHud();
      syncOverlays();
      return;
    }

    if (shotName === 'hint') {
      openLevel(3); // Level 4: Botanical Glasshouse (9 diffs)
      const level = getLevelDefinition(3);
      const stagedFound = [
        'glass-dome-crest',
        'glass-hanging-fern',
        'glass-hibiscus-bloom',
        'glass-seed-basket',
      ];
      stagedFound.forEach((id) => {
        state.foundIds.add(id);
        state.foundAnims.set(id, { progress: 1 });
      });
      const hintTarget = level.differences.find((d) => d.id === 'glass-orchid-pot');
      state.hint = {
        diffId: hintTarget.id,
        x: hintTarget.x,
        y: hintTarget.y,
        timer: 1.8,
        duration: 2.6,
      };
      state.magnifierOn = true;
      state.pointer = { active: true, panel: 'right', x: 486, y: 352 };
      state.score = 650;
      state.combo = 2;
      state.comboTimer = 3.5;
      state.timeLeft = 118; // 01:58
      state.hintsLeft = 2;
      state.clicks = 4;
      state.statusMessage = 'Hint active on the original folio (-50 pts). Magnifier inspecting altered folio.';
      syncHud();
      syncOverlays();
      return;
    }

    if (shotName === 'complete') {
      openLevel(2); // Level 3: Alpine Cabin (8 diffs)
      const level = getLevelDefinition(2);
      level.differences.forEach((d) => {
        state.foundIds.add(d.id);
        state.foundAnims.set(d.id, { progress: 1 });
      });
      state.timeLeft = 88; // 01:28 left -> 01:17 used
      state.timeBonus = 880;
      state.score = 2180;
      state.combo = 3;
      state.comboTimer = 4.0;
      state.mistakes = 1;
      state.clicks = 9;
      state.hintsLeft = 2;
      state.finished = 'complete';
      state.statusMessage = 'All 8 differences found! Time bonus +880.';
      syncHud();
      syncOverlays();
    }
  }

  // Initial Screen Setup
  syncMuteButtons();
  if (shot) {
    applyScreenshotState(shot);
  } else {
    showTitleScreen();
  }

  // Main Animation Loop (requestAnimationFrame with delta time)
  let lastTimestamp = performance.now();
  function frameLoop(now) {
    const dt = Math.min(0.1, Math.max(0, (now - lastTimestamp) / 1000));
    lastTimestamp = now;

    if (state.screen === 'play' && bakedPair) {
      const prevFinished = state.finished;
      tickState(state, dt, () => audio.playTimerTick());
      const level = getLevelDefinition(state.levelIndex);
      renderPanelFrame(canvasLeft, bakedPair.leftBuffer, 'left', level, state);
      renderPanelFrame(canvasRight, bakedPair.rightBuffer, 'right', level, state);

      if (!state.shotMode) {
        syncHud();
        if (prevFinished !== state.finished) {
          syncOverlays();
        }
      }
    }

    window.requestAnimationFrame(frameLoop);
  }

  // Paint immediately before first RAF so headless screenshotters see crisp art instantly
  if (state.screen === 'play' && bakedPair) {
    const level = getLevelDefinition(state.levelIndex);
    renderPanelFrame(canvasLeft, bakedPair.leftBuffer, 'left', level, state);
    renderPanelFrame(canvasRight, bakedPair.rightBuffer, 'right', level, state);
  }
  window.requestAnimationFrame(frameLoop);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootGame, { once: true });
} else {
  bootGame();
}
