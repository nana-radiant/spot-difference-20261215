// Twinlight Atelier — Six handcrafted flat-illustrated vector scenes on 600x600 logical canvas.
// Palette: warm cream paper, deep teal, coral red, gold, sage green, ink-navy outlines.

import { SCENE_SIZE } from './differences.js';

export const PALETTE = {
  ink: '#1c2c3b',
  inkSoft: '#2e4457',
  cream: '#f7eedd',
  creamBright: '#fdf9f0',
  creamWarm: '#eadbc0',
  sand: '#ddc69d',
  tealDeep: '#164d58',
  teal: '#24737e',
  tealMid: '#3b9198',
  tealLight: '#7ab8ba',
  tealPale: '#c9e0dc',
  coralDark: '#b23b32',
  coral: '#d94e43',
  coralSoft: '#e8766a',
  goldDark: '#bd8427',
  gold: '#dea53a',
  goldBright: '#f4cc67',
  goldPale: '#fae7ad',
  sageDark: '#446b53',
  sage: '#5f8e6d',
  sageLight: '#8db594',
  sagePale: '#c6dac4',
  woodDark: '#6b4d38',
  wood: '#8e6749',
  woodLight: '#b99068',
  nightDeep: '#162b3c',
  nightMid: '#214054',
  nightSoft: '#2e586c',
};

const P = PALETTE;

export function createSeededRng(seed = 7) {
  let a = (seed >>> 0) || 1;
  return function nextRandom() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function setInk(ctx, width = 2.2, color = P.ink) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

function fillStroke(ctx, fill, lw = 2.2) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (lw > 0) {
    setInk(ctx, lw);
    ctx.stroke();
  }
}

function drawPoly(ctx, pts, fill, lw = 2.2) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  fillStroke(ctx, fill, lw);
}

function drawLines(ctx, segs, lw = 1.8, color = P.ink) {
  setInk(ctx, lw, color);
  ctx.beginPath();
  for (const [x1, y1, x2, y2] of segs) {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.stroke();
}

function drawRoundedRect(ctx, x, y, w, h, r, fill, lw = 2.2) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
  fillStroke(ctx, fill, lw);
}

function drawCircle(ctx, x, y, r, fill, lw = 2.2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  fillStroke(ctx, fill, lw);
}

function drawEllipse(ctx, x, y, rx, ry, fill, lw = 2.2, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  fillStroke(ctx, fill, lw);
}

function drawStar(ctx, x, y, r, points, innerRatio, fill, lw = 1.6) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * innerRatio;
    const ang = (Math.PI * i) / points - Math.PI / 2;
    const px = x + Math.cos(ang) * rad;
    const py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  fillStroke(ctx, fill, lw);
}

function drawGlow(ctx, x, y, r, rgba0) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, rgba0);
  g.addColorStop(1, 'rgba(244,204,103,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, scale, fill = P.creamBright) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(-36, 10);
  ctx.arc(-22, 2, 16, Math.PI * 0.65, Math.PI * 1.85);
  ctx.arc(0, -6, 20, Math.PI * 1.05, Math.PI * 1.95);
  ctx.arc(24, 2, 14, Math.PI * 1.2, Math.PI * 0.45);
  ctx.closePath();
  fillStroke(ctx, fill, 2);
  ctx.restore();
}

function drawGull(ctx, x, y, scale = 1, wingFill = P.creamBright) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(-22, 4);
  ctx.quadraticCurveTo(-11, -12, 0, -2);
  ctx.quadraticCurveTo(11, -12, 22, 4);
  ctx.quadraticCurveTo(10, -4, 0, 4);
  ctx.quadraticCurveTo(-10, -4, -22, 4);
  ctx.closePath();
  fillStroke(ctx, wingFill, 2);
  ctx.restore();
}

function drawPineTree(ctx, x, y, w, h, fill, snow = false) {
  drawRoundedRect(ctx, x - w * 0.1, y - h * 0.2, w * 0.2, h * 0.22, 2, P.woodDark, 1.8);
  for (let tier = 0; tier < 3; tier++) {
    const ty = y - h * (0.24 + tier * 0.24);
    const tw = w * (1 - tier * 0.22);
    const th = h * 0.42;
    drawPoly(ctx, [[x, ty - th], [x + tw * 0.52, ty], [x - tw * 0.52, ty]], fill, 2);
    if (snow) {
      ctx.beginPath();
      ctx.moveTo(x, ty - th);
      ctx.lineTo(x + tw * 0.22, ty - th * 0.52);
      ctx.quadraticCurveTo(x, ty - th * 0.42, x - tw * 0.22, ty - th * 0.52);
      ctx.closePath();
      fillStroke(ctx, P.creamBright, 1.5);
    }
  }
}

function drawStripedAwning(ctx, x, y, w, h, stripes, colorA, colorB) {
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    const sx = x + i * sw;
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.lineTo(sx + sw, y);
    ctx.lineTo(sx + sw, y + h - 8);
    ctx.arc(sx + sw / 2, y + h - 8, sw / 2, 0, Math.PI);
    ctx.closePath();
    fillStroke(ctx, i % 2 === 0 ? colorA : colorB, 2);
  }
  drawLines(ctx, [[x - 4, y, x + w + 4, y]], 2.6);
}

function drawPaperOverlay(ctx, rng) {
  ctx.save();
  for (let i = 0; i < 150; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(28,44,59,0.035)' : 'rgba(255,250,240,0.05)';
    ctx.fillRect(rng() * SCENE_SIZE, rng() * SCENE_SIZE, 2, 2);
  }
  ctx.strokeStyle = 'rgba(28,44,59,0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, SCENE_SIZE - 16, SCENE_SIZE - 16);
  ctx.restore();
}

function drawSmokePuffs(ctx, x, y, puffs = 3) {
  for (let i = 0; i < puffs; i++) {
    drawCircle(ctx, x + i * 10 + (i % 2) * 3, y - i * 14, 8 + i * 3.5, 'rgba(253,249,240,0.9)', 1.8);
  }
}

function drawPaperLantern(ctx, x, y, rx, ry, fill, ribColor = P.goldBright) {
  ctx.save();
  drawGlow(ctx, x, y, rx * 2.4, 'rgba(244,204,103,0.42)');
  drawEllipse(ctx, x, y, rx, ry, fill, 2.1);
  ctx.strokeStyle = ribColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x, y, rx * 0.48, ry - 2, 0, 0, Math.PI * 2);
  ctx.stroke();
  drawLines(ctx, [[x, y - ry + 2, x, y + ry - 2]], 1.5, ribColor);
  drawRoundedRect(ctx, x - rx * 0.42, y - ry - 4, rx * 0.84, 6, 2, P.ink, 1.6);
  drawRoundedRect(ctx, x - rx * 0.36, y + ry - 2, rx * 0.72, 5, 2, P.ink, 1.6);
  drawLines(ctx, [[x, y + ry + 3, x, y + ry + 15]], 2.4, P.gold);
  drawCircle(ctx, x, y + ry + 7, 2.5, P.goldBright, 1.2);
  ctx.restore();
}

// ============================================================================
// LEVEL 1: HARBOR AT DAWN
// ============================================================================

