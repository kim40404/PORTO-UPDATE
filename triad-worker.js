/* ==========================================================================
   Kimsang Silalahi — OffscreenCanvas Dedicated Web Worker Engine (v17)
   100% Decoupled from Main UI Thread: renders diagonal waves, spacetime
   gravity funnel, stardust, threads & 3 bespoke dot-hover auras on a
   separate CPU core at locked 60-120fps VSync with 0.0% idle CPU when paused.
   ========================================================================== */

"use strict";

let canvas = null;
let ctx = null;
let vw = 1280;
let vh = 800;
let dpr = 1.25;
let isLowPower = false;
let motionEnabled = true;
let paused = false;
let rafRunning = false;

const AURA_TYPES = ["hud", "stars", "plasma"];

// State synced from Main Thread via flat Float32Array(32)
const nodes = [0, 1, 2].map((idx) => ({
  auraType: AURA_TYPES[idx],
  x: 640,
  y: 400,
  introMix: 0,
  charge: 0,
  pullWell: 0,
  settleMix: 0,
  orbiters: Array.from({ length: 6 }, (_, k) => ({
    angle: (k / 6) * Math.PI * 2,
    speed: 0.009 + (k % 3) * 0.004,
    radiusOffset: (k % 2 === 0 ? 1 : -1) * (4 + (k % 3) * 3),
    size: 1.1 + (k % 2) * 0.6
  }))
}));

let hoveredIdx = -1;
let mouseX = 640;
let mouseY = 400;
let mouseActive = false;

let fieldAlpha = 0.12;
let threadAlpha = 0;
let ignited = false;
let slashProgress = 0;
let slashAlpha = 0;

let bhActive = false;
let bhSuckMix = 0;
let bhSx = 640;
let bhSy = 400;
let bhAuraType = "hud";

let gatherParticles = [];
let hoverSuctionRays = [];
let abyssMotes = [];
const ripples = [];
const sparks = [];
const suctionStreaks = [];
const edges = [
  { a: 0, b: 1, pulse: 0.12 },
  { a: 1, b: 2, pulse: 0.46 },
  { a: 2, b: 0, pulse: 0.79 }
];

function initParticles() {
  const gatherCount = isLowPower ? 24 : 32;
  gatherParticles = Array.from({ length: gatherCount }, (_, idx) => ({
    baseAngle: (idx / gatherCount) * Math.PI * 2 + (idx % 3) * 0.14,
    angleOffset: 0,
    swirlVel: (idx % 2 === 0 ? 1 : -1) * (0.85 + (idx % 5) * 0.22),
    outerDistFactor: 0.24 + (idx % 7) * 0.085,
    settledOffset: 3 + (idx % 4) * 3.4,
    size: 1.15 + (idx % 3) * 0.55,
    alpha: 0.45 + (idx % 4) * 0.14
  }));

  const rayCount = isLowPower ? 20 : 32;
  hoverSuctionRays = Array.from({ length: rayCount }, (_, idx) => ({
    angle: (idx / rayCount) * Math.PI * 2 + (idx % 4) * 0.19,
    dist: 90 + ((idx * 37) % 340),
    maxDist: 280 + ((idx * 53) % 260),
    speed: 220 + (idx % 5) * 48,
    swirl: (idx % 2 === 0 ? 1 : -1) * (0.45 + (idx % 3) * 0.18),
    width: 0.9 + (idx % 3) * 0.45,
    alpha: 0.36 + (idx % 4) * 0.14
  }));

  const moteCount = isLowPower ? 22 : 32;
  abyssMotes = Array.from({ length: moteCount }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.65 + Math.random() * 1.2,
    alpha: 0.09 + Math.random() * 0.24,
    speed: 0.004 + Math.random() * 0.008,
    depth: 0.4 + Math.random() * 0.8
  }));
}

