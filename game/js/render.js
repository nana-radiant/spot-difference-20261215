// Twinlight Atelier — Canvas panel rendering, found markers, hint pulse, sparkles, and 1.8x magnifier lens.

import { SCENE_SIZE } from './differences.js';
import { PALETTE } from './scenes.js';

function pillPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function drawFoundMarker(ctx, diff, progress = 1) {
  const scale = progress < 1 ? Math.max(0.2, easeOutBack(progress)) : 1;
  const radius = Math.max(24, Math.min(34, diff.r * 0.86));

  ctx.save();
  ctx.translate(diff.x, diff.y);
  ctx.scale(scale, scale);

  // Soft ink shadow behind ring
  ctx.beginPath();
  ctx.arc(0, 2, radius + 3, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(28, 44, 59, 0.32)';
  ctx.lineWidth = 7;
  ctx.stroke();

  // Outer coral-red ring
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.coral;
  ctx.lineWidth = 6.2;
  ctx.stroke();

  // Crisp inner white ring
  ctx.beginPath();
  ctx.arc(0, 0, radius - 4, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.creamBright;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Thin outer ink outline for storybook pop
  ctx.beginPath();
  ctx.arc(0, 0, radius + 3.1, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Checkmark badge pinned at top-right of ring
  const bx = Math.cos(-Math.PI * 0.25) * radius;
  const by = Math.sin(-Math.PI * 0.25) * radius;
  ctx.beginPath();
  ctx.arc(bx, by, 9.5, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.goldBright;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Crisp checkmark inside badge
  ctx.beginPath();
  ctx.moveTo(bx - 4.2, by + 0.2);
  ctx.lineTo(bx - 1.1, by + 3.4);
  ctx.lineTo(bx + 4.6, by - 3.2);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.restore();
}

export function drawHintPulse(ctx, hint, elapsedTime) {
  if (!hint) return;
  const phase = (elapsedTime * 2.2) % 1;
  const pulse = 0.5 + 0.5 * Math.sin(elapsedTime * 5.2);
  const baseRadius = 86;
  const outerRadius = baseRadius + pulse * 8;

  ctx.save();
  ctx.translate(hint.x, hint.y);

  // Soft warm gold halo over region
  const grad = ctx.createRadialGradient(0, 0, 12, 0, 0, outerRadius + 16);
  grad.addColorStop(0, 'rgba(244, 204, 103, 0.26)');
  grad.addColorStop(0.72, 'rgba(244, 204, 103, 0.14)');
  grad.addColorStop(1, 'rgba(244, 204, 103, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, outerRadius + 16, 0, Math.PI * 2);
  ctx.fill();

  // Expanding translucent wave
  ctx.beginPath();
  ctx.arc(0, 0, baseRadius * 0.65 + phase * 42, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(244, 204, 103, ${(1 - phase) * 0.7})`;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Primary dashed gold ring with ink backing
  ctx.setLineDash([12, 7]);
  ctx.lineDashOffset = -elapsedTime * 26;
  ctx.beginPath();
  ctx.arc(0, 0, outerRadius, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 6.5;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 3.8;
  ctx.stroke();
  ctx.setLineDash([]);

  // Small brass "HINT" badge above the circle (clamped inside viewport)
  const labelY = hint.y > 120 ? -outerRadius - 14 : outerRadius + 18;
  ctx.fillStyle = PALETTE.goldBright;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  pillPath(ctx, -34, labelY - 10, 68, 20, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.ink;
  ctx.font = '800 10.5px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HINT AREA', 0, labelY + 0.5);

  ctx.restore();
}

export function drawWrongRipple(ctx, ripple) {
  const t = ripple.age / ripple.life;
  const alpha = Math.max(0, 1 - t);
  const ringR = 12 + t * 28;

  ctx.save();
  ctx.translate(ripple.x, ripple.y);
  ctx.globalAlpha = alpha;

  ctx.beginPath();
  ctx.arc(0, 0, ringR, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.coral;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Crisp red X
  const s = 10;
  ctx.strokeStyle = PALETTE.creamBright;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-s, -s);
  ctx.lineTo(s, s);
  ctx.moveTo(s, -s);
  ctx.lineTo(-s, s);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.coral;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-s, -s);
  ctx.lineTo(s, s);
  ctx.moveTo(s, -s);
  ctx.lineTo(-s, s);
  ctx.stroke();

  ctx.restore();
}

export function drawSparkles(ctx, sparkles) {
  for (const sp of sparkles) {
    const t = sp.age / sp.life;
    const alpha = Math.max(0, 1 - t);
    const sz = sp.size * (1 - t * 0.45);
    ctx.save();
    ctx.translate(sp.x, sp.y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = sp.color;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -sz);
    ctx.lineTo(sz * 0.35, -sz * 0.35);
    ctx.lineTo(sz, 0);
    ctx.lineTo(sz * 0.35, sz * 0.35);
    ctx.lineTo(0, sz);
    ctx.lineTo(-sz * 0.35, sz * 0.35);
    ctx.lineTo(-sz, 0);
    ctx.lineTo(-sz * 0.35, -sz * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

export function drawFloaters(ctx, floaters, panelSide) {
  for (const fl of floaters) {
    if (fl.panel !== panelSide) continue;
    const t = fl.age / fl.life;
    const alpha = t < 0.7 ? 1 : Math.max(0, (1 - t) / 0.3);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '800 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = PALETTE.creamBright;
    ctx.strokeText(fl.text, fl.x, fl.y);
    ctx.fillStyle = fl.color;
    ctx.fillText(fl.text, fl.x, fl.y);
    ctx.restore();
  }
}

export function drawKeyboardReticle(ctx, reticle, elapsedTime) {
  const pulse = 1 + 0.06 * Math.sin(elapsedTime * 6);
  const r = 20 * pulse;
  ctx.save();
  ctx.translate(reticle.x, reticle.y);
  ctx.strokeStyle = PALETTE.creamBright;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.tealDeep;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.moveTo(-r - 8, 0);
  ctx.lineTo(-r + 4, 0);
  ctx.moveTo(r - 4, 0);
  ctx.lineTo(r + 8, 0);
  ctx.moveTo(0, -r - 8);
  ctx.lineTo(0, -r + 4);
  ctx.moveTo(0, r - 4);
  ctx.lineTo(0, r + 8);
  ctx.stroke();
  ctx.restore();
}

export function drawMagnifierLens(ctx, sourceBuffer, lx, ly) {
  const lensRadius = 96;
  const zoom = 1.8;
  const backingScale = sourceBuffer.width / SCENE_SIZE;

  // Choose handle direction so handle stays inside frame nicely
  const handleAngle = lx > 440 ? Math.PI * 0.72 : Math.PI * 0.28;

  ctx.save();

  // Drop shadow under magnifier assembly
  ctx.save();
  ctx.shadowColor = 'rgba(22, 36, 48, 0.36)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.beginPath();
  ctx.arc(lx, ly, lensRadius + 6, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.ink;
  ctx.fill();
  ctx.restore();

  // Illustrated Walnut & Brass Handle
  const hx1 = lx + Math.cos(handleAngle) * (lensRadius + 4);
  const hy1 = ly + Math.sin(handleAngle) * (lensRadius + 4);
  const hx2 = lx + Math.cos(handleAngle) * (lensRadius + 64);
  const hy2 = ly + Math.sin(handleAngle) * (lensRadius + 64);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hx1, hy1);
  ctx.lineTo(hx2, hy2);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 18;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 13;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Brass collar where handle meets bezel
  const cx1 = lx + Math.cos(handleAngle) * (lensRadius + 2);
  const cy1 = ly + Math.sin(handleAngle) * (lensRadius + 2);
  const cx2 = lx + Math.cos(handleAngle) * (lensRadius + 16);
  const cy2 = ly + Math.sin(handleAngle) * (lensRadius + 16);
  ctx.beginPath();
  ctx.moveTo(cx1, cy1);
  ctx.lineTo(cx2, cy2);
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 13;
  ctx.stroke();
  ctx.restore();

  // Clipped Zoomed Glass Region (samples high-res offscreen buffer)
  ctx.save();
  ctx.beginPath();
  ctx.arc(lx, ly, lensRadius, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(lx - lensRadius, ly - lensRadius, lensRadius * 2, lensRadius * 2);

  const srcHalf = (lensRadius / zoom) * backingScale;
  const sx = lx * backingScale - srcHalf;
  const sy = ly * backingScale - srcHalf;
  const sSize = srcHalf * 2;
  ctx.drawImage(
    sourceBuffer,
    sx,
    sy,
    sSize,
    sSize,
    lx - lensRadius,
    ly - lensRadius,
    lensRadius * 2,
    lensRadius * 2
  );

  // Subtle curved glass sheen
  const sheen = ctx.createLinearGradient(lx - lensRadius, ly - lensRadius, lx + lensRadius, ly + lensRadius);
  sheen.addColorStop(0, 'rgba(255, 253, 248, 0.24)');
  sheen.addColorStop(0.45, 'rgba(255, 253, 248, 0)');
  sheen.addColorStop(1, 'rgba(28, 44, 59, 0.1)');
  ctx.fillStyle = sheen;
  ctx.fillRect(lx - lensRadius, ly - lensRadius, lensRadius * 2, lensRadius * 2);

  // Fine center target dot so player knows exact click center
  ctx.beginPath();
  ctx.arc(lx, ly, 4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(217, 78, 67, 0.72)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.creamBright;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();

  // Brass Rim & Ink Outline
  ctx.beginPath();
  ctx.arc(lx, ly, lensRadius + 4, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 11;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 6.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(lx, ly, lensRadius + 2.5, -Math.PI * 0.75, -Math.PI * 0.25);
  ctx.strokeStyle = PALETTE.goldPale;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Small "1.8x" engraving badge on top rim
  ctx.fillStyle = PALETTE.tealDeep;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.8;
  pillPath(ctx, lx - 22, ly - lensRadius - 14, 44, 18, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.creamBright;
  ctx.font = '800 10.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('1.8x', lx, ly - lensRadius - 4.5);

  ctx.restore();
}

export function renderPanelFrame(canvas, sourceBuffer, panelSide, level, state) {
  const ctx = canvas.getContext('2d');
  const scale = canvas.width / SCENE_SIZE;

  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(scale, scale);

  // Gentle panel shake on wrong click
  const shakeRemaining = state.shake[panelSide] || 0;
  if (shakeRemaining > 0) {
    const amp = (shakeRemaining / 0.32) * 6;
    const dx = Math.sin(state.elapsedTime * 54) * amp;
    ctx.translate(dx, 0);
  }

  // Draw crisp baked scene art
  ctx.drawImage(sourceBuffer, 0, 0, SCENE_SIZE, SCENE_SIZE);

  // Hint region pulse on original (left) panel
  if (panelSide === 'left' && state.hint) {
    drawHintPulse(ctx, state.hint, state.elapsedTime);
  }

  // Found markers mirrored on BOTH panels
  for (const diff of level.differences) {
    if (!state.foundIds.has(diff.id)) continue;
    const meta = state.foundAnims.get(diff.id);
    const prog = meta ? meta.progress : 1;
    drawFoundMarker(ctx, diff, prog);
  }

  // Wrong click X ripples on clicked panel
  for (const ripple of state.wrongRipples) {
    if (ripple.panel === panelSide) {
      drawWrongRipple(ctx, ripple);
    }
  }

  // Sparkle bursts mirrored on both panels
  if (state.sparkles.length > 0) {
    drawSparkles(ctx, state.sparkles);
  }

  // Floating "+points" / "-5s" text
  if (state.floaters.length > 0) {
    drawFloaters(ctx, state.floaters, panelSide);
  }

  // Keyboard reticle if active on this panel
  if (state.reticle.active && state.reticle.panel === panelSide && !state.finished && !state.paused) {
    drawKeyboardReticle(ctx, state.reticle, state.elapsedTime);
  }

  // Magnifier lens when enabled and hovering/focused over this panel
  if (state.magnifierOn && state.pointer.active && state.pointer.panel === panelSide && !state.paused && !state.finished) {
    drawMagnifierLens(ctx, sourceBuffer, state.pointer.x, state.pointer.y);
  }

  ctx.restore();
}