export function paintHarborScene(ctx, activeDiffs, seed = 7) {
  const rng = createSeededRng(seed + 101);
  const diff = (id) => activeDiffs.has(id);

  // Dawn Sky
  const sky = ctx.createLinearGradient(0, 0, 0, 290);
  sky.addColorStop(0, '#7eb4b6');
  sky.addColorStop(0.55, '#dce6d8');
  sky.addColorStop(1, '#f8e3bc');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_SIZE, 300);

  // Rising Sun (Diff: harbor-sun-color at 318, 118)
  const sunX = 318;
  const sunY = 118;
  const sunOuter = diff('harbor-sun-color') ? '#eb857a' : '#f8da85';
  const sunInner = diff('harbor-sun-color') ? P.coral : P.goldBright;
  const rays = [];
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12;
    rays.push([sunX + Math.cos(a) * 40, sunY + Math.sin(a) * 40, sunX + Math.cos(a) * 54, sunY + Math.sin(a) * 54]);
  }
  drawLines(ctx, rays, 3, sunOuter);
  drawCircle(ctx, sunX, sunY, 34, sunInner, 2.3);
  drawCircle(ctx, sunX - 8, sunY - 8, 9, 'rgba(255,253,245,0.45)', 0);

  // Clouds & Gulls
  drawCloud(ctx, 84 + (rng() - 0.5) * 10, 66, 0.85, P.creamBright);
  drawCloud(ctx, 442 + (rng() - 0.5) * 10, 74, 1.0, P.creamBright);
  drawCloud(ctx, 540, 128, 0.72, '#f5e7cf');
  drawGull(ctx, 164, 126, 0.65);
  drawGull(ctx, 412, 134, 0.6);
  drawGull(ctx, 514, 96, 0.55);
  // Diff: harbor-gull-high at (215, 84)
  if (!diff('harbor-gull-high')) drawGull(ctx, 215, 84, 1.05, P.creamBright);

  // Far Coastal Hills
  ctx.beginPath();
  ctx.moveTo(0, 275);
  ctx.quadraticCurveTo(145, 200, 295, 265);
  ctx.quadraticCurveTo(440, 195, 600, 240);
  ctx.lineTo(600, 300);
  ctx.lineTo(0, 300);
  ctx.closePath();
  fillStroke(ctx, P.sageLight, 2);

  // Bay Water + Reflections
  const sea = ctx.createLinearGradient(0, 272, 0, 520);
  sea.addColorStop(0, '#3e9299');
  sea.addColorStop(0.55, '#256e78');
  sea.addColorStop(1, '#184f59');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 272, SCENE_SIZE, 250);
  drawLines(ctx, [[0, 272, 600, 272]], 2.2);

  for (let i = 0; i < 8; i++) {
    const rw = 68 - i * 5;
    drawRoundedRect(ctx, sunX - rw / 2 + Math.sin(i * 1.4) * 8, 285 + i * 20, rw, 5, 3, 'rgba(244,204,103,0.45)', 0);
  }
  const ripples = [];
  for (let i = 0; i < 16; i++) {
    const rx = 26 + rng() * 540;
    const ry = 290 + rng() * 175;
    ripples.push([rx, ry, rx + 18 + rng() * 16, ry]);
  }
  drawLines(ctx, ripples, 2, 'rgba(201,224,220,0.45)');

  // Right Hillside & Harbor Cottages
  ctx.beginPath();
  ctx.moveTo(390, 276);
  ctx.quadraticCurveTo(478, 224, 600, 246);
  ctx.lineTo(600, 310);
  ctx.lineTo(410, 305);
  ctx.closePath();
  fillStroke(ctx, P.sage, 2.2);

  // Cottage 1
  drawRoundedRect(ctx, 434, 232, 46, 38, 3, P.cream, 2);
  drawPoly(ctx, [[428, 234], [457, 208], [486, 234]], P.coral, 2);
  drawRoundedRect(ctx, 444, 244, 11, 13, 2, P.goldBright, 1.6);
  drawRoundedRect(ctx, 462, 248, 11, 22, 2, P.tealDeep, 1.6);

  // Cottage 2 (Diff: harbor-cottage-smoke at 492, 202)
  if (diff('harbor-cottage-smoke')) drawSmokePuffs(ctx, 494, 206, 3);
  drawRoundedRect(ctx, 488, 206, 12, 26, 2, P.wood, 2);
  drawRoundedRect(ctx, 488, 228, 66, 48, 3, P.creamWarm, 2.2);
  drawPoly(ctx, [[480, 230], [521, 198], [562, 230]], P.teal, 2.2);
  drawRoundedRect(ctx, 498, 240, 14, 15, 2, P.goldBright, 1.6);
  drawRoundedRect(ctx, 520, 240, 14, 15, 2, P.goldBright, 1.6);
  drawRoundedRect(ctx, 538, 252, 11, 24, 2, P.coralDark, 1.6);
  drawPineTree(ctx, 574, 278, 36, 62, P.sageDark);
  drawPineTree(ctx, 418, 286, 26, 46, P.sageDark);

  // Left Rocky Headland & Lighthouse (Diff: harbor-lighthouse-stripe at 110, 210)
  ctx.beginPath();
  ctx.moveTo(0, 278);
  ctx.quadraticCurveTo(85, 268, 168, 314);
  ctx.lineTo(192, 336);
  ctx.lineTo(0, 344);
  ctx.closePath();
  fillStroke(ctx, '#6c7c7b', 2.2);
  ctx.beginPath();
  ctx.moveTo(0, 278);
  ctx.quadraticCurveTo(82, 266, 154, 302);
  ctx.quadraticCurveTo(90, 308, 0, 304);
  ctx.closePath();
  fillStroke(ctx, P.sage, 2);

  // Keeper's cottage
  drawRoundedRect(ctx, 34, 246, 54, 42, 3, P.cream, 2.1);
  drawPoly(ctx, [[28, 248], [61, 224], [94, 248]], P.tealDeep, 2.1);
  drawRoundedRect(ctx, 45, 258, 12, 12, 2, P.goldBright, 1.6);
  drawRoundedRect(ctx, 64, 262, 13, 26, 2, P.coral, 1.6);

  // Lighthouse Tower & Stripes
  drawPoly(ctx, [[92, 294], [99, 146], [121, 146], [128, 294]], P.creamBright, 2.3);
  drawPoly(ctx, [[97.5, 166], [122.5, 166], [124, 188], [96, 188]], P.coral, 2);
  const midStripeFill = diff('harbor-lighthouse-stripe') ? P.teal : P.coral;
  drawPoly(ctx, [[95.5, 204], [124.5, 204], [126, 232], [94, 232]], midStripeFill, 2.1);
  drawPoly(ctx, [[93.5, 252], [126.5, 252], [127.8, 276], [92.2, 276]], P.coral, 2);

  // Lantern room & cupola
  drawRoundedRect(ctx, 92, 140, 36, 8, 3, P.ink, 1.8);
  drawRoundedRect(ctx, 97, 118, 26, 22, 2, P.goldBright, 2);
  drawLines(ctx, [[106, 118, 106, 140], [114, 118, 114, 140]], 1.6);
  ctx.beginPath();
  ctx.arc(110, 118, 14, Math.PI, 0);
  ctx.closePath();
  fillStroke(ctx, P.coral, 2);
  drawCircle(ctx, 110, 102, 3.5, P.gold, 1.6);

  // Distant Sailboat
  drawPoly(ctx, [[234, 316], [278, 316], [270, 328], [240, 328]], P.wood, 2);
  drawPoly(ctx, [[256, 316], [256, 268], [276, 312]], P.creamBright, 1.9);

  // Main Hero Sailboat (Diff: harbor-sail-color at 366, 318)
  drawEllipse(ctx, 366, 384, 54, 7, 'rgba(22,43,60,0.28)', 0);
  drawLines(ctx, [[356, 360, 356, 258]], 2.8);
  drawPoly(ctx, [[353, 266], [318, 352], [353, 352]], P.creamWarm, 2);
  const sailColor = diff('harbor-sail-color') ? P.coral : P.creamBright;
  const bandColor = diff('harbor-sail-color') ? P.goldBright : P.teal;
  ctx.beginPath();
  ctx.moveTo(358, 262);
  ctx.quadraticCurveTo(408, 306, 412, 354);
  ctx.lineTo(358, 354);
  ctx.closePath();
  fillStroke(ctx, sailColor, 2.2);
  drawPoly(ctx, [[359, 312], [398, 312], [404, 326], [359, 326]], bandColor, 1.6);
  drawPoly(ctx, [[306, 358], [426, 358], [410, 380], [322, 380]], P.tealDeep, 2.3);
  drawLines(ctx, [[311, 367, 421, 367]], 3, P.goldBright);

  // Fishing Trawler
  drawPoly(ctx, [[476, 396], [568, 396], [558, 418], [486, 418]], P.coralDark, 2.1);
  drawRoundedRect(ctx, 504, 370, 32, 26, 3, P.cream, 2);
  drawRoundedRect(ctx, 510, 376, 18, 10, 2, P.tealLight, 1.5);
  drawRoundedRect(ctx, 524, 355, 8, 16, 2, P.gold, 1.8);

  // Bell Buoy (Diff: harbor-bell-buoy at 172, 406)
  if (!diff('harbor-bell-buoy')) {
    drawEllipse(ctx, 172, 424, 24, 6, 'rgba(201,224,220,0.55)', 1.5);
    ctx.beginPath();
    ctx.arc(172, 420, 17, Math.PI, 0);
    ctx.closePath();
    fillStroke(ctx, P.coral, 2.1);
    drawRoundedRect(ctx, 165, 392, 14, 15, 2, P.creamBright, 2);
    drawLines(ctx, [[162, 408, 172, 382], [172, 382, 182, 408]], 2);
    drawCircle(ctx, 172, 382, 5, P.goldBright, 1.8);
  } else {
    drawLines(ctx, [[154, 410, 190, 410], [162, 420, 184, 420]], 2, 'rgba(201,224,220,0.6)');
  }

  // Foreground Stone Quay
  drawPoly(ctx, [[0, 456], [245, 456], [310, 486], [600, 464], [600, 600], [0, 600]], P.sand, 2.5);
  const quayLines = [[0, 524, 600, 524], [0, 566, 600, 566]];
  for (let x = 20; x < 590; x += 48) quayLines.push([x, 470, x - 16, 600]);
  drawLines(ctx, quayLines, 1.8, 'rgba(28,44,59,0.28)');

  // Bollards, Rope, & Bunting
  [48, 128, 212].forEach((px) => {
    drawRoundedRect(ctx, px - 8, 434, 16, 42, 4, P.woodDark, 2.1);
    drawRoundedRect(ctx, px - 11, 432, 22, 8, 3, P.woodLight, 2);
  });
  ctx.strokeStyle = P.goldDark;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(48, 452);
  ctx.quadraticCurveTo(88, 476, 128, 452);
  ctx.quadraticCurveTo(170, 476, 212, 452);
  ctx.stroke();

  const buntCols = [P.coral, P.goldBright, P.teal, P.creamBright];
  for (let i = 0; i < 6; i++) {
    const bx = 56 + i * 26;
    const by = 456 + Math.sin((i / 5) * Math.PI) * 14;
    drawPoly(ctx, [[bx, by], [bx + 18, by], [bx + 9, by + 16]], buntCols[i % 4], 1.6);
  }

  // Left Dock Crates & Basket
  drawRoundedRect(ctx, 26, 514, 72, 56, 5, P.wood, 2.2);
  drawRoundedRect(ctx, 34, 522, 56, 14, 2, P.woodLight, 1.5);
  drawRoundedRect(ctx, 34, 542, 56, 18, 2, P.woodLight, 1.5);
  drawEllipse(ctx, 134, 558, 30, 16, P.gold, 2);
  drawEllipse(ctx, 134, 554, 22, 9, P.woodDark, 1.6);

  // Right Cargo Stack (Diff: harbor-dock-crate at 472, 506)
  drawRoundedRect(ctx, 436, 480, 74, 62, 5, P.wood, 2.3);
  drawRoundedRect(ctx, 444, 488, 58, 46, 3, P.creamWarm, 1.8);
  if (!diff('harbor-dock-crate')) {
    drawLines(ctx, [[473, 496, 473, 526], [463, 505, 483, 505]], 2.4, P.tealDeep);
    ctx.beginPath();
    ctx.arc(473, 516, 11, 0.15 * Math.PI, 0.85 * Math.PI);
    setInk(ctx, 2.4, P.tealDeep);
    ctx.stroke();
    drawCircle(ctx, 473, 495, 3.5, P.teal, 1.6);
    drawRoundedRect(ctx, 518, 486, 40, 56, 10, P.woodDark, 2.2);
    drawLines(ctx, [[518, 502, 558, 502], [518, 526, 558, 526]], 3, P.gold);
  } else {
    ctx.fillStyle = P.coral;
    ctx.fillRect(446, 496, 54, 10);
    ctx.fillStyle = P.gold;
    ctx.fillRect(446, 514, 54, 10);
    setInk(ctx, 1.8);
    ctx.strokeRect(444, 488, 58, 46);
    drawEllipse(ctx, 538, 532, 22, 11, P.gold, 2);
    drawEllipse(ctx, 538, 524, 18, 9, P.goldBright, 2);
    drawEllipse(ctx, 538, 518, 12, 6, P.gold, 1.8);
  }

  // Pier Lantern
  drawRoundedRect(ctx, 320, 526, 22, 34, 4, P.tealDeep, 2);
  drawRoundedRect(ctx, 325, 532, 12, 18, 2, P.goldBright, 1.5);
  drawPaperOverlay(ctx, rng);
}

// ============================================================================
// LEVEL 2: NIGHT MARKET (COVER SHOT)
// ============================================================================