function applyCanvasSize() {
  if (!canvas || !ctx) return;
  canvas.width = Math.max(1, Math.round(vw * dpr));
  canvas.height = Math.max(1, Math.round(vh * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// ==================== ZERO-GC GRAVITY FUNNEL ====================
const _wp = { x: 0, y: 0 };
let _hasActiveGravity = false;
let _maxScreenSpan = 1500;

function warpPointThroughGravity(px, py) {
  if (!_hasActiveGravity) {
    _wp.x = px;
    _wp.y = py;
    return _wp;
  }

  let x = px;
  let y = py;
  const wellRad = _maxScreenSpan * 0.98;
  const invWell = 1 / wellRad;
  const wellRad2 = wellRad * wellRad;

  for (let k = 0; k < 3; k++) {
    const nd = nodes[k];
    if (nd.pullWell > 0.005) {
      const dx = nd.x - x;
      const dy = nd.y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 < wellRad2 && d2 > 9) {
        const dist = Math.sqrt(d2);
        const norm = 1 - dist * invWell;
        const n2 = norm * norm;
        const pullFraction = norm * (0.32 + 0.68 * norm) * 0.78 * nd.pullWell;
        const twistAngle = n2 * (0.35 + 0.65 * norm) * 0.86 * nd.pullWell;

        const pulledX = x + dx * pullFraction;
        const pulledY = y + dy * pullFraction;

        const rx = pulledX - nd.x;
        const ry = pulledY - nd.y;
        const cosA = Math.cos(twistAngle);
        const sinA = Math.sin(twistAngle);

        x = nd.x + (rx * cosA - ry * sinA);
        y = nd.y + (rx * sinA + ry * cosA);
      }
    }
  }

  if (bhActive && bhSuckMix > 0.001) {
    const sm = bhSuckMix;
    const rx = x - bhSx;
    const ry = y - bhSy;
    const dist = Math.sqrt(rx * rx + ry * ry);
    const twist = sm * (1.9 + (1 - Math.min(1, dist / _maxScreenSpan)) * 2.5);
    const cosT = Math.cos(twist);
    const sinT = Math.sin(twist);
    const oneMinus = 1 - sm;
    const scale = oneMinus * Math.sqrt(Math.max(0, oneMinus));
    x = bhSx + (rx * cosT - ry * sinT) * scale;
    y = bhSy + (rx * sinT + ry * cosT) * scale;
  }

  _wp.x = x;
  _wp.y = y;
  return _wp;
}

// ==================== 3 BESPOKE DOT AURAS ====================
function drawHudSegmentedAura(c, cx, cy, baseR, t, alpha, condense) {
  if (alpha <= 0.01) return;
  const spread = 1 - 0.58 * (condense || 0);
  c.save();
  c.translate(cx, cy);

  const layers = [
    { r: baseR + 14 * spread, lw: 5.6, rot: t * 0.62, segs: [[0.0, 0.95], [1.28, 2.05], [2.42, 3.65], [4.08, 5.12], [5.45, 5.95]], op: 0.92 },
    { r: baseR + 25 * spread, lw: 3.0, rot: -t * 0.86, segs: [[0.2, 1.45], [1.85, 2.75], [3.15, 4.55], [4.95, 5.85]], op: 0.72 },
    { r: baseR + 36 * spread, lw: 1.5, rot: t * 0.42, segs: [[0.0, 0.65], [0.95, 1.35], [1.75, 2.95], [3.4, 4.1], [4.55, 5.7]], op: 0.54 },
    { r: baseR + 5 * spread,  lw: 1.3, rot: -t * 1.15, segs: [[0.1, 1.1], [1.6, 2.5], [3.2, 4.3], [4.8, 5.8]], op: 0.64 }
  ];

  for (let li = 0; li < layers.length; li++) {
    const L = layers[li];
    c.save();
    c.rotate(motionEnabled ? L.rot : 0);
    c.strokeStyle = `rgba(245, 245, 247, ${Math.min(1, L.op * alpha * (1 + 0.15 * (condense || 0))).toFixed(3)})`;
    c.lineWidth = L.lw * (0.7 + 0.3 * alpha);
    c.lineCap = "butt";
    for (let si = 0; si < L.segs.length; si++) {
      c.beginPath();
      c.arc(0, 0, L.r, L.segs[si][0], L.segs[si][1]);
      c.stroke();
    }
    c.restore();
  }
  c.restore();
}

function drawFourPointStar(c, x, y, angle, outerLen, innerLen, wingWidth) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.beginPath();
  c.moveTo(outerLen, 0);
  c.quadraticCurveTo(outerLen * 0.14, wingWidth * 0.18, 0, wingWidth);
  c.quadraticCurveTo(-innerLen * 0.14, wingWidth * 0.18, -innerLen, 0);
  c.quadraticCurveTo(-innerLen * 0.14, -wingWidth * 0.18, 0, -wingWidth);
  c.quadraticCurveTo(outerLen * 0.14, -wingWidth * 0.18, outerLen, 0);
  c.closePath();
  c.fill();
  c.restore();
}

function drawCelestialStarburstAura(c, cx, cy, baseR, t, alpha, condense) {
  if (alpha <= 0.01) return;
  const cond = condense || 0;
  const spread = 1 - 0.56 * cond;
  c.save();

  const haloR = baseR + 50 * spread;
  const halo = c.createRadialGradient(cx, cy, baseR * 0.94, cx, cy, haloR);
  halo.addColorStop(0, `rgba(255, 255, 255, ${(0.22 * alpha * (1 + 0.35 * cond)).toFixed(3)})`);
  halo.addColorStop(1, "rgba(0, 0, 0, 0)");
  c.fillStyle = halo;
  c.beginPath();
  c.arc(cx, cy, haloR, 0, Math.PI * 2);
  c.fill();

  const animT = motionEnabled ? t : 0;
  for (let i = 0; i < 8; i++) {
    const baseAng = (i / 8) * Math.PI * 2 + Math.sin(animT * 0.45) * 0.06;
    const isCardinal = i % 2 === 0;
    const twinkle = motionEnabled ? 0.88 + 0.18 * (1 - cond) * Math.sin(animT * 3.6 + i * 1.3) : 1;
    const dist = baseR + (isCardinal ? 31 : 26) * spread * (0.65 + 0.35 * alpha);
    const sx = cx + Math.cos(baseAng) * dist;
    const sy = cy + Math.sin(baseAng) * dist;
    const sizeScale = (1 - 0.24 * cond) * twinkle * alpha;

    c.fillStyle = `rgba(255, 255, 255, ${Math.min(1, 0.96 * alpha).toFixed(3)})`;
    drawFourPointStar(c, sx, sy, baseAng, (isCardinal ? 22 : 18) * sizeScale, (isCardinal ? 13 : 11) * sizeScale, (isCardinal ? 4.8 : 4.0) * sizeScale);
  }

  for (let j = 1; j < 16; j += 2) {
    const ang = (j / 16) * Math.PI * 2 - animT * 0.14;
    const pulse = motionEnabled ? 0.85 + 0.2 * (1 - cond) * Math.sin(animT * 4.8 + j * 0.9) : 0.9;
    const dist = baseR + (14 + Math.sin(animT * 2.2 + j) * 3 * (1 - cond)) * spread;
    const sx = cx + Math.cos(ang) * dist;
    const sy = cy + Math.sin(ang) * dist;
    const mScale = (1 - 0.22 * cond) * pulse * alpha;

    c.fillStyle = `rgba(245, 245, 247, ${Math.min(1, 0.86 * alpha).toFixed(3)})`;
    drawFourPointStar(c, sx, sy, ang, 12 * mScale, 7 * mScale, 2.9 * mScale);
  }
  c.restore();
}

function drawCausticPlasmaIris(c, cx, cy, baseR, t, alpha, condense) {
  if (alpha <= 0.01) return;
  const cond = condense || 0;
  const spread = 1 - 0.56 * cond;
  c.save();
  c.globalCompositeOperation = "lighter";

  const animT = motionEnabled ? t : 0;
  const mistR = baseR + 54 * spread;
  const mist = c.createRadialGradient(cx, cy, baseR * 0.88, cx, cy, mistR);
  mist.addColorStop(0, `rgba(245, 245, 247, ${(0.24 * alpha * (1 + 0.35 * cond)).toFixed(3)})`);
  mist.addColorStop(0.55, `rgba(210, 210, 220, ${(0.09 * alpha).toFixed(3)})`);
  mist.addColorStop(1, "rgba(0, 0, 0, 0)");
  c.fillStyle = mist;
  c.beginPath();
  c.arc(cx, cy, mistR, 0, Math.PI * 2);
  c.fill();

  const filaments = isLowPower ? 16 : 22;
  c.lineCap = "round";
  for (let f = 0; f < filaments; f++) {
    const baseAng = (f / filaments) * Math.PI * 2 + Math.sin(animT * 0.5 + f * 0.7) * 0.05;
    const len = (34 + 14 * Math.sin(f * 1.9 + animT * 1.8)) * spread * (0.55 + 0.45 * alpha);
    const r0 = baseR - 2;
    const r1 = r0 + len * 0.48;
    const r2 = r0 + len;
    const sway1 = Math.sin(animT * 2.4 + f * 1.35) * 0.14 * (1 - 0.5 * cond);
    const sway2 = Math.cos(animT * 1.9 - f * 0.95) * 0.22 * (1 - 0.5 * cond);

    c.strokeStyle = `rgba(245, 245, 247, ${((0.22 + (f % 3) * 0.08) * alpha).toFixed(3)})`;
    c.lineWidth = 1.3 + (f % 3) * 0.65;
    c.beginPath();
    c.moveTo(cx + Math.cos(baseAng) * r0, cy + Math.sin(baseAng) * r0);
    c.quadraticCurveTo(cx + Math.cos(baseAng + sway1) * r1, cy + Math.sin(baseAng + sway1) * r1, cx + Math.cos(baseAng + sway2) * r2, cy + Math.sin(baseAng + sway2) * r2);
    c.stroke();
  }

  const segs = isLowPower ? 32 : 42;
  for (let ring = 0; ring < 3; ring++) {
    const rr = baseR + (10 + ring * 13) * spread;
    c.strokeStyle = `rgba(255, 255, 255, ${((0.24 - ring * 0.05) * alpha * (1 + 0.2 * cond)).toFixed(3)})`;
    c.lineWidth = 1.15;
    c.beginPath();
    for (let s = 0; s <= segs; s++) {
      const a = (s / segs) * Math.PI * 2;
      const n1 = Math.sin(a * 6 + animT * 2.3 + ring * 1.4) * 5 * spread;
      const n2 = Math.cos(a * 9 - animT * 1.7 + ring) * 3.2 * spread;
      const rad = rr + (n1 + n2) * alpha;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (s === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.stroke();
  }
  c.restore();
}

function renderSignatureAura(c, type, x, y, r, t, alpha, condense) {
  if (type === "hud") drawHudSegmentedAura(c, x, y, r, t, alpha, condense);
  else if (type === "stars") drawCelestialStarburstAura(c, x, y, r, t, alpha, condense);
  else drawCausticPlasmaIris(c, x, y, r, t, alpha, condense);
}

// ==================== WORKER VSYNC RENDER LOOP ====================
let prevNow = 0;
let fieldClock = 0;
let auraClock = 0;

function render(now) {
  if (paused || !ctx) {
    rafRunning = false;
    return;
  }
  self.requestAnimationFrame(render);

  const dt = prevNow ? Math.min(0.05, Math.max(0.001, (now - prevNow) * 0.001)) : 0.016;
  prevNow = now;
  const rawT = now * 0.001;

  const hoveredNode = hoveredIdx >= 0 ? nodes[hoveredIdx] : null;
  const sm = bhActive ? bhSuckMix : 0;
  const activePull = hoveredNode ? hoveredNode.pullWell : 0;
  const activeCondense = hoveredNode ? hoveredNode.settleMix : 0;
  const freezeMix = hoveredNode && motionEnabled && !bhActive ? activeCondense : 0;

  fieldClock += dt * (1 - 0.985 * freezeMix);
  auraClock += dt * (1 - 0.96 * freezeMix);

  ctx.clearRect(0, 0, vw, vh);

  _maxScreenSpan = Math.max(1, Math.hypot(vw, vh));
  _hasActiveGravity = sm > 0.001 || nodes[0].pullWell > 0.005 || nodes[1].pullWell > 0.005 || nodes[2].pullWell > 0.005;

  const fa = fieldAlpha * (1 - sm * 0.25);
  const diagSpan = vw + vh;
  const bandCount = 6;
  const bandW = diagSpan / bandCount;
  const drift = motionEnabled ? Math.sin(fieldClock * 0.22) * 30 : 0;
  const tilt = vh * 1.18;

  // 1. Batched Obsidian Louver Bands (1 fill call)
  ctx.fillStyle = `rgba(14, 14, 19, ${(0.34 * fa * (1 - sm * 0.7)).toFixed(3)})`;
  ctx.beginPath();
  for (let b = -1; b <= bandCount; b++) {
    const d0 = b * bandW + drift;
    const xBottom = d0 - tilt * 0.55;
    const xTop = xBottom + tilt;

    warpPointThroughGravity(xBottom, vh);
    const p1x = _wp.x, p1y = _wp.y;
    warpPointThroughGravity(xTop, 0);
    const p2x = _wp.x, p2y = _wp.y;
    warpPointThroughGravity(xTop + bandW * 0.8, 0);
    const p3x = _wp.x, p3y = _wp.y;
    warpPointThroughGravity(xBottom + bandW * 0.8, vh);
    const p4x = _wp.x, p4y = _wp.y;

    ctx.moveTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
    ctx.lineTo(p3x, p3y);
    ctx.lineTo(p4x, p4y);
    ctx.closePath();
  }
  ctx.fill();

  // 2. Bounded Hover Core Glow
  if (hoveredNode && sm < 0.2) {
    const outerGlowR = Math.max(90, Math.min(vw, vh) * (0.44 - 0.22 * activeCondense));
    const auraGrad = ctx.createRadialGradient(hoveredNode.x, hoveredNode.y, 14, hoveredNode.x, hoveredNode.y, outerGlowR);
    auraGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.09 + activeCondense * 0.11).toFixed(3)})`);
    auraGrad.addColorStop(0.45, `rgba(245, 245, 247, ${(0.025 + activeCondense * 0.03).toFixed(3)})`);
    auraGrad.addColorStop(1, "rgba(4, 4, 5, 0)");
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(hoveredNode.x, hoveredNode.y, outerGlowR, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Stardust Motes
  const motionRate = 1 - 0.98 * freezeMix;
  for (let mi = 0; mi < abyssMotes.length; mi++) {
    const m = abyssMotes[mi];
    if (motionEnabled && motionRate > 0.005) {
      m.x += m.speed * 0.24 * dt * m.depth * motionRate;
      m.y -= m.speed * 0.19 * dt * m.depth * motionRate;
      if (m.x > 1.04) m.x = -0.04;
      if (m.y < -0.04) m.y = 1.04;
    }
    const wp = warpPointThroughGravity(m.x * vw, m.y * vh);
    let mx = wp.x;
    let my = wp.y;
    if (hoveredNode && activePull > 0.01 && !bhActive) {
      const gdx = hoveredNode.x - mx;
      const gdy = hoveredNode.y - my;
      const gd = Math.hypot(gdx, gdy);
      const minHoldR = (vw < 680 ? 52 : 66) + m.depth * 24;
      if (gd > minHoldR) {
        const pullExtra = Math.min(0.68, activePull * 0.56) * ((gd - minHoldR) / gd);
        mx += gdx * pullExtra;
        my += gdy * pullExtra;
      }
    }
    ctx.fillStyle = `rgba(245, 245, 247, ${Math.min(0.85, m.alpha * fa * (1 + activePull * 0.95)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(mx, my, m.r * (1 - sm * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Batched Diagonal Silver Silk Contours (2 stroke calls total)
  const lineSpacing = vw < 680 ? 80 : 68;
  const totalLines = Math.ceil((vw + tilt * 1.5) / lineSpacing) + 2;
  const slowShift = motionEnabled ? (fieldClock * 8.0) % lineSpacing : 0;
  const steps = isLowPower ? 12 : vw < 680 ? 14 : 18;
  const pullBoost = 1 + activePull * 1.35 + sm * 1.4;

  for (let pass = 0; pass < 2; pass++) {
    const wantMajor = pass === 0;
    ctx.strokeStyle = wantMajor
      ? `rgba(245, 245, 247, ${Math.min(0.48, 0.068 * fa * pullBoost).toFixed(3)})`
      : `rgba(245, 245, 247, ${Math.min(0.28, 0.024 * fa * pullBoost).toFixed(3)})`;
    ctx.lineWidth = wantMajor ? 1.05 : 0.65;
    ctx.beginPath();

    for (let i = -2; i < totalLines; i++) {
      const isMajor = ((i % 2) + 2) % 2 === 0;
      if (isMajor !== wantMajor) continue;
      const baseXBottom = i * lineSpacing - tilt * 0.45 + slowShift;

      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const py = vh * (1 - u);
        const px = baseXBottom + u * tilt;
        const wave = motionEnabled ? Math.sin(u * 4.2 + fieldClock * 0.6 + i * 0.55) * 8 : 0;
        let dispX = wave;
        let dispY = -wave * 0.45;

        if (mouseActive && !hoveredNode && sm < 0.05) {
          const dx = px - mouseX;
          const dy = py - mouseY;
          const d2 = dx * dx + dy * dy;
          if (d2 < 28000 && d2 > 1) {
            const d = Math.sqrt(d2);
            const tPull = 1 - d / 167;
            const f = tPull * tPull * 14;
            dispX += (dx / d) * f;
            dispY += (dy / d) * f;
          }
        }
        const wp = warpPointThroughGravity(px + dispX, py + dispY);
        if (s === 0) ctx.moveTo(wp.x, wp.y);
        else ctx.lineTo(wp.x, wp.y);
      }
    }
    ctx.stroke();
  }

  // 5. Condensing Rings & Gather Particles
  if (hoveredNode && activePull > 0.02 && sm < 0.2) {
    const baseSphereR = (vw < 680 ? 36 : 45) * 1.36;
    const outerSpan = Math.min(vw, vh);
    const startRadii = [outerSpan * 0.44, outerSpan * 0.31, outerSpan * 0.20];
    const settledRadii = [baseSphereR + 16, baseSphereR + 10, baseSphereR + 5];

    for (let rIdx = 0; rIdx < 3; rIdx++) {
      const ringR = startRadii[rIdx] * (1 - activePull) + settledRadii[rIdx] * activePull;
      const ringAlpha = (0.07 + 0.26 * activePull) * (1 - rIdx * 0.16);
      ctx.strokeStyle = `rgba(245, 245, 247, ${ringAlpha.toFixed(3)})`;
      ctx.lineWidth = rIdx === 2 ? 1.35 : 1.0;
      ctx.beginPath();
      ctx.arc(hoveredNode.x, hoveredNode.y, ringR, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.lineCap = "round";
    for (let gi = 0; gi < gatherParticles.length; gi++) {
      const gp = gatherParticles[gi];
      if (motionEnabled) {
        gp.angleOffset += gp.swirlVel * dt * (1 - 0.96 * freezeMix);
      }
      const ang = gp.baseAngle + gp.angleOffset;
      const startD = outerSpan * gp.outerDistFactor + 80;
      const endD = baseSphereR + gp.settledOffset;
      const curDist = startD * (1 - activePull) + endD * activePull;

      const px = hoveredNode.x + Math.cos(ang) * curDist;
      const py = hoveredNode.y + Math.sin(ang) * curDist;
      const tailLen = (1 - freezeMix) * 20 * activePull;
      const pAlpha = Math.min(0.95, gp.alpha * (0.35 + 0.75 * activePull));

      if (tailLen > 1.2) {
        const tailAng = ang - Math.sign(gp.swirlVel) * 0.08 * (1 - freezeMix);
        const tx = hoveredNode.x + Math.cos(tailAng) * (curDist + tailLen);
        const ty = hoveredNode.y + Math.sin(tailAng) * (curDist + tailLen);
        ctx.strokeStyle = `rgba(245, 245, 247, ${(pAlpha * 0.72).toFixed(3)})`;
        ctx.lineWidth = gp.size * 0.9;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.stroke();
      }

      ctx.fillStyle = `rgba(255, 255, 255, ${pAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, gp.size * (0.9 + 0.25 * activeCondense), 0, Math.PI * 2);
      ctx.fill();
    }

    // 5C. Continuous Inward-Absorbing Black-Hole Suction Rays ("efek nyerap saat cursor di dotsnya")!
    //     Streams luminous matter inward from wide across the viewport right into the dot's event-horizon rim,
    //     then condenses tighter onto the rim as the dot settles!
    const absorbSpan = 1 - 0.52 * freezeMix;
    const absorbSpeedRate = 1 - 0.65 * freezeMix;
    for (let ri = 0; ri < hoverSuctionRays.length; ri++) {
      const hr = hoverSuctionRays[ri];
      if (motionEnabled) {
        hr.dist -= hr.speed * dt * (0.45 + 0.85 * activePull) * absorbSpeedRate;
        hr.angle += hr.swirl * dt * (0.5 + 0.9 * activePull) * absorbSpeedRate;
        const maxR = baseSphereR + hr.maxDist * absorbSpan;
        if (hr.dist <= baseSphereR + 3 || hr.dist > maxR + 40) {
          hr.dist = baseSphereR + 42 + ((hr.maxDist * (0.45 + 0.55 * Math.random())) * absorbSpan);
        }
      }
      const rIn = Math.max(baseSphereR + 2, hr.dist);
      const streakLen = (14 + 26 * activePull) * (0.45 + 0.55 * absorbSpan);
      const rOut = rIn + streakLen;
      const a0 = hr.angle;
      const a1 = a0 - hr.swirl * 0.09 * absorbSpan;

      const xIn = hoveredNode.x + Math.cos(a0) * rIn;
      const yIn = hoveredNode.y + Math.sin(a0) * rIn;
      const xOut = hoveredNode.x + Math.cos(a1) * rOut;
      const yOut = hoveredNode.y + Math.sin(a1) * rOut;

      const distNorm = Math.min(1, Math.max(0, (rIn - baseSphereR) / (260 * absorbSpan + 30)));
      const rayAlpha = hr.alpha * activePull * (1 - distNorm * 0.72) * (0.65 + 0.35 * (1 - freezeMix));
      if (rayAlpha > 0.015) {
        ctx.strokeStyle = `rgba(245, 245, 247, ${Math.min(0.88, rayAlpha).toFixed(3)})`;
        ctx.lineWidth = hr.width;
        ctx.beginPath();
        ctx.moveTo(xOut, yOut);
        ctx.lineTo(xIn, yIn);
        ctx.stroke();
      }
    }
  }

  // 6. Opening Laser Slash
  if (slashAlpha > 0.01) {
    const xStart = vw * 0.5 - tilt * 0.5;
    const yStart = vh;
    const xEnd = xStart + tilt * slashProgress;
    const yEnd = vh * (1 - slashProgress);

    ctx.strokeStyle = `rgba(255, 255, 255, ${(slashAlpha * 0.28).toFixed(3)})`;
    ctx.lineWidth = 7.0;
    ctx.beginPath();
    ctx.moveTo(xStart, yStart);
    ctx.lineTo(xEnd, yEnd);
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 255, 255, ${slashAlpha.toFixed(3)})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(xStart, yStart);
    ctx.lineTo(xEnd, yEnd);
    ctx.stroke();
  }

  // 7. Active Black-Hole Collapse Core
  if (bhActive && bhSuckMix > 0.02) {
    const shrinkR = Math.max(4, 92 * (1 - bhSuckMix * 0.88));
    renderSignatureAura(ctx, bhAuraType, bhSx, bhSy, shrinkR, rawT * 3.0, Math.min(1, bhSuckMix * 1.4), 0.7);

    ctx.fillStyle = `rgba(255, 255, 255, ${(bhSuckMix * 0.96).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(bhSx, bhSy, 3 + (1 - bhSuckMix) * 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // 8. Constellation Threads
  if (threadAlpha > 0.01) {
    const ta = threadAlpha * (1 - sm * 0.35);
    for (let ei = 0; ei < 3; ei++) {
      const edge = edges[ei];
      const A = nodes[edge.a];
      const B = nodes[edge.b];
      let cpx = (A.x + B.x) * 0.5;
      let cpy = (A.y + B.y) * 0.5;

      if (hoveredNode && !bhActive) {
        cpx += (hoveredNode.x - cpx) * 0.72 * hoveredNode.pullWell;
        cpy += (hoveredNode.y - cpy) * 0.72 * hoveredNode.pullWell;
      }

      const isLit = hoveredNode && (hoveredNode === A || hoveredNode === B);
      ctx.strokeStyle = isLit ? `rgba(245, 245, 247, ${(0.36 * ta).toFixed(3)})` : `rgba(245, 245, 247, ${(0.085 * ta).toFixed(3)})`;
      ctx.lineWidth = isLit ? 1.25 : 0.75;
      ctx.beginPath();
      ctx.moveTo(A.x, A.y);
      ctx.quadraticCurveTo(cpx, cpy, B.x, B.y);
      ctx.stroke();

      if (motionEnabled) {
        if (isLit && freezeMix > 0.02) {
          const targetU = hoveredNode === B ? 0.96 : 0.04;
          edge.pulse += (targetU - edge.pulse) * (0.04 + 0.08 * freezeMix);
        } else {
          edge.pulse = (edge.pulse + (isLit ? 0.008 : 0.0018) * (1 - 0.96 * freezeMix)) % 1;
        }
        const u = edge.pulse;
        const inv = 1 - u;
        const bx = inv * inv * A.x + 2 * inv * u * cpx + u * u * B.x;
        const by = inv * inv * A.y + 2 * inv * u * cpy + u * u * B.y;
        ctx.fillStyle = isLit ? `rgba(255, 255, 255, ${(0.9 * ta).toFixed(3)})` : `rgba(245, 245, 247, ${(0.32 * ta).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx, by, isLit ? 2.3 : 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 9. Suction Streaks
  ctx.lineCap = "round";
  for (let i = suctionStreaks.length - 1; i >= 0; i--) {
    const st = suctionStreaks[i];
    const targetX = bhActive ? bhSx : hoveredNode ? hoveredNode.x : st.tx;
    const targetY = bhActive ? bhSy : hoveredNode ? hoveredNode.y : st.ty;
    st.angle += st.swirl * (bhActive ? 2.5 : 1.3);
    st.dist -= st.speed * (bhActive ? 2.6 : 1.25);

    const minR = bhActive ? 6 : 56;
    if (st.dist <= minR) {
      suctionStreaks.splice(i, 1);
      continue;
    }
    const x0 = targetX + Math.cos(st.angle) * st.dist;
    const y0 = targetY + Math.sin(st.angle) * st.dist;
    const x1 = targetX + Math.cos(st.angle - st.swirl * 2.4) * (st.dist + 24);
    const y1 = targetY + Math.sin(st.angle - st.swirl * 2.4) * (st.dist + 24);
    ctx.strokeStyle = `rgba(245, 245, 247, ${(st.alpha * 0.8).toFixed(3)})`;
    ctx.lineWidth = st.size;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x0, y0);
    ctx.stroke();
  }

  // 10. Orbiting Stardust & 3 Bespoke Dot Auras
  if (ignited && !bhActive) {
    for (let ni = 0; ni < 3; ni++) {
      const n = nodes[ni];
      if (n.introMix < 0.25) continue;
      const hoverOrbitR = 88 - 26 * n.settleMix;
      const baseOrbitR = 54 * (1 - n.charge) + hoverOrbitR * n.charge;
      const sparkAlpha = (0.2 + 0.58 * n.charge) * n.introMix;

      for (let oi = 0; oi < n.orbiters.length; oi++) {
        const ob = n.orbiters[oi];
        if (motionEnabled) {
          ob.angle += ob.speed * (1 + 1.4 * n.charge) * (1 - 0.96 * freezeMix);
        }
        const r = baseOrbitR + ob.radiusOffset * (1 - 0.55 * n.settleMix);
        const sx = n.x + Math.cos(ob.angle) * r;
        const sy = n.y + Math.sin(ob.angle) * r;
        ctx.fillStyle = `rgba(245, 245, 247, ${sparkAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, ob.size * (1 + 0.2 * n.settleMix), 0, Math.PI * 2);
        ctx.fill();
      }

      if (n.charge > 0.015) {
        const baseOrbR = vw < 680 ? 36 : 45;
        const orbRadius = baseOrbR * (1 + (vw < 680 ? 0.24 : 0.36) * n.charge);
        renderSignatureAura(ctx, n.auraType, n.x, n.y, orbRadius, auraClock, n.charge, n.settleMix);
      }
    }
  }

  // 11. Sparks & Ripples
  for (let i = sparks.length - 1; i >= 0; i--) {
    const sp = sparks[i];
    sp.x += sp.vx;
    sp.y += sp.vy;
    sp.vx *= 0.94;
    sp.vy *= 0.94;
    sp.alpha *= 0.92;
    if (sp.alpha < 0.02) {
      sparks.splice(i, 1);
      continue;
    }
    ctx.fillStyle = `rgba(245, 245, 255, ${sp.alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = ripples.length - 1; i >= 0; i--) {
    const rp = ripples[i];
    rp.r += (rp.maxR - rp.r) * 0.07;
    rp.alpha *= 0.935;
    if (rp.alpha < 0.01) {
      ripples.splice(i, 1);
      continue;
    }
    ctx.strokeStyle = `rgba(245, 245, 247, ${rp.alpha.toFixed(3)})`;
    ctx.lineWidth = rp.lw || 1.1;
    ctx.beginPath();
    ctx.arc(rp.x, rp.y, Math.max(1, rp.r), 0, Math.PI * 2);
    ctx.stroke();
  }
}

function ensureLoop() {
  if (!paused && !rafRunning && ctx) {
    rafRunning = true;
    prevNow = 0;
    self.requestAnimationFrame(render);
  }
}

self.onmessage = function (e) {
  const msg = e.data;
  if (!msg) return;

  if (msg.type === "state") {
    const s = msg.s;
    for (let i = 0; i < 3; i++) {
      const b = i * 6;
      const nd = nodes[i];
      nd.x = s[b];
      nd.y = s[b + 1];
      nd.introMix = s[b + 2];
      nd.charge = s[b + 3];
      nd.pullWell = s[b + 4];
      nd.settleMix = s[b + 5];
    }
    hoveredIdx = s[18];
    mouseX = s[19];
    mouseY = s[20];
    mouseActive = s[21] > 0.5;
    fieldAlpha = s[22];
    threadAlpha = s[23];
    ignited = s[24] > 0.5;
    slashProgress = s[25];
    slashAlpha = s[26];
    bhActive = s[27] > 0.5;
    bhSuckMix = s[28];
    bhSx = s[29];
    bhSy = s[30];
    bhAuraType = AURA_TYPES[s[31]] || "hud";
    return;
  }

  if (msg.type === "init") {
    canvas = msg.canvas;
    vw = msg.vw;
    vh = msg.vh;
    dpr = msg.dpr;
    isLowPower = Boolean(msg.isLowPower);
    motionEnabled = Boolean(msg.motionEnabled);
    ctx = canvas.getContext("2d", { alpha: true });
    initParticles();
    applyCanvasSize();
    ensureLoop();
  } else if (msg.type === "resize") {
    vw = msg.vw;
    vh = msg.vh;
    dpr = msg.dpr;
    applyCanvasSize();
  } else if (msg.type === "pause") {
    paused = Boolean(msg.paused);
    if (!paused) ensureLoop();
  } else if (msg.type === "motion") {
    motionEnabled = Boolean(msg.enabled);
  } else if (msg.type === "fx") {
    if (msg.kind === "resetGather") {
      for (let i = 0; i < gatherParticles.length; i++) gatherParticles[i].angleOffset = 0;
    } else if (msg.kind === "clearSuction") {
      suctionStreaks.length = 0;
    } else if (msg.kind === "ripple") {
      ripples.push({ x: msg.x, y: msg.y, r: msg.r, maxR: msg.maxR, alpha: msg.alpha, lw: msg.lw });
    } else if (msg.kind === "sparks" && motionEnabled) {
      for (let i = 0; i < msg.count; i++) {
        const ang = (i / msg.count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        const spd = (1.3 + Math.random() * 2.8) * msg.speedMul;
        sparks.push({ x: msg.x, y: msg.y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 1.1 + Math.random() * 1.8, alpha: 0.88 });
      }
    } else if (msg.kind === "suction" && motionEnabled && suctionStreaks.length <= 72) {
      for (let i = 0; i < msg.count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = msg.radiusSpan * 0.45 + Math.random() * (msg.radiusSpan * 0.75);
        suctionStreaks.push({
          tx: msg.tx,
          ty: msg.ty,
          angle: ang,
          dist,
          speed: 4.5 + Math.random() * 5.5,
          swirl: (Math.random() > 0.5 ? 1 : -1) * (0.025 + Math.random() * 0.035),
          size: 1.0 + Math.random() * 1.5,
          alpha: 0.5 + Math.random() * 0.45
        });
      }
    }
  }
};