export function paintNightMarketScene(ctx, activeDiffs, seed = 7) {
  const rng = createSeededRng(seed + 202);
  const diff = (id) => activeDiffs.has(id);

  // Twilight Sky
  const sky = ctx.createLinearGradient(0, 0, 0, 290);
  sky.addColorStop(0, '#132736');
  sky.addColorStop(0.6, '#1f4455');
  sky.addColorStop(1, '#2f6572');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_SIZE, 300);

  for (let i = 0; i < 26; i++) {
    drawCircle(ctx, 24 + rng() * 552, 18 + rng() * 130, 1.4 + rng() * 2, i % 3 === 0 ? P.goldBright : P.cream, 0);
  }
  drawStar(ctx, 128, 54, 7, 4, 0.32, P.goldBright, 1);
  drawStar(ctx, 366, 44, 6, 4, 0.32, P.goldPale, 1);

  // Moon (Diff: market-moon-phase at 488, 78)
  drawGlow(ctx, 488, 78, 56, 'rgba(244,204,103,0.34)');
  if (!diff('market-moon-phase')) {
    ctx.beginPath();
    ctx.arc(488, 78, 25, 0.35 * Math.PI, 1.75 * Math.PI);
    ctx.arc(499, 72, 20, 1.55 * Math.PI, 0.52 * Math.PI, true);
    ctx.closePath();
    fillStroke(ctx, P.goldBright, 2.1);
  } else {
    drawCircle(ctx, 488, 78, 25, P.goldBright, 2.1);
    drawCircle(ctx, 480, 72, 5, 'rgba(189,132,39,0.38)', 0);
    drawCircle(ctx, 496, 86, 6.5, 'rgba(189,132,39,0.32)', 0);
    drawCircle(ctx, 495, 68, 3.2, 'rgba(189,132,39,0.35)', 0);
  }

  // Distant Pagoda & Shophouse Rooflines
  drawPoly(ctx, [
    [0, 260], [0, 178], [68, 162], [132, 184], [192, 170], [246, 146],
    [300, 120], [354, 146], [412, 172], [476, 158], [548, 178], [600, 166], [600, 260],
  ], '#1b3a4b', 2);

  [[34, 198], [56, 198], [148, 202], [170, 202], [276, 162], [300, 162], [324, 162], [430, 194], [452, 194], [520, 198]]
    .forEach(([wx, wy], i) => drawRoundedRect(ctx, wx, wy, 12, 16, 2, i % 3 === 0 ? P.gold : P.goldBright, 1.3));

  // Cobblestone Lane
  const lane = ctx.createLinearGradient(0, 260, 0, 600);
  lane.addColorStop(0, '#304959');
  lane.addColorStop(0.45, '#465e6b');
  lane.addColorStop(1, '#2b3d4a');
  ctx.fillStyle = lane;
  ctx.fillRect(0, 260, SCENE_SIZE, 340);
  drawPoly(ctx, [[240, 280], [360, 280], [470, 600], [130, 600]], 'rgba(244,204,103,0.12)', 0);

  for (let row = 0; row < 9; row++) {
    const cy = 340 + row * 28;
    drawLines(ctx, [[80, cy, 520, cy]], 1.6, 'rgba(28,44,59,0.34)');
    for (let col = 0; col < 10; col++) {
      drawRoundedRect(ctx, 100 + col * 42 + (row % 2) * 20, cy + 4, 28, 16, 5, 'rgba(247,238,221,0.06)', 1.1);
    }
  }

  // Midground Festival Arch & Crowd
  drawRoundedRect(ctx, 212, 232, 12, 128, 3, P.coralDark, 2);
  drawRoundedRect(ctx, 376, 232, 12, 128, 3, P.coralDark, 2);
  drawRoundedRect(ctx, 198, 224, 204, 18, 4, P.coral, 2.2);
  drawRoundedRect(ctx, 266, 218, 68, 26, 4, P.cream, 2);
  drawCircle(ctx, 300, 231, 8, P.gold, 1.6);

  [[258, 326, 0.9], [282, 334, 0.85], [326, 330, 0.92], [350, 342, 0.88]].forEach(([px, py, sc]) => {
    drawCircle(ctx, px, py - 24 * sc, 7 * sc, P.ink, 0);
    ctx.beginPath();
    ctx.moveTo(px - 10 * sc, py + 12 * sc);
    ctx.quadraticCurveTo(px, py - 22 * sc, px + 10 * sc, py + 12 * sc);
    ctx.closePath();
    fillStroke(ctx, P.inkSoft, 1.6);
  });

  // LEFT NOODLE & TEAHOUSE STALL
  drawRoundedRect(ctx, 18, 240, 224, 216, 6, P.creamWarm, 2.4);
  drawRoundedRect(ctx, 28, 288, 204, 108, 4, '#2f2822', 2);
  const stallGlow = ctx.createRadialGradient(130, 340, 12, 130, 340, 110);
  stallGlow.addColorStop(0, 'rgba(244,204,103,0.75)');
  stallGlow.addColorStop(1, 'rgba(217,78,67,0.12)');
  ctx.fillStyle = stallGlow;
  ctx.fillRect(30, 290, 200, 104);

  drawRoundedRect(ctx, 40, 316, 176, 6, 2, P.woodDark, 1.5);
  for (let i = 0; i < 6; i++) {
    drawRoundedRect(ctx, 50 + i * 26, 298, 15, 18, 4, [P.teal, P.coral, P.gold][i % 3], 1.6);
  }
  drawRoundedRect(ctx, 14, 392, 232, 68, 5, P.wood, 2.3);
  drawRoundedRect(ctx, 24, 402, 212, 14, 3, P.woodLight, 1.6);
  for (let i = 0; i < 6; i++) drawRoundedRect(ctx, 28 + i * 34, 422, 26, 28, 3, P.woodDark, 1.5);

  // Brass Noodle Cauldron (Diff: market-noodle-steam at 222, 356)
  drawRoundedRect(ctx, 198, 376, 44, 24, 8, P.goldDark, 2);
  drawEllipse(ctx, 220, 376, 22, 6, P.goldBright, 1.8);
  if (!diff('market-noodle-steam')) drawSmokePuffs(ctx, 214, 366, 3);

  [76, 124, 166].forEach((bx, idx) => {
    ctx.beginPath();
    ctx.arc(bx, 392, 14, 0, Math.PI);
    ctx.closePath();
    fillStroke(ctx, idx === 1 ? P.teal : P.creamBright, 1.8);
    drawLines(ctx, [[bx - 12, 386, bx + 16, 378]], 1.5);
  });

  drawStripedAwning(ctx, 10, 236, 240, 56, 8, P.coral, P.creamBright);

  // Teahouse Signboard (Diff: market-sign-glyph at 92, 252)
  drawRoundedRect(ctx, 58, 224, 68, 56, 7, P.creamBright, 2.4);
  drawRoundedRect(ctx, 64, 230, 56, 44, 4, P.creamWarm, 1.4);
  if (!diff('market-sign-glyph')) {
    drawEllipse(ctx, 90, 252, 17, 10, P.coral, 2);
    drawPoly(ctx, [[106, 252], [116, 243], [116, 261]], P.coral, 1.8);
    drawCircle(ctx, 81, 250, 2.4, P.creamBright, 0);
  } else {
    ctx.beginPath();
    ctx.arc(90, 250, 13, 0, Math.PI);
    ctx.closePath();
    fillStroke(ctx, P.gold, 2);
    ctx.beginPath();
    ctx.arc(103, 254, 5, -Math.PI / 2, Math.PI / 2);
    setInk(ctx, 2);
    ctx.stroke();
    drawRoundedRect(ctx, 74, 263, 32, 4, 2, P.teal, 1.4);
    drawLines(ctx, [[86, 245, 87, 236], [94, 245, 95, 236]], 1.6);
  }

  [54, 154].forEach((sx) => {
    drawRoundedRect(ctx, sx, 464, 34, 10, 4, P.woodLight, 2);
    drawRoundedRect(ctx, sx + 5, 474, 7, 26, 2, P.woodDark, 1.8);
    drawRoundedRect(ctx, sx + 22, 474, 7, 26, 2, P.woodDark, 1.8);
  });

  // RIGHT SPICE STALL
  drawRoundedRect(ctx, 378, 242, 206, 206, 6, P.creamWarm, 2.4);
  drawRoundedRect(ctx, 388, 294, 186, 98, 4, '#22333e', 2);
  const rightGlow = ctx.createRadialGradient(480, 340, 12, 480, 340, 100);
  rightGlow.addColorStop(0, 'rgba(244,204,103,0.62)');
  rightGlow.addColorStop(1, 'rgba(36,115,126,0.12)');
  ctx.fillStyle = rightGlow;
  ctx.fillRect(390, 296, 182, 94);
  for (let i = 0; i < 5; i++) {
    const vx = 406 + i * 34;
    drawEllipse(ctx, vx, 368, 12, 16, i % 2 === 0 ? P.tealLight : P.gold, 1.8);
    drawRoundedRect(ctx, vx - 6, 348, 12, 7, 2, P.cream, 1.5);
  }
  drawRoundedRect(ctx, 374, 388, 214, 62, 5, P.wood, 2.3);

  // Right Spice Awning (Diff: market-right-awning at 482, 272)
  drawStripedAwning(ctx, 372, 244, 218, 56, 7, diff('market-right-awning') ? P.coral : P.teal, P.creamBright);

  // Overhead String Lights & Lanterns
  setInk(ctx, 2);
  ctx.beginPath();
  ctx.moveTo(0, 104);
  ctx.quadraticCurveTo(300, 166, 600, 108);
  ctx.moveTo(0, 174);
  ctx.quadraticCurveTo(300, 124, 600, 176);
  ctx.stroke();

  for (let i = 1; i <= 11; i++) {
    const t = i / 12;
    const bx = t * 600;
    const by = (1 - t) * (1 - t) * 104 + 2 * (1 - t) * t * 166 + t * t * 108;
    if (Math.abs(bx - 298) >= 28) {
      drawCircle(ctx, bx, by + 5, 5, i % 2 === 0 ? P.goldBright : P.creamBright, 1.4);
    }
  }

  drawPaperLantern(ctx, 106, 146, 19, 24, P.gold);
  drawPaperLantern(ctx, 202, 152, 16, 21, P.creamBright, P.coral);
  drawPaperLantern(ctx, 396, 152, 16, 21, P.gold);
  drawPaperLantern(ctx, 504, 148, 19, 24, P.coral);

  // Hero Center Lantern (Diff: market-center-lantern at 298, 132)
  drawPaperLantern(ctx, 298, 132, 25, 31, diff('market-center-lantern') ? P.tealMid : P.coral, P.goldBright);

  // Foreground Left Bamboo, Crate, & Lucky Cat (Diff: market-lucky-cat at 116, 504)
  drawRoundedRect(ctx, 22, 514, 52, 62, 6, P.tealDeep, 2.2);
  drawRoundedRect(ctx, 18, 508, 60, 12, 4, P.teal, 2);
  for (let i = 0; i < 3; i++) {
    const bx = 36 + i * 12;
    drawRoundedRect(ctx, bx, 444 + i * 6, 6, 66, 3, P.sage, 1.6);
    drawEllipse(ctx, bx - 8, 464 + i * 8, 11, 4, P.sageLight, 1.4, -0.4);
    drawEllipse(ctx, bx + 12, 476 + i * 6, 11, 4, P.sageLight, 1.4, 0.4);
  }
  drawRoundedRect(ctx, 84, 530, 68, 48, 4, P.wood, 2.2);
  drawRoundedRect(ctx, 92, 538, 52, 32, 3, P.woodLight, 1.6);

  if (!diff('market-lucky-cat')) {
    drawEllipse(ctx, 116, 516, 18, 19, P.creamBright, 2.1);
    drawCircle(ctx, 116, 495, 14, P.creamBright, 2.1);
    drawPoly(ctx, [[104, 488], [104, 475], [113, 483]], P.coral, 1.8);
    drawPoly(ctx, [[128, 488], [128, 475], [119, 483]], P.coral, 1.8);
    drawRoundedRect(ctx, 104, 504, 24, 5, 2, P.coral, 1.4);
    drawCircle(ctx, 116, 510, 4.2, P.goldBright, 1.4);
    drawEllipse(ctx, 130, 500, 5, 8, P.creamBright, 1.8, 0.25);
    drawCircle(ctx, 111, 494, 2, P.ink, 0);
    drawCircle(ctx, 121, 494, 2, P.ink, 0);
  }

  // Foreground Right Pastry Cart (Diff: market-cart-pennant at 446, 458)
  drawRoundedRect(ctx, 396, 472, 168, 72, 6, P.wood, 2.4);
  drawRoundedRect(ctx, 406, 484, 148, 48, 4, P.creamWarm, 1.8);
  for (let i = 0; i < 4; i++) drawRoundedRect(ctx, 414 + i * 34, 492, 26, 32, 3, P.teal, 1.5);
  [430, 530].forEach((wx) => {
    drawCircle(ctx, wx, 556, 26, P.woodDark, 2.4);
    drawCircle(ctx, wx, 556, 17, P.creamWarm, 1.8);
    drawCircle(ctx, wx, 556, 6, P.gold, 1.6);
  });
  drawRoundedRect(ctx, 482, 456, 64, 16, 4, P.creamBright, 2);
  drawCircle(ctx, 498, 454, 8, P.gold, 1.6);
  drawCircle(ctx, 514, 452, 8, P.goldBright, 1.6);
  drawCircle(ctx, 530, 454, 8, P.gold, 1.6);

  if (!diff('market-cart-pennant')) {
    drawLines(ctx, [[426, 472, 426, 428]], 2.4);
    drawPoly(ctx, [[426, 430], [466, 442], [426, 454]], P.coral, 2);
    drawRoundedRect(ctx, 432, 458, 36, 14, 5, P.goldBright, 2);
  } else {
    drawRoundedRect(ctx, 432, 458, 36, 14, 5, P.teal, 2);
  }

  // Cobble Path Floor Lantern (Diff: market-floor-lantern at 306, 536)
  if (!diff('market-floor-lantern')) {
    drawGlow(ctx, 306, 536, 44, 'rgba(244,204,103,0.48)');
    drawRoundedRect(ctx, 290, 514, 32, 44, 4, P.woodDark, 2.2);
    drawRoundedRect(ctx, 296, 520, 20, 30, 2, P.goldBright, 1.6);
    drawRoundedRect(ctx, 284, 508, 44, 8, 3, P.ink, 1.8);
    drawRoundedRect(ctx, 286, 556, 40, 8, 3, P.ink, 1.8);
  }

  drawPaperOverlay(ctx, rng);
}

// ============================================================================
// LEVEL 3: ALPINE CABIN
// ============================================================================

export function paintAlpineCabinScene(ctx, activeDiffs, seed = 7) {
  const rng = createSeededRng(seed + 303);
  const diff = (id) => activeDiffs.has(id);

  // Night Sky
  const sky = ctx.createLinearGradient(0, 0, 0, 310);
  sky.addColorStop(0, '#122938');
  sky.addColorStop(0.6, '#1c4654');
  sky.addColorStop(1, '#316a73');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_SIZE, 310);

  // Teal/Sage Aurora Ribbons
  ctx.beginPath();
  ctx.moveTo(0, 144);
  ctx.bezierCurveTo(140, 82, 260, 178, 410, 102);
  ctx.bezierCurveTo(490, 62, 555, 114, 600, 90);
  ctx.lineTo(600, 136);
  ctx.bezierCurveTo(535, 152, 470, 114, 390, 154);
  ctx.bezierCurveTo(250, 220, 130, 128, 0, 186);
  ctx.closePath();
  ctx.fillStyle = 'rgba(122,196,170,0.34)';
  ctx.fill();

  // Upper Aurora Ribbon (Diff: alpine-aurora-arc at 162, 86)
  if (!diff('alpine-aurora-arc')) {
    ctx.beginPath();
    ctx.moveTo(64, 102);
    ctx.bezierCurveTo(122, 42, 210, 62, 264, 96);
    ctx.bezierCurveTo(212, 92, 132, 76, 74, 122);
    ctx.closePath();
    ctx.fillStyle = 'rgba(244,204,103,0.48)';
    ctx.fill();
    setInk(ctx, 2, 'rgba(244,204,103,0.75)');
    ctx.stroke();
  }

  for (let i = 0; i < 32; i++) {
    drawCircle(ctx, 16 + rng() * 568, 14 + rng() * 145, 1.3 + rng() * 1.8, P.creamBright, 0);
  }
  // North Peak Star (Diff: alpine-peak-star at 452, 122)
  if (!diff('alpine-peak-star')) {
    drawCircle(ctx, 452, 122, 18, 'rgba(244,204,103,0.28)', 0);
    drawStar(ctx, 452, 122, 14, 4, 0.32, P.goldBright, 1.8);
  }

  // Snowy Peaks
  const drawPeak = (x1, y1, xp, yp, x2, y2, bodyFill) => {
    drawPoly(ctx, [[x1, y1], [xp, yp], [x2, y2]], bodyFill, 2.2);
    drawPoly(ctx, [
      [xp, yp],
      [xp + (x2 - xp) * 0.36, yp + (y2 - yp) * 0.36],
      [xp + 8, yp + (y2 - yp) * 0.28],
      [xp - 10, yp + (y2 - yp) * 0.38],
      [xp + (x1 - xp) * 0.36, yp + (y1 - yp) * 0.36],
    ], P.creamBright, 1.8);
  };
  drawPeak(-20, 310, 124, 152, 286, 310, '#2a5865');
  drawPeak(210, 310, 344, 168, 480, 310, '#214957');
  drawPeak(330, 310, 466, 150, 620, 310, '#2a5865');

  // Snowy Hills & Pine Forest
  ctx.beginPath();
  ctx.moveTo(0, 294);
  ctx.quadraticCurveTo(180, 260, 360, 292);
  ctx.quadraticCurveTo(495, 268, 600, 290);
  ctx.lineTo(600, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  fillStroke(ctx, P.cream, 2.2);

  [[34, 310, 48, 92], [86, 304, 42, 84], [146, 314, 46, 90], [202, 308, 38, 76],
    [418, 312, 42, 86], [472, 308, 48, 96], [534, 312, 46, 90], [576, 318, 40, 82]]
    .forEach(([px, py, pw, ph], i) => drawPineTree(ctx, px, py, pw, ph, i % 2 === 0 ? P.sageDark : P.tealDeep, true));

  // Frozen Lake
  ctx.beginPath();
  ctx.moveTo(0, 424);
  ctx.bezierCurveTo(180, 396, 390, 412, 600, 444);
  ctx.lineTo(600, 540);
  ctx.bezierCurveTo(380, 560, 200, 520, 0, 544);
  ctx.closePath();
  fillStroke(ctx, P.tealLight, 2.2);
  drawLines(ctx, [[90, 456, 230, 456], [260, 486, 410, 486], [180, 510, 310, 510]], 2.2, 'rgba(253,249,240,0.7)');

  // Timber Cabin + Chimney Smoke (Diff: alpine-chimney-smoke at 368, 212)
  if (!diff('alpine-chimney-smoke')) drawSmokePuffs(ctx, 356, 222, 3);
  drawRoundedRect(ctx, 342, 234, 24, 58, 3, '#728082', 2.2);
  drawRoundedRect(ctx, 338, 230, 32, 8, 2, P.creamBright, 1.8);
  drawEllipse(ctx, 296, 404, 108, 12, 'rgba(28,44,59,0.16)', 0);

  drawRoundedRect(ctx, 212, 310, 168, 92, 4, P.wood, 2.4);
  const logs = [];
  for (let ly = 326; ly < 400; ly += 14) logs.push([214, ly, 378, ly]);
  drawLines(ctx, logs, 1.6, 'rgba(28,44,59,0.3)');

  drawPoly(ctx, [[190, 322], [296, 236], [402, 322], [384, 326], [296, 256], [208, 326]], P.coralDark, 2.4);
  ctx.beginPath();
  ctx.moveTo(186, 320);
  ctx.lineTo(296, 230);
  ctx.lineTo(406, 320);
  ctx.quadraticCurveTo(380, 306, 354, 300);
  ctx.lineTo(296, 250);
  ctx.lineTo(238, 300);
  ctx.quadraticCurveTo(212, 306, 186, 320);
  ctx.closePath();
  fillStroke(ctx, P.creamBright, 2);
  drawPoly(ctx, [[218, 314], [296, 254], [374, 314]], P.woodLight, 2);

  // Door, Porch Lamp, Lower Window
  drawRoundedRect(ctx, 234, 344, 36, 58, 4, P.tealDeep, 2.1);
  drawCircle(ctx, 262, 374, 3, P.goldBright, 1.2);
  drawCircle(ctx, 218, 352, 16, 'rgba(244,204,103,0.34)', 0);
  drawRoundedRect(ctx, 212, 346, 12, 16, 3, P.goldBright, 1.8);
  drawRoundedRect(ctx, 312, 342, 46, 38, 4, P.goldBright, 2.1);
  drawLines(ctx, [[335, 342, 335, 380], [312, 361, 358, 361]], 1.8);

  // Upper Loft Window (Diff: alpine-loft-window at 284, 318)
  drawCircle(ctx, 284, 318, 16, diff('alpine-loft-window') ? P.nightMid : P.goldBright, 2.2);
  drawLines(ctx, [[284, 302, 284, 334], [268, 318, 300, 318]], 1.8);

  // Woodpile & Chopping Stump Hatchet (Diff: alpine-stump-axe at 476, 364)
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4 - row; col++) {
      const lx = 398 + col * 14 + row * 7;
      const ly = 394 - row * 11;
      drawCircle(ctx, lx, ly, 6.5, P.woodLight, 1.8);
      drawCircle(ctx, lx, ly, 2.5, P.woodDark, 0);
    }
  }
  drawRoundedRect(ctx, 456, 376, 30, 26, 4, P.woodDark, 2.1);
  drawEllipse(ctx, 471, 376, 15, 5, P.creamWarm, 1.8);
  if (!diff('alpine-stump-axe')) {
    drawPoly(ctx, [[466, 375], [476, 375], [482, 360], [466, 362]], '#b9c7ca', 1.9);
    drawLines(ctx, [[476, 362, 494, 344]], 5, P.coral);
    drawLines(ctx, [[476, 362, 494, 344]], 1.5);
  }

  // Trail Signpost (Diff: alpine-trail-sign at 96, 360)
  drawRoundedRect(ctx, 91, 336, 10, 68, 2, P.woodDark, 2);
  if (!diff('alpine-trail-sign')) {
    drawPoly(ctx, [[68, 346], [118, 346], [130, 358], [118, 370], [68, 370]], P.coral, 2.1);
  } else {
    drawPoly(ctx, [[126, 346], [76, 346], [64, 358], [76, 370], [126, 370]], P.sage, 2.1);
  }
  drawEllipse(ctx, 96, 336, 9, 4, P.creamBright, 1.5);

  // Foreground Snowdrifts
  ctx.beginPath();
  ctx.moveTo(0, 504);
  ctx.quadraticCurveTo(160, 476, 290, 536);
  ctx.quadraticCurveTo(440, 508, 600, 492);
  ctx.lineTo(600, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  fillStroke(ctx, P.creamBright, 2.3);

  // Wooden Sled (Diff: alpine-sled-color at 178, 516)
  const sledAccent = diff('alpine-sled-color') ? P.teal : P.coral;
  ctx.beginPath();
  ctx.moveTo(122, 536);
  ctx.lineTo(222, 536);
  ctx.quadraticCurveTo(238, 534, 232, 516);
  setInk(ctx, 4.2, sledAccent);
  ctx.stroke();
  setInk(ctx, 1.6);
  ctx.stroke();
  drawRoundedRect(ctx, 128, 518, 92, 10, 4, P.woodLight, 2);
  drawRoundedRect(ctx, 146, 528, 6, 8, 1, P.woodDark, 1.5);
  drawRoundedRect(ctx, 198, 528, 6, 8, 1, P.woodDark, 1.5);
  drawRoundedRect(ctx, 142, 500, 58, 18, 6, sledAccent, 2.1);
  drawRoundedRect(ctx, 146, 506, 50, 5, 2, P.goldBright, 1.2);

  // Standing Lakeside Stag (Diff: alpine-deer-antlers at 492, 468)
  drawLines(ctx, [[482, 526, 480, 560], [494, 526, 496, 558], [526, 526, 524, 560], [536, 526, 540, 558]], 3.2, P.woodDark);
  drawEllipse(ctx, 510, 520, 32, 15, P.wood, 2.1);
  drawRoundedRect(ctx, 476, 488, 14, 34, 6, P.wood, 2.1);
  drawEllipse(ctx, 484, 486, 13, 9, P.woodLight, 2);
  drawCircle(ctx, 478, 485, 2, P.ink, 0);
  drawCircle(ctx, 540, 514, 5, P.creamBright, 1.6);
  if (!diff('alpine-deer-antlers')) {
    const antlers = [[488, 478, 500, 456], [500, 456, 514, 450], [498, 464, 516, 464], [484, 478, 484, 452], [484, 452, 474, 444]];
    drawLines(ctx, antlers, 3.2, P.creamWarm);
    drawLines(ctx, antlers, 1.3);
  }

  drawPineTree(ctx, 36, 546, 62, 118, P.sageDark, true);
  drawPaperOverlay(ctx, rng);
}

// ============================================================================
// LEVEL 4: BOTANICAL GLASSHOUSE (HINT + MAGNIFIER SHOT)
// ============================================================================

export function paintGlasshouseScene(ctx, activeDiffs, seed = 7) {
  const rng = createSeededRng(seed + 404);
  const diff = (id) => activeDiffs.has(id);

  // Luminous Conservatory Sky
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, '#c8e3dc');
  sky.addColorStop(0.55, '#eaf2e4');
  sky.addColorStop(1, '#f8f0dc');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_SIZE, 380);

  // Morning Sunbeams
  drawPoly(ctx, [[160, 0], [260, 0], [460, 420], [310, 420]], 'rgba(244,204,103,0.22)', 0);
  drawPoly(ctx, [[350, 0], [420, 0], [590, 370], [500, 370]], 'rgba(244,204,103,0.22)', 0);

  // Victorian Glass Dome Ironwork
  setInk(ctx, 3.2, P.tealDeep);
  ctx.beginPath();
  ctx.arc(300, 310, 278, Math.PI, 0);
  ctx.stroke();
  drawLines(ctx, [[24, 210, 576, 210], [16, 308, 584, 308]], 3.2, P.tealDeep);
  [42, 128, 214, 300, 386, 472, 558].forEach((rx) => {
    ctx.beginPath();
    ctx.moveTo(300, 82);
    ctx.quadraticCurveTo((300 + rx) / 2, 130, rx, 350);
    setInk(ctx, 2.8, P.tealDeep);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.arc(300, 310, 224, Math.PI, 0);
  setInk(ctx, 2, P.tealDeep);
  ctx.stroke();

  // Dome Finial Crest (Diff: glass-dome-crest at 300, 82)
  drawCircle(ctx, 300, 82, 24, P.creamBright, 2.4);
  if (!diff('glass-dome-crest')) {
    drawStar(ctx, 300, 82, 16, 5, 0.44, P.goldBright, 1.8);
    drawCircle(ctx, 300, 82, 6, P.coral, 1.4);
  } else {
    drawEllipse(ctx, 300, 82, 9, 16, P.teal, 1.8);
    drawEllipse(ctx, 290, 86, 10, 6, P.sage, 1.6, -0.5);
    drawEllipse(ctx, 310, 86, 10, 6, P.sage, 1.6, 0.5);
  }

  // Checkerboard Conservatory Tile Floor
  ctx.fillStyle = P.cream;
  ctx.fillRect(0, 370, SCENE_SIZE, 230);
  drawLines(ctx, [[0, 370, 600, 370]], 2.4);
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 10; c++) {
      if ((r + c) % 2 === 0) {
        ctx.fillStyle = 'rgba(141,181,148,0.28)';
        ctx.fillRect(c * 60, 372 + r * 38, 60, 38);
      }
      ctx.strokeStyle = 'rgba(28,44,59,0.16)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(c * 60, 372 + r * 38, 60, 38);
    }
  }

  // Fan Palms
  const drawPalmFan = (cx, cy, radius, fronds, fill) => {
    for (let i = 0; i < fronds; i++) {
      const a = -Math.PI * 0.92 + (i / (fronds - 1)) * Math.PI * 0.84;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(radius * 0.5, -14, radius, 0);
      ctx.quadraticCurveTo(radius * 0.5, 14, 0, 0);
      ctx.closePath();
      fillStroke(ctx, fill, 1.8);
      ctx.restore();
    }
  };
  drawPalmFan(76, 372, 138, 7, P.sage);
  drawPalmFan(524, 368, 132, 7, P.sageDark);
  drawPalmFan(212, 364, 96, 5, P.tealMid);
  drawPalmFan(392, 364, 96, 5, P.sageLight);

  // Hanging Planters (Diff: glass-hanging-fern at 136, 164)
  const drawHangingPlanter = (px, py) => {
    drawLines(ctx, [[px, py - 62, px - 18, py - 12], [px, py - 62, px + 18, py - 12]], 1.8);
    for (let i = -3; i <= 3; i++) {
      drawEllipse(ctx, px + i * 9, py - 12 + Math.abs(i) * 4, 12, 6, i % 2 === 0 ? P.sage : P.sageLight, 1.5, i * 0.25);
    }
    ctx.beginPath();
    ctx.arc(px, py - 10, 20, 0, Math.PI);
    ctx.closePath();
    fillStroke(ctx, P.coralSoft, 2);
    drawRoundedRect(ctx, px - 22, py - 14, 44, 7, 3, P.coral, 1.8);
  };
  drawHangingPlanter(454, 114);
  if (!diff('glass-hanging-fern')) drawHangingPlanter(136, 174);

  // Hovering Butterfly (Diff: glass-butterfly-color at 472, 172)
  const wingOuter = diff('glass-butterfly-color') ? P.teal : P.coral;
  const wingInner = diff('glass-butterfly-color') ? P.creamBright : P.goldBright;
  ctx.save();
  ctx.translate(472, 172);
  ctx.rotate(-0.18);
  drawEllipse(ctx, -14, -7, 15, 11, wingOuter, 2, -0.3);
  drawEllipse(ctx, 14, -7, 15, 11, wingOuter, 2, 0.3);
  drawEllipse(ctx, -11, 9, 10, 8, wingInner, 1.8, 0.3);
  drawEllipse(ctx, 11, 9, 10, 8, wingInner, 1.8, -0.3);
  drawRoundedRect(ctx, -2.5, -12, 5, 24, 3, P.ink, 1);
  ctx.restore();
  drawEllipse(ctx, 212, 198, 7, 5, P.goldBright, 1.4, -0.3);
  drawEllipse(ctx, 222, 198, 7, 5, P.goldBright, 1.4, 0.3);

  // Left Monstera & Hibiscus (Diff: glass-hibiscus-bloom at 84, 306)
  drawRoundedRect(ctx, 32, 366, 74, 62, 6, P.coralDark, 2.2);
  drawRoundedRect(ctx, 26, 358, 86, 12, 4, P.coral, 2);
  drawEllipse(ctx, 54, 322, 26, 18, P.sageDark, 2, -0.5);
  drawEllipse(ctx, 96, 332, 24, 16, P.sage, 2, 0.4);
  drawEllipse(ctx, 72, 294, 24, 16, P.sageLight, 2, -0.2);
  if (!diff('glass-hibiscus-bloom')) {
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5;
      drawCircle(ctx, 84 + Math.cos(a) * 11, 306 + Math.sin(a) * 11, 9, P.coral, 1.8);
    }
    drawCircle(ctx, 84, 306, 6, P.goldBright, 1.6);
  }

  // Central Stone Fountain
  drawEllipse(ctx, 300, 444, 94, 30, P.creamWarm, 2.4);
  drawEllipse(ctx, 300, 440, 82, 22, P.tealMid, 2);
  drawRoundedRect(ctx, 214, 446, 172, 36, 10, P.creamWarm, 2.3);
  drawEllipse(ctx, 300, 482, 86, 16, P.sand, 2);
  drawRoundedRect(ctx, 286, 344, 28, 96, 6, P.cream, 2.2);
  drawEllipse(ctx, 300, 352, 46, 14, P.creamBright, 2.2);
  drawEllipse(ctx, 300, 350, 36, 9, P.tealLight, 1.6);
  drawRoundedRect(ctx, 292, 314, 16, 34, 4, P.cream, 2);
  drawCircle(ctx, 300, 312, 9, P.gold, 2);

  // Fountain Water Plume (Diff: glass-fountain-jet at 300, 294)
  if (!diff('glass-fountain-jet')) {
    setInk(ctx, 3.2, P.creamBright);
    ctx.beginPath();
    ctx.moveTo(300, 306); ctx.quadraticCurveTo(276, 266, 262, 344);
    ctx.moveTo(300, 306); ctx.quadraticCurveTo(324, 266, 338, 344);
    ctx.moveTo(300, 306); ctx.quadraticCurveTo(288, 274, 282, 344);
    ctx.moveTo(300, 306); ctx.quadraticCurveTo(312, 274, 318, 344);
    ctx.stroke();
    drawCircle(ctx, 282, 284, 4, P.tealPale, 1.2);
    drawCircle(ctx, 318, 284, 4, P.tealPale, 1.2);
    drawCircle(ctx, 300, 274, 5, P.creamBright, 1.3);
  }

  // Lily Pads & Lotus (Diff: glass-lily-blossom at 326, 446)
  drawEllipse(ctx, 266, 444, 16, 7, P.sage, 1.7);
  drawEllipse(ctx, 326, 446, 19, 8, P.sageLight, 1.8);
  if (!diff('glass-lily-blossom')) {
    drawPoly(ctx, [[314, 445], [320, 431], [326, 441], [332, 431], [338, 445]], P.goldBright, 1.8);
    drawCircle(ctx, 326, 441, 4.5, P.coral, 1.3);
  }

  // Right Potting Bench & Watering Can (Diff: glass-watering-can at 492, 348)
  drawRoundedRect(ctx, 422, 376, 152, 16, 4, P.woodLight, 2.2);
  drawRoundedRect(ctx, 434, 392, 12, 68, 2, P.woodDark, 2);
  drawRoundedRect(ctx, 550, 392, 12, 68, 2, P.woodDark, 2);
  drawRoundedRect(ctx, 434, 432, 128, 10, 2, P.wood, 1.8);
  drawRoundedRect(ctx, 434, 352, 24, 24, 3, P.coralSoft, 1.8);
  drawEllipse(ctx, 446, 344, 14, 8, P.sage, 1.6);
  drawRoundedRect(ctx, 536, 354, 22, 22, 3, P.teal, 1.8);
  drawCircle(ctx, 547, 344, 9, P.sageLight, 1.6);

  const canFill = diff('glass-watering-can') ? P.coral : P.goldBright;
  drawRoundedRect(ctx, 476, 340, 34, 36, 6, canFill, 2.2);
  drawPoly(ctx, [[476, 364], [456, 344], [462, 338], [478, 354]], canFill, 1.8);
  drawEllipse(ctx, 458, 340, 6, 4, P.creamWarm, 1.6, -0.7);
  ctx.beginPath();
  ctx.arc(510, 356, 11, -Math.PI * 0.5, Math.PI * 0.5);
  setInk(ctx, 2.4);
  ctx.stroke();

  // Foreground Orchid Planter (Diff: glass-orchid-pot at 162, 454)
  const potBg = diff('glass-orchid-pot') ? P.tealDeep : P.creamBright;
  const orchidCol = diff('glass-orchid-pot') ? P.creamBright : P.coral;
  drawEllipse(ctx, 136, 444, 24, 8, P.sageDark, 1.8, -0.4);
  drawEllipse(ctx, 188, 444, 24, 8, P.sageDark, 1.8, 0.4);
  setInk(ctx, 2.2);
  ctx.beginPath();
  ctx.moveTo(156, 444); ctx.quadraticCurveTo(148, 412, 162, 396);
  ctx.moveTo(168, 444); ctx.quadraticCurveTo(178, 418, 174, 404);
  ctx.stroke();
  [[162, 398], [150, 416], [176, 410]].forEach(([ox, oy]) => {
    drawCircle(ctx, ox - 5, oy, 6, orchidCol, 1.6);
    drawCircle(ctx, ox + 5, oy, 6, orchidCol, 1.6);
    drawCircle(ctx, ox, oy - 5, 5.5, orchidCol, 1.6);
    drawCircle(ctx, ox, oy + 1, 3.5, P.goldBright, 1.2);
  });
  drawPoly(ctx, [[128, 448], [196, 448], [186, 512], [138, 512]], potBg, 2.3);
  if (!diff('glass-orchid-pot')) {
    drawLines(ctx, [[134, 472, 148, 484], [148, 484, 162, 472], [162, 472, 176, 484], [176, 484, 190, 472]], 3.2, P.gold);
  } else {
    drawRoundedRect(ctx, 134, 474, 56, 8, 2, P.tealLight, 1.5);
  }
  drawRoundedRect(ctx, 124, 442, 76, 10, 4, P.gold, 2);

  // Foreground Potted Fern & Woven Seed Basket (Diff: glass-seed-basket at 462, 522)
  drawRoundedRect(ctx, 34, 506, 58, 62, 6, P.teal, 2.2);
  drawPalmFan(63, 506, 46, 5, P.sageLight);

  if (!diff('glass-seed-basket')) {
    drawEllipse(ctx, 462, 554, 40, 10, 'rgba(28,44,59,0.16)', 0);
    ctx.beginPath();
    ctx.arc(462, 514, 28, Math.PI, 0);
    setInk(ctx, 3, P.woodDark);
    ctx.stroke();
    drawRoundedRect(ctx, 442, 496, 18, 26, 2, P.coralSoft, 1.6);
    drawRoundedRect(ctx, 464, 494, 18, 28, 2, P.goldBright, 1.6);
    drawPoly(ctx, [[426, 514], [498, 514], [488, 552], [436, 552]], P.sand, 2.2);
    drawLines(ctx, [[430, 526, 494, 526], [434, 539, 490, 539]], 1.4);
  }

  drawRoundedRect(ctx, 214, 540, 174, 16, 4, P.tealDeep, 2.2);
  drawRoundedRect(ctx, 224, 556, 10, 26, 2, P.ink, 1.6);
  drawRoundedRect(ctx, 368, 556, 10, 26, 2, P.ink, 1.6);
  drawPaperOverlay(ctx, rng);
}

// ============================================================================
// LEVEL 5: DESERT OBSERVATORY
// ============================================================================

export function paintObservatoryScene(ctx, activeDiffs, seed = 7) {
  const rng = createSeededRng(seed + 505);
  const diff = (id) => activeDiffs.has(id);

  // Starfield Desert Sky
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, '#132838');
  sky.addColorStop(0.65, '#1d4958');
  sky.addColorStop(1, '#cfa96c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_SIZE, 340);

  for (let i = 0; i < 40; i++) {
    drawCircle(ctx, 14 + rng() * 572, 14 + rng() * 195, 1.2 + rng() * 1.9, i % 4 === 0 ? P.goldBright : P.creamBright, 0);
  }
  drawStar(ctx, 246, 52, 7, 4, 0.32, P.goldBright, 1);
  drawStar(ctx, 434, 96, 6, 4, 0.32, P.creamBright, 1);

  // Ringed Planet (Diff: obs-planet-ring at 124, 86)
  drawCircle(ctx, 124, 86, 22, P.coralSoft, 2.1);
  drawCircle(ctx, 118, 80, 7, 'rgba(253,249,240,0.28)', 0);
  if (!diff('obs-planet-ring')) {
    ctx.save();
    ctx.translate(124, 86);
    ctx.rotate(-0.34);
    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 10, 0, -0.15 * Math.PI, 1.15 * Math.PI);
    setInk(ctx, 4.6, P.goldBright);
    ctx.stroke();
    setInk(ctx, 1.5);
    ctx.stroke();
    ctx.restore();
  }

  // Shooting Comet (Diff: obs-comet-streak at 342, 76)
  if (!diff('obs-comet-streak')) {
    const tail = ctx.createLinearGradient(304, 90, 384, 58);
    tail.addColorStop(0, P.goldBright);
    tail.addColorStop(1, 'rgba(244,204,103,0)');
    drawLines(ctx, [[312, 86, 382, 58]], 5, tail);
    drawStar(ctx, 310, 87, 10, 4, 0.32, P.creamBright, 1.6);
  }

  // Desert Mesas & Rolling Dunes
  drawPoly(ctx, [[0, 332], [54, 276], [148, 276], [192, 318], [334, 304], [398, 266], [540, 266], [600, 302], [600, 380], [0, 380]], '#b98f61', 2.2);
  ctx.beginPath();
  ctx.moveTo(0, 344);
  ctx.quadraticCurveTo(150, 310, 308, 354);
  ctx.quadraticCurveTo(460, 396, 600, 336);
  ctx.lineTo(600, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  fillStroke(ctx, P.sand, 2.3);
  ctx.beginPath();
  ctx.moveTo(0, 444);
  ctx.quadraticCurveTo(210, 404, 410, 456);
  ctx.quadraticCurveTo(515, 480, 600, 452);
  ctx.lineTo(600, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  fillStroke(ctx, P.creamWarm, 2.3);

  // Observatory Dome & Brass Telescope (Diff: obs-telescope-tube at 244, 204)
  if (!diff('obs-telescope-tube')) {
    ctx.save();
    ctx.translate(216, 224);
    ctx.rotate(-0.62);
    drawRoundedRect(ctx, 0, -9, 54, 18, 4, P.gold, 2.2);
    drawRoundedRect(ctx, 48, -12, 12, 24, 3, P.goldBright, 2);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(166, 268, 70, Math.PI, 0);
  ctx.closePath();
  fillStroke(ctx, P.creamBright, 2.4);
  ctx.beginPath();
  ctx.moveTo(166, 198);
  ctx.quadraticCurveTo(202, 212, 208, 268);
  ctx.lineTo(188, 268);
  ctx.quadraticCurveTo(184, 224, 166, 198);
  ctx.closePath();
  fillStroke(ctx, P.nightDeep, 2);

  drawRoundedRect(ctx, 90, 264, 152, 16, 5, P.teal, 2.2);
  drawRoundedRect(ctx, 98, 280, 136, 86, 4, P.cream, 2.4);
  drawRoundedRect(ctx, 114, 318, 26, 48, 4, P.tealDeep, 2);
  // Porthole (Diff: obs-porthole-glow at 166, 312)
  drawCircle(ctx, 166, 312, 16, P.gold, 2);
  drawCircle(ctx, 166, 312, 11, diff('obs-porthole-glow') ? P.tealDeep : P.goldBright, 1.8);
  drawRoundedRect(ctx, 198, 304, 20, 26, 3, P.tealLight, 1.8);

  // Mesa Parabolic Radar Dish (Diff: obs-radar-dish at 380, 298)
  drawRoundedRect(ctx, 374, 306, 12, 34, 2, P.inkSoft, 2);
  drawRoundedRect(ctx, 362, 336, 36, 10, 3, P.tealDeep, 1.8);
  ctx.save();
  ctx.translate(380, 296);
  const flipDish = diff('obs-radar-dish');
  ctx.rotate(flipDish ? 0.45 : -0.45);
  ctx.beginPath();
  ctx.arc(0, 0, 24, flipDish ? -Math.PI * 0.5 : Math.PI * 0.5, flipDish ? Math.PI * 0.5 : Math.PI * 1.5);
  ctx.closePath();
  fillStroke(ctx, P.creamBright, 2.2);
  const hornX = flipDish ? 22 : -22;
  drawLines(ctx, [[0, 0, hornX, 0]], 2);
  drawCircle(ctx, hornX, 0, 4.5, flipDish ? P.coral : P.goldBright, 1.6);
  ctx.restore();

  // Expedition Rocket on Gantry (Diff: obs-rocket-band at 506, 184)
  drawRoundedRect(ctx, 456, 318, 108, 18, 4, P.inkSoft, 2.2);
  drawRoundedRect(ctx, 542, 166, 16, 152, 2, P.tealDeep, 2);
  const gantry = [];
  for (let gy = 180; gy < 312; gy += 22) gantry.push([542, gy, 558, gy + 22], [558, gy, 542, gy + 22]);
  drawLines(ctx, gantry, 1.6);

  drawPoly(ctx, [[486, 266], [466, 312], [488, 304]], P.coral, 2);
  drawPoly(ctx, [[526, 266], [546, 312], [524, 304]], P.coral, 2);
  ctx.beginPath();
  ctx.moveTo(506, 128);
  ctx.quadraticCurveTo(532, 174, 526, 308);
  ctx.lineTo(486, 308);
  ctx.quadraticCurveTo(480, 174, 506, 128);
  ctx.closePath();
  fillStroke(ctx, P.creamBright, 2.3);
  ctx.beginPath();
  ctx.moveTo(506, 128);
  ctx.quadraticCurveTo(520, 150, 523, 164);
  ctx.lineTo(489, 164);
  ctx.quadraticCurveTo(492, 150, 506, 128);
  ctx.closePath();
  fillStroke(ctx, P.coral, 2);
  drawRoundedRect(ctx, 487, 176, 38, 18, 2, diff('obs-rocket-band') ? P.teal : P.coral, 2);
  drawCircle(ctx, 506, 224, 11, P.tealLight, 2);
  drawCircle(ctx, 506, 224, 6, P.goldBright, 1.4);

  // Saguaro Cactus (Diff: obs-cactus-arm at 78, 422)
  drawRoundedRect(ctx, 42, 388, 22, 134, 11, P.sage, 2.3);
  ctx.beginPath();
  ctx.moveTo(42, 444); ctx.lineTo(24, 444); ctx.quadraticCurveTo(18, 444, 18, 434);
  ctx.lineTo(18, 404); ctx.arc(26, 404, 8, Math.PI, 0); ctx.lineTo(34, 428); ctx.lineTo(42, 428);
  ctx.closePath();
  fillStroke(ctx, P.sage, 2.2);
  if (!diff('obs-cactus-arm')) {
    ctx.beginPath();
    ctx.moveTo(64, 448); ctx.lineTo(82, 448); ctx.quadraticCurveTo(90, 448, 90, 438);
    ctx.lineTo(90, 412); ctx.arc(82, 412, 8, 0, Math.PI, true); ctx.lineTo(74, 432); ctx.lineTo(64, 432);
    ctx.closePath();
    fillStroke(ctx, P.sage, 2.2);
    drawCircle(ctx, 82, 401, 7, P.coral, 1.7);
    drawCircle(ctx, 82, 401, 3, P.goldBright, 0);
  }
  drawRoundedRect(ctx, 566, 392, 16, 62, 8, P.sageDark, 2);

  // Campfire & Tripod Kettle (Diff: obs-campfire-kettle at 252, 458)
  for (let i = 0; i < 6; i++) drawEllipse(ctx, 224 + i * 11, 502 + (i % 2) * 3, 8, 5, '#7a756c', 1.6);
  drawCircle(ctx, 252, 486, 34, 'rgba(244,204,103,0.28)', 0);
  ctx.beginPath();
  ctx.moveTo(238, 498); ctx.quadraticCurveTo(240, 474, 252, 468); ctx.quadraticCurveTo(264, 476, 266, 498);
  ctx.closePath();
  fillStroke(ctx, P.coral, 1.8);
  ctx.beginPath();
  ctx.moveTo(244, 498); ctx.quadraticCurveTo(252, 478, 260, 498);
  ctx.closePath();
  fillStroke(ctx, P.goldBright, 1.4);
  drawLines(ctx, [[252, 424, 212, 508], [252, 424, 292, 508], [252, 424, 252, 446]], 3, P.woodDark);
  if (!diff('obs-campfire-kettle')) {
    drawCircle(ctx, 252, 458, 14, P.inkSoft, 2.2);
    drawRoundedRect(ctx, 244, 444, 16, 5, 2, P.gold, 1.4);
    drawLines(ctx, [[266, 458, 274, 451]], 2.2);
  }

  // Camp Stool
  drawRoundedRect(ctx, 160, 502, 34, 8, 3, P.teal, 1.8);
  drawLines(ctx, [[166, 510, 186, 534], [188, 510, 168, 534]], 2.2);

  // Desert Rover & Tracks (Diff: obs-rover-flag at 422, 458)
  ctx.save();
  ctx.setLineDash([7, 6]);
  setInk(ctx, 3, 'rgba(142,103,73,0.38)');
  ctx.beginPath();
  ctx.moveTo(318, 558); ctx.quadraticCurveTo(356, 526, 394, 514);
  ctx.moveTo(336, 570); ctx.quadraticCurveTo(372, 538, 412, 524);
  ctx.stroke();
  ctx.restore();

  drawRoundedRect(ctx, 376, 482, 68, 28, 6, P.creamBright, 2.2);
  drawRoundedRect(ctx, 384, 488, 52, 10, 3, P.teal, 1.5);
  [388, 410, 432].forEach((wx) => {
    drawCircle(ctx, wx, 514, 10, P.inkSoft, 2);
    drawCircle(ctx, wx, 514, 4, P.gold, 1.2);
  });
  drawLines(ctx, [[410, 482, 410, 444]], 2.2);
  drawPoly(ctx, [[410, 446], [442, 456], [410, 468]], diff('obs-rover-flag') ? P.goldBright : P.coral, 2);

  // Supply Crate (Diff: obs-crate-stencil at 516, 526)
  drawRoundedRect(ctx, 480, 496, 74, 62, 5, P.wood, 2.3);
  drawRoundedRect(ctx, 488, 504, 58, 46, 3, P.sand, 1.8);
  if (!diff('obs-crate-stencil')) {
    drawStar(ctx, 517, 527, 16, 5, 0.44, P.goldBright, 2);
  } else {
    drawLines(ctx, [[496, 542, 520, 512], [516, 542, 540, 512]], 6, P.tealDeep);
    setInk(ctx, 1.8);
    ctx.strokeRect(488, 504, 58, 46);
  }
  drawPaperOverlay(ctx, rng);
}

// ============================================================================
// LEVEL 6: RAINY BOOKSHOP STREET
// ============================================================================

export function paintBookshopScene(ctx, activeDiffs, seed = 7) {
  const rng = createSeededRng(seed + 606);
  const diff = (id) => activeDiffs.has(id);

  // Rainy Slate-Teal Sky
  const sky = ctx.createLinearGradient(0, 0, 0, 220);
  sky.addColorStop(0, '#365867');
  sky.addColorStop(0.6, '#5f8791');
  sky.addColorStop(1, '#9ab5b4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_SIZE, 220);
  drawCloud(ctx, 92, 54, 0.9, '#c7d6d3');
  drawCloud(ctx, 318, 46, 1.0, '#d2dedb');
  drawCloud(ctx, 516, 56, 0.85, '#c7d6d3');

  // Left Bookshop Building
  drawRoundedRect(ctx, 18, 126, 222, 316, 4, P.tealDeep, 2.4);
  drawPoly(ctx, [[8, 130], [36, 70], [222, 70], [246, 130]], '#2b4252', 2.3);
  drawRoundedRect(ctx, 54, 46, 18, 30, 2, P.coralDark, 1.8);
  drawRoundedRect(ctx, 76, 52, 14, 24, 2, P.coralDark, 1.8);

  // Dormer Window (Diff: book-dormer-light at 146, 92)
  drawPoly(ctx, [[122, 86], [146, 62], [170, 86]], P.coral, 2);
  drawRoundedRect(ctx, 128, 84, 36, 32, 3, P.cream, 2);
  drawRoundedRect(ctx, 134, 90, 24, 22, 2, diff('book-dormer-light') ? P.nightMid : P.goldBright, 1.6);
  drawLines(ctx, [[146, 90, 146, 112], [134, 101, 158, 101]], 1.4);

  [54, 168].forEach((wx) => {
    drawRoundedRect(ctx, wx, 152, 44, 54, 4, P.cream, 2);
    drawRoundedRect(ctx, wx + 5, 158, 34, 42, 2, P.goldBright, 1.6);
    drawLines(ctx, [[wx + 22, 158, wx + 22, 200], [wx + 5, 179, wx + 39, 179]], 1.5);
  });

  // Middle Bindery Building
  drawRoundedRect(ctx, 240, 142, 136, 300, 4, P.creamWarm, 2.4);
  drawPoly(ctx, [[234, 144], [308, 88], [382, 144]], P.coralDark, 2.2);
  drawRoundedRect(ctx, 286, 158, 44, 46, 4, P.goldBright, 2);
  drawLines(ctx, [[308, 158, 308, 204]], 1.5);

  // Right Cafe Building + Weathervane (Diff: book-weathervane at 432, 84)
  drawRoundedRect(ctx, 376, 118, 208, 324, 4, P.sage, 2.4);
  drawPoly(ctx, [[368, 122], [476, 74], [592, 122]], '#2d4654', 2.3);
  if (!diff('book-weathervane')) {
    drawLines(ctx, [[432, 98, 432, 68], [414, 80, 450, 80]], 2.2);
    drawEllipse(ctx, 434, 72, 9, 5, P.ink, 1.5);
    drawCircle(ctx, 442, 69, 3.5, P.ink, 1.2);
    drawCircle(ctx, 432, 80, 3.5, P.gold, 1.4);
  }
  [412, 496].forEach((wx) => {
    drawRoundedRect(ctx, wx, 146, 48, 56, 4, P.cream, 2);
    drawRoundedRect(ctx, wx + 6, 152, 36, 44, 2, P.goldPale, 1.6);
    drawRoundedRect(ctx, wx - 4, 198, 56, 10, 3, P.wood, 1.6);
  });

  // Hanging Bookshop Signboard (Diff: book-hanging-sign at 268, 184)
  drawLines(ctx, [[240, 162, 294, 162], [240, 178, 256, 162]], 2.4);
  drawRoundedRect(ctx, 246, 166, 46, 38, 6, P.creamBright, 2.2);
  if (!diff('book-hanging-sign')) {
    ctx.beginPath();
    ctx.moveTo(254, 178); ctx.quadraticCurveTo(262, 174, 269, 179); ctx.quadraticCurveTo(276, 174, 284, 178);
    ctx.lineTo(284, 194); ctx.quadraticCurveTo(276, 190, 269, 195); ctx.quadraticCurveTo(262, 190, 254, 194);
    ctx.closePath();
    fillStroke(ctx, P.goldBright, 1.8);
    drawLines(ctx, [[269, 179, 269, 195]], 1.4);
  } else {
    ctx.beginPath();
    ctx.arc(268, 182, 10, 0, Math.PI);
    ctx.closePath();
    fillStroke(ctx, P.coral, 1.8);
    drawRoundedRect(ctx, 256, 192, 24, 3, 1.5, P.teal, 1.2);
  }

  // Left Shopfront & Window Cat (Diff: book-window-cat at 112, 326)
  drawRoundedRect(ctx, 32, 276, 126, 114, 5, P.cream, 2.2);
  drawRoundedRect(ctx, 40, 284, 110, 96, 3, P.goldPale, 1.8);
  for (let row = 0; row < 2; row++) {
    const sy = 310 + row * 28;
    drawRoundedRect(ctx, 46, sy, 98, 5, 1, P.woodDark, 1.2);
    for (let b = 0; b < 7; b++) {
      drawRoundedRect(ctx, 48 + b * 13, sy - 18, 10, 18, 1, [P.coral, P.teal, P.sage][b % 3], 1.1);
    }
  }
  drawRoundedRect(ctx, 40, 356, 110, 10, 2, P.woodLight, 1.5);
  if (!diff('book-window-cat')) {
    drawEllipse(ctx, 112, 336, 17, 11, P.gold, 2);
    drawCircle(ctx, 99, 328, 9, P.goldBright, 1.9);
    drawPoly(ctx, [[93, 322], [93, 314], [99, 319]], P.gold, 1.5);
    drawPoly(ctx, [[105, 322], [105, 314], [99, 319]], P.gold, 1.5);
    setInk(ctx, 1.4);
    ctx.beginPath();
    ctx.arc(96, 328, 2.5, 0, Math.PI);
    ctx.arc(102, 328, 2.5, 0, Math.PI);
    ctx.stroke();
  }
  drawRoundedRect(ctx, 174, 294, 52, 146, 4, P.coralDark, 2.2);
  drawRoundedRect(ctx, 182, 304, 36, 56, 3, P.goldBright, 1.8);
  drawStripedAwning(ctx, 24, 232, 210, 46, 7, P.coral, P.creamBright);

  // Middle Doorway & Right Cafe Awning (Diff: book-cafe-awning at 492, 242)
  drawRoundedRect(ctx, 266, 298, 76, 142, 8, P.tealDeep, 2.2);
  drawRoundedRect(ctx, 276, 312, 56, 62, 5, P.goldPale, 1.8);
  drawRoundedRect(ctx, 398, 286, 168, 120, 5, P.cream, 2.2);
  drawRoundedRect(ctx, 408, 296, 148, 98, 3, P.goldPale, 1.8);
  [446, 518].forEach((lx) => {
    drawLines(ctx, [[lx, 296, lx, 318]], 1.5);
    drawCircle(ctx, lx, 324, 9, P.goldBright, 1.6);
  });
  drawStripedAwning(ctx, 386, 224, 198, 50, 7, diff('book-cafe-awning') ? P.coral : P.sageDark, P.creamBright);

  // Wet Street, Reflections, & Puddle Boat (Diff: book-paper-boat at 362, 536)
  ctx.fillStyle = '#4c5f6b';
  ctx.fillRect(0, 440, SCENE_SIZE, 160);
  drawRoundedRect(ctx, 0, 440, 600, 38, 0, '#969c99', 2);
  drawEllipse(ctx, 120, 526, 68, 14, 'rgba(244,204,103,0.22)', 0);
  drawEllipse(ctx, 482, 528, 76, 16, 'rgba(244,204,103,0.22)', 0);

  drawEllipse(ctx, 362, 540, 76, 22, '#6d9aa1', 2);
  drawEllipse(ctx, 362, 540, 56, 13, 'rgba(250,231,173,0.34)', 0);
  if (!diff('book-paper-boat')) {
    drawPoly(ctx, [[342, 538], [384, 538], [376, 548], [350, 548]], P.creamBright, 2);
    drawPoly(ctx, [[352, 538], [363, 518], [374, 538]], P.creamWarm, 1.9);
  }

  // Center Streetlamp (Diff: book-lamp-glow at 342, 298)
  drawRoundedRect(ctx, 338, 314, 8, 146, 3, P.ink, 1.6);
  drawRoundedRect(ctx, 332, 446, 20, 18, 4, P.inkSoft, 1.8);
  const lampLit = !diff('book-lamp-glow');
  if (lampLit) drawGlow(ctx, 342, 298, 52, 'rgba(244,204,103,0.55)');
  drawRoundedRect(ctx, 329, 282, 26, 32, 5, lampLit ? P.goldBright : '#b8c8c9', 2.2);
  drawPoly(ctx, [[324, 284], [342, 268], [360, 284]], P.ink, 1.8);

  // Vintage Teal Bicycle & Basket (Diff: book-bike-basket at 452, 408)
  [468, 542].forEach((wx) => {
    drawCircle(ctx, wx, 456, 24, null, 3);
    drawCircle(ctx, wx, 456, 4, P.gold, 1.5);
  });
  drawLines(ctx, [
    [468, 456, 484, 412], [484, 412, 526, 424], [526, 424, 542, 456],
    [484, 412, 504, 456], [504, 456, 526, 424], [484, 412, 476, 400], [476, 400, 466, 400],
  ], 3.5, P.teal);
  drawRoundedRect(ctx, 518, 416, 18, 7, 3, P.woodDark, 1.6);
  if (!diff('book-bike-basket')) {
    drawRoundedRect(ctx, 438, 398, 28, 22, 4, P.sand, 2);
    drawRoundedRect(ctx, 442, 390, 9, 10, 1, P.coral, 1.4);
    drawRoundedRect(ctx, 452, 388, 9, 12, 1, P.goldBright, 1.4);
  }

  // Pedestrian & Umbrella (Diff: book-umbrella-hue at 238, 422)
  drawRoundedRect(ctx, 228, 490, 8, 28, 2, P.ink, 1.4);
  drawRoundedRect(ctx, 242, 490, 8, 28, 2, P.ink, 1.4);
  drawPoly(ctx, [[220, 494], [230, 442], [248, 442], [258, 494]], P.tealDeep, 2.2);
  drawLines(ctx, [[238, 400, 238, 458]], 2.2);
  ctx.beginPath();
  ctx.arc(238, 432, 38, Math.PI, 0);
  ctx.quadraticCurveTo(258, 424, 238, 432);
  ctx.quadraticCurveTo(218, 424, 200, 432);
  ctx.closePath();
  fillStroke(ctx, diff('book-umbrella-hue') ? P.goldBright : P.coral, 2.3);
  setInk(ctx, 1.4);
  ctx.beginPath();
  ctx.moveTo(238, 394); ctx.quadraticCurveTo(222, 412, 220, 430);
  ctx.moveTo(238, 394); ctx.quadraticCurveTo(254, 412, 256, 430);
  ctx.stroke();

  // Sidewalk Bookstall Crate (Diff: book-crate-stack at 84, 468)
  drawRoundedRect(ctx, 42, 488, 104, 62, 5, P.wood, 2.3);
  drawRoundedRect(ctx, 50, 496, 88, 18, 2, P.woodLight, 1.5);
  drawRoundedRect(ctx, 50, 520, 88, 22, 2, P.woodLight, 1.5);
  const stackCol = diff('book-crate-stack') ? P.teal : P.coral;
  drawRoundedRect(ctx, 58, 474, 44, 14, 2, stackCol, 1.9);
  drawRoundedRect(ctx, 64, 460, 42, 14, 2, P.goldBright, 1.9);
  if (!diff('book-crate-stack')) {
    drawRoundedRect(ctx, 60, 446, 40, 14, 2, P.coral, 1.9);
  } else {
    drawRoundedRect(ctx, 68, 448, 34, 12, 2, P.tealMid, 1.9);
  }
  drawRoundedRect(ctx, 152, 514, 34, 36, 4, P.coralDark, 2);
  drawCircle(ctx, 169, 496, 20, P.sageDark, 2);

  // Diagonal Rain Streaks
  const rain = [];
  for (let i = 0; i < 68; i++) {
    const rx = rng() * SCENE_SIZE;
    const ry = rng() * SCENE_SIZE;
    const len = 14 + rng() * 14;
    rain.push([rx, ry, rx - len * 0.28, ry + len]);
  }
  drawLines(ctx, rain, 1.5, 'rgba(232,243,240,0.44)');
  drawPaperOverlay(ctx, rng);
}

// ============================================================================
// SCENE REGISTRY & OFFSCREEN BAKING
// ============================================================================

export const SCENE_PAINTERS = {
  harbor: paintHarborScene,
  market: paintNightMarketScene,
  alpine: paintAlpineCabinScene,
  glasshouse: paintGlasshouseScene,
  observatory: paintObservatoryScene,
  bookshop: paintBookshopScene,
};

export function renderSceneToCanvas(canvas, sceneId, activeDiffs, seed = 7) {
  const painter = SCENE_PAINTERS[sceneId] || paintHarborScene;
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(canvas.width / SCENE_SIZE, canvas.height / SCENE_SIZE);
  painter(ctx, activeDiffs, seed);
  ctx.restore();
}

export function createBakedScenePair(level, seed = 7, backingSize = 1200) {
  const leftBuffer = document.createElement('canvas');
  leftBuffer.width = backingSize;
  leftBuffer.height = backingSize;
  renderSceneToCanvas(leftBuffer, level.id, new Set(), seed);

  const rightBuffer = document.createElement('canvas');
  rightBuffer.width = backingSize;
  rightBuffer.height = backingSize;
  const diffSet = new Set(level.differences.map((d) => d.id));
  renderSceneToCanvas(rightBuffer, level.id, diffSet, seed);

  return { leftBuffer, rightBuffer };
}
