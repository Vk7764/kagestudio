import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sliders,
  Volume2,
  VolumeX,
  Download,
  Video,
  Eye,
  EyeOff,
  Code2,
  Copy,
  Check,
  Sparkles,
  RotateCcw,
  Play,
  Pause
} from 'lucide-react';

/**
 * ============================================================================
 * KAGESTUDIO — EDITORIAL THEMES & VISUAL MODES CONFIGURATION
 * Inspired by Teenage Engineering, Dia Studio, and Swiss Brutalist Motion
 * ============================================================================
 */
const EDITORIAL_THEMES = [
  {
    id: 'obsidian-crimson',
    name: 'Obsidian & Crimson',
    bg: '#050505',
    surface: '#0E0E0E',
    fg: '#F4F4F0',
    muted: 'rgba(244, 244, 240, 0.54)',
    hairline: 'rgba(244, 244, 240, 0.16)',
    accent: '#DC2626',
    accentContrast: '#F4F4F0',
    swatch: ['#050505', '#F4F4F0', '#DC2626'],
    inverted: false
  },
  {
    id: 'swiss-paper',
    name: 'Swiss Paper & Vermilion',
    bg: '#F2F0E8',
    surface: '#E6E3D8',
    fg: '#0A0A0A',
    muted: 'rgba(10, 10, 10, 0.56)',
    hairline: 'rgba(10, 10, 10, 0.18)',
    accent: '#E11D48',
    accentContrast: '#F2F0E8',
    swatch: ['#F2F0E8', '#0A0A0A', '#E11D48'],
    inverted: true
  },
  {
    id: 'acid-industrial',
    name: 'Acid Industrial',
    bg: '#070807',
    surface: '#111311',
    fg: '#E5E7EB',
    muted: 'rgba(229, 231, 235, 0.54)',
    hairline: 'rgba(229, 231, 235, 0.16)',
    accent: '#CCFF00',
    accentContrast: '#070807',
    swatch: ['#070807', '#E5E7EB', '#CCFF00'],
    inverted: false
  },
  {
    id: 'monochrome-silver',
    name: 'Monochrome Silver',
    bg: '#000000',
    surface: '#0D0D0F',
    fg: '#FFFFFF',
    muted: 'rgba(255, 255, 255, 0.52)',
    hairline: 'rgba(255, 255, 255, 0.18)',
    accent: '#52525B',
    accentContrast: '#FFFFFF',
    swatch: ['#000000', '#FFFFFF', '#52525B'],
    inverted: false
  }
];

const VISUAL_MODES = [
  { id: 'kinetic-type', label: 'Kinetic Type Warp', code: '01' },
  { id: 'halftone-matrix', label: 'Halftone Matrix', code: '02' },
  { id: 'brutalist-grid', label: 'Brutalist Grid', code: '03' },
  { id: 'oscilloscope', label: 'Oscilloscope', code: '04' }
];

const FONT_STACKS = {
  display: 'Impact, "Arial Narrow", "Helvetica Neue", Arial, sans-serif',
  editorial: '"Helvetica Neue", Helvetica, Arial, sans-serif',
  mono: '"Courier New", Courier, monospace'
};

/**
 * ============================================================================
 * OFFSCREEN 35MM FILM-GRAIN TEXTURE GENERATOR (RUNS ONCE ON MOUNT)
 * ============================================================================
 */
function createFilmGrainPattern(size = 256) {
  const offscreen = document.createElement('canvas');
  offscreen.width = size;
  offscreen.height = size;
  const ctx = offscreen.getContext('2d');
  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;

  // Deterministic PRNG for organic silver-halide grain clumping
  let seed = 9021042;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const lum = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) {
    lum[i] = (nextRand() + nextRand() + nextRand()) / 3;
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const right = y * size + ((x + 1) % size);
      const down = ((y + 1) % size) * size + x;
      const val = lum[idx] * 0.65 + lum[right] * 0.2 + lum[down] * 0.15;
      const contrasted = Math.max(0, Math.min(255, (val - 0.5) * 320 + 128));
      const p = idx * 4;
      data[p] = contrasted;
      data[p + 1] = contrasted;
      data[p + 2] = contrasted;
      data[p + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const tempCtx = document.createElement('canvas').getContext('2d');
  return tempCtx ? tempCtx.createPattern(offscreen, 'repeat') : null;
}

/**
 * ============================================================================
 * TYPOGRAPHY & GEOMETRIC HELPER FUNCTIONS
 * ============================================================================
 */
function drawTrackedText(ctx, text, x, y, tracking = 0, align = 'center', strokeOnly = false) {
  if (!text) return;
  const chars = String(text).split('');
  let totalWidth = 0;
  const widths = chars.map((ch) => {
    const w = ctx.measureText(ch).width;
    totalWidth += w;
    return w;
  });
  totalWidth += tracking * Math.max(0, chars.length - 1);

  let cursorX = x;
  if (align === 'center') cursorX = x - totalWidth / 2;
  else if (align === 'right') cursorX = x - totalWidth;

  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    if (strokeOnly) {
      ctx.strokeText(chars[i], cursorX, y);
    } else {
      ctx.fillText(chars[i], cursorX, y);
    }
    cursorX += widths[i] + tracking;
  }
  ctx.textAlign = prevAlign;
}

function fitFontToWidth(ctx, text, maxWidth, baseSize, minSize = 18, weight = '900') {
  let size = baseSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${FONT_STACKS.display}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return size;
}

/**
 * Computes combined ripple impulse at point (px, py) from active click shockwaves
 */
function sampleShockwaves(ripples, px, py, now, maxRadius) {
  let radialDisplacement = 0;
  let accentHighlight = 0;

  for (let i = 0; i < ripples.length; i++) {
    const r = ripples[i];
    const age = now - r.birth;
    if (age < 0 || age > 1.8) continue;
    const waveRadius = age * maxRadius * 0.72;
    const bandWidth = maxRadius * 0.14;
    const dist = Math.hypot(px - r.x, py - r.y);
    const delta = Math.abs(dist - waveRadius);
    if (delta < bandWidth) {
      const envelope = (1 - delta / bandWidth) * Math.pow(1 - age / 1.8, 1.4) * r.strength;
      radialDisplacement += envelope;
      accentHighlight = Math.max(accentHighlight, envelope);
    }
  }

  return { radialDisplacement, accentHighlight };
}

/**
 * ============================================================================
 * MODE 1: KINETIC TYPE WARP (SPRING-PHYSICS GLYPHS & CHROMATIC SHEAR)
 * ============================================================================
 */
function renderKineticTypeWarp(ctx, w, h, config, theme, physics, audio) {
  const { headline, subLabel, warpIntensity } = config;
  const { time, mx, my, vx, vy, isHovering, ripples, glyphSprings } = physics;
  const warpNorm = warpIntensity / 100;
  const pad = Math.min(w, h) * 0.055;

  // Architectural outer hairline frame & Swiss registration crosshairs
  ctx.save();
  ctx.strokeStyle = theme.hairline;
  ctx.lineWidth = 1;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  // Top editorial telemetry strip
  ctx.fillStyle = theme.muted;
  ctx.font = `700 ${Math.max(10, Math.round(Math.min(w, h) * 0.016))}px ${FONT_STACKS.mono}`;
  drawTrackedText(ctx, 'KAGESTUDIO // TYPE PHYSICS', pad + 14, pad + 22, 2, 'left');
  drawTrackedText(
    ctx,
    `WARP ${Math.round(warpIntensity)}% • ${Math.round(config.bpm)} BPM`,
    w - pad - 14,
    pad + 22,
    2,
    'right'
  );

  // Build 5 monumental stacked kinetic typography rows
  const cleanHeadline = (headline || 'KAGE STUDIO').toUpperCase();
  const cleanSub = (subLabel || 'OPTICAL KINETIC LAB // 02').toUpperCase();
  const rows = [
    { text: cleanHeadline, style: 'solid', scale: 1.0 },
    { text: cleanHeadline, style: 'outline', scale: 1.0 },
    { text: cleanHeadline, style: 'accent-band', scale: 0.96 },
    { text: cleanHeadline, style: 'solid', scale: 1.0 },
    { text: cleanHeadline, style: 'outline', scale: 1.0 }
  ];

  const stackTop = h * 0.16;
  const stackBottom = h * 0.84;
  const rowHeight = (stackBottom - stackTop) / rows.length;
  const baseFontSize = fitFontToWidth(
    ctx,
    cleanHeadline,
    w * 0.82,
    Math.round(rowHeight * 0.86),
    24
  );

  const speedMag = Math.hypot(vx, vy);
  const shearAmount = Math.max(-0.45, Math.min(0.45, (vx / Math.max(w, 400)) * 2.4 * warpNorm));
  const chromaSplit = Math.min(26, (speedMag * 0.032 + audio.bass * 18) * (0.3 + warpNorm));

  rows.forEach((row, rIdx) => {
    const centerY = stackTop + rowHeight * (rIdx + 0.5);
    const wavePhase = time * (config.bpm / 60) * Math.PI + rIdx * 0.85;
    const rowWaveX =
      Math.sin(wavePhase) * (14 * warpNorm + audio.bass * 24) * (rIdx % 2 === 0 ? 1 : -1);

    // Optional solid accent banner strip on middle row
    if (row.style === 'accent-band') {
      const bandH = rowHeight * 0.82;
      ctx.fillStyle = theme.accent;
      ctx.fillRect(pad + 1, centerY - bandH / 2, w - (pad + 1) * 2, bandH);
    }

    const fontSize = Math.round(baseFontSize * row.scale);
    ctx.font = `900 ${fontSize}px ${FONT_STACKS.display}`;
    const chars = row.text.split('');
    const tracking = Math.max(2, fontSize * 0.045);
    const charWidths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW =
      charWidths.reduce((acc, cw) => acc + cw, 0) + tracking * Math.max(0, chars.length - 1);

    let cursorX = w * 0.5 - totalW / 2 + rowWaveX;

    chars.forEach((ch, cIdx) => {
      const cw = charWidths[cIdx];
      const homeX = cursorX + cw / 2;
      const homeY = centerY + fontSize * 0.34;
      const springKey = `${rIdx}-${cIdx}`;

      let sp = glyphSprings.get(springKey);
      if (!sp) {
        sp = { dx: 0, dy: 0, vx: 0, vy: 0 };
        glyphSprings.set(springKey, sp);
      }

      // Compute target displacement from mouse cursor repulsion + shockwaves
      let targetDx = 0;
      let targetDy = 0;
      const influenceRadius = Math.min(w, h) * (0.28 + warpNorm * 0.22);

      if (isHovering && warpNorm > 0.01) {
        const dxMouse = homeX - mx;
        const dyMouse = homeY - my;
        const dist = Math.hypot(dxMouse, dyMouse);
        if (dist < influenceRadius && dist > 0.001) {
          const falloff = Math.pow(1 - dist / influenceRadius, 2);
          const pushForce = falloff * (55 + warpNorm * 95);
          targetDx += (dxMouse / dist) * pushForce + vx * falloff * 0.14;
          targetDy += (dyMouse / dist) * pushForce * 0.65 + vy * falloff * 0.1;
        }
      }

      // Click shockwaves push glyphs outward radially
      const shock = sampleShockwaves(ripples, homeX, homeY, time, Math.max(w, h));
      if (shock.radialDisplacement > 0.001) {
        const lastRipple = ripples[ripples.length - 1];
        if (lastRipple) {
          const ang = Math.atan2(homeY - lastRipple.y, homeX - lastRipple.x);
          targetDx += Math.cos(ang) * shock.radialDisplacement * 48;
          targetDy += Math.sin(ang) * shock.radialDisplacement * 36;
        }
      }

      // Integrate critically-damped spring physics
      const stiffness = 0.16;
      const damping = 0.74;
      sp.vx = (sp.vx + (targetDx - sp.dx) * stiffness) * damping;
      sp.vy = (sp.vy + (targetDy - sp.dy) * stiffness) * damping;
      sp.dx += sp.vx;
      sp.dy += sp.vy;

      const drawX = homeX + sp.dx;
      const drawY = homeY + sp.dy;
      const glyphDisp = Math.hypot(sp.dx, sp.dy);

      ctx.save();
      ctx.translate(drawX, drawY);
      // Kinetic horizontal shear driven by cursor velocity & local glyph spring velocity
      const localShear = shearAmount + (sp.vx / Math.max(fontSize, 24)) * 0.35;
      ctx.transform(1, 0, localShear, 1, 0, 0);
      ctx.textAlign = 'center';

      // Chromatic split ghost pass when cursor moves fast, shockwave hits, or bass kicks
      if (chromaSplit > 1.5 || glyphDisp > 4 || shock.accentHighlight > 0.1) {
        const splitX = chromaSplit * 0.65 + sp.dx * 0.18;
        ctx.fillStyle = row.style === 'accent-band' ? theme.bg : theme.accent;
        ctx.globalAlpha = 0.75;
        ctx.fillText(ch, splitX, 0);
        ctx.globalAlpha = 1;
      }

      // Main glyph render
      if (row.style === 'outline') {
        ctx.strokeStyle = shock.accentHighlight > 0.25 ? theme.accent : theme.fg;
        ctx.lineWidth = Math.max(1.4, fontSize * 0.022);
        ctx.strokeText(ch, 0, 0);
      } else if (row.style === 'accent-band') {
        ctx.fillStyle = theme.accentContrast;
        ctx.fillText(ch, 0, 0);
      } else {
        ctx.fillStyle = theme.fg;
        ctx.fillText(ch, 0, 0);
      }

      ctx.restore();
      cursorX += cw + tracking;
    });

    // Subtle hairline separator between rows
    if (rIdx < rows.length - 1 && row.style !== 'accent-band' && rows[rIdx + 1].style !== 'accent-band') {
      ctx.strokeStyle = theme.hairline;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad + 14, stackTop + rowHeight * (rIdx + 1));
      ctx.lineTo(w - pad - 14, stackTop + rowHeight * (rIdx + 1));
      ctx.stroke();
    }
  });

  // Bottom brutalist sub-label & coordinate bar
  ctx.fillStyle = theme.accent;
  ctx.fillRect(pad + 14, h - pad - 28, 8, 8);
  ctx.fillStyle = theme.fg;
  ctx.font = `700 ${Math.max(11, Math.round(Math.min(w, h) * 0.018))}px ${FONT_STACKS.mono}`;
  drawTrackedText(ctx, cleanSub, pad + 30, h - pad - 20, 2.5, 'left');

  ctx.fillStyle = theme.muted;
  drawTrackedText(
    ctx,
    `X:${Math.round(mx)} Y:${Math.round(my)}`,
    w - pad - 14,
    h - pad - 20,
    2,
    'right'
  );

  ctx.restore();
}

/**
 * ============================================================================
 * MODE 2: HALFTONE MATRIX (OPTICAL DOT-MATRIX, CROSSHAIRS & SHOCKWAVE FIELD)
 * ============================================================================
 */
function renderHalftoneMatrix(ctx, w, h, config, theme, physics, audio) {
  const { headline, subLabel, warpIntensity } = config;
  const { time, mx, my, isHovering, ripples } = physics;
  const warpNorm = warpIntensity / 100;
  const pad = Math.min(w, h) * 0.05;

  ctx.save();
  ctx.strokeStyle = theme.hairline;
  ctx.lineWidth = 1;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  // Compute dense uniform optical grid spacing
  const targetSpacing = Math.max(18, Math.round(Math.min(w, h) / 28));
  const innerW = w - pad * 2.6;
  const innerH = h - pad * 2.6;
  const cols = Math.max(12, Math.floor(innerW / targetSpacing));
  const rows = Math.max(12, Math.floor(innerH / targetSpacing));
  const stepX = innerW / (cols - 1);
  const stepY = innerH / (rows - 1);
  const startX = (w - innerW) / 2;
  const startY = (h - innerH) / 2;
  const maxDotR = Math.min(stepX, stepY) * 0.44;
  const centerX = w * 0.5;
  const centerY = h * 0.5;
  const maxStageDist = Math.hypot(centerX, centerY);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const gx = startX + c * stepX;
      const gy = startY + r * stepY;

      const distCenter = Math.hypot(gx - centerX, gy - centerY);
      const normCenter = distCenter / maxStageDist;

      // Base harmonic wave breathing + live audio bass ripple from center
      const wave =
        Math.sin(distCenter * 0.025 - time * (config.bpm / 30)) * 0.5 +
        Math.cos((c - r) * 0.35 + time * 1.6) * 0.5;
      const audioBoost =
        audio.bass * Math.max(0, 1 - Math.abs(normCenter - 0.38) * 2.6) * 0.95 +
        audio.mid * 0.25;

      let scale = 0.24 + (wave * 0.5 + 0.5) * 0.32 * (0.4 + warpNorm) + audioBoost;
      let angle = wave * 0.6 + time * 0.4;
      let isAccent = false;

      // Mouse optical lens / gravitational distortion
      if (isHovering) {
        const dx = gx - mx;
        const dy = gy - my;
        const dMouse = Math.hypot(dx, dy);
        const lensR = Math.min(w, h) * (0.24 + warpNorm * 0.24);
        if (dMouse < lensR) {
          const lensFactor = Math.pow(1 - dMouse / lensR, 1.7);
          scale += lensFactor * (0.72 + warpNorm * 0.45);
          angle = Math.atan2(dy, dx);
          if (lensFactor > 0.52) isAccent = true;
        }
      }

      // Click shockwave ring energy
      const shock = sampleShockwaves(ripples, gx, gy, time, Math.max(w, h));
      if (shock.radialDisplacement > 0.01) {
        scale += shock.radialDisplacement * 0.85;
        angle += shock.radialDisplacement * Math.PI;
        if (shock.accentHighlight > 0.22) isAccent = true;
      }

      const clampedScale = Math.max(0.08, Math.min(1.18, scale));
      const radius = maxDotR * clampedScale;

      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(angle);

      // Alternate geometric primitives by grid parity for Swiss optical texture
      const parity = (r + c) % 4;
      if (isAccent) {
        ctx.fillStyle = theme.accent;
        ctx.strokeStyle = theme.accent;
      } else {
        ctx.fillStyle = theme.fg;
        ctx.strokeStyle = theme.muted;
      }

      if (parity === 0 && clampedScale > 0.68) {
        // Rotating architectural micro-bar
        const barLen = radius * 2.1;
        const barThick = Math.max(1.6, radius * 0.42);
        ctx.fillRect(-barLen / 2, -barThick / 2, barLen, barThick);
      } else if (parity === 2 && clampedScale < 0.48) {
        // Precision crosshair (+)
        const arm = Math.max(2.5, radius * 1.4);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-arm, 0);
        ctx.lineTo(arm, 0);
        ctx.moveTo(0, -arm);
        ctx.lineTo(0, arm);
        ctx.stroke();
      } else {
        // Razor-sharp optical halftone dot
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1.2, radius), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  // Central Brutalist Typographic Lockup Plate (crisp legibility over optical matrix)
  const cleanHeadline = (headline || 'KAGE STUDIO').toUpperCase();
  const cleanSub = (subLabel || 'OPTICAL KINETIC LAB // 02').toUpperCase();
  const plateW = Math.min(w * 0.78, Math.max(w * 0.46, cleanHeadline.length * Math.min(w, h) * 0.044));
  const plateH = Math.min(h * 0.28, Math.max(115, Math.min(w, h) * 0.23));
  const plateX = centerX - plateW / 2;
  const plateY = centerY - plateH / 2;

  ctx.fillStyle = theme.bg;
  ctx.fillRect(plateX, plateY, plateW, plateH);
  ctx.strokeStyle = theme.fg;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(plateX, plateY, plateW, plateH);

  // Selective accent corner tag on plate
  ctx.fillStyle = theme.accent;
  ctx.fillRect(plateX, plateY, 12, plateH);

  const hlSize = fitFontToWidth(
    ctx,
    cleanHeadline,
    plateW * 0.84,
    Math.round(plateH * 0.46),
    20
  );
  ctx.fillStyle = theme.fg;
  ctx.font = `900 ${hlSize}px ${FONT_STACKS.display}`;
  drawTrackedText(ctx, cleanHeadline, centerX + 6, centerY + hlSize * 0.14, 3, 'center');

  ctx.fillStyle = theme.accent;
  ctx.font = `700 ${Math.max(10, Math.round(plateH * 0.1))}px ${FONT_STACKS.mono}`;
  drawTrackedText(ctx, cleanSub, centerX + 6, plateY + plateH * 0.82, 2.2, 'center');

  ctx.restore();
}

/**
 * ============================================================================
 * MODE 3: BRUTALIST GRID (SWISS EDITORIAL, MARQUEE BANDS & CLICK-TO-INVERT)
 * ============================================================================
 */
function renderBrutalistGrid(ctx, w, h, config, theme, physics, audio) {
  const { headline, subLabel, warpIntensity, bpm } = config;
  const { time, mx, my, vx, ripples, gridInverted } = physics;
  const warpNorm = warpIntensity / 100;
  const pad = Math.min(w, h) * 0.045;

  // Click-to-invert brutalist polarity swap
  const baseBg = gridInverted ? theme.fg : theme.bg;
  const baseFg = gridInverted ? theme.bg : theme.fg;
  const baseHairline = gridInverted
    ? theme.inverted
      ? 'rgba(242,240,232,0.22)'
      : 'rgba(5,5,5,0.22)'
    : theme.hairline;

  ctx.save();
  ctx.fillStyle = baseBg;
  ctx.fillRect(0, 0, w, h);

  const gridX = pad;
  const gridY = pad;
  const gridW = w - pad * 2;
  const gridH = h - pad * 2;

  // Modular Swiss grid proportions
  const marqueeH = Math.max(32, gridH * 0.075);
  const splitX = gridX + gridW * 0.62;
  const midY = gridY + marqueeH + (gridH - marqueeH * 2) * 0.56;

  // Outer structural border
  ctx.strokeStyle = baseFg;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(gridX, gridY, gridW, gridH);

  // Helper for infinite kinetic marquee band
  const drawMarqueeBand = (y, bandH, text, direction = 1, invertedBand = false) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(gridX, y, gridW, bandH);
    ctx.clip();

    if (invertedBand) {
      ctx.fillStyle = theme.accent;
      ctx.fillRect(gridX, y, gridW, bandH);
    }

    const fontSize = Math.round(bandH * 0.56);
    ctx.font = `900 ${fontSize}px ${FONT_STACKS.display}`;
    const unitText = `${text}  ///  `;
    const unitW = ctx.measureText(unitText).width;
    const speed = (65 + bpm * 0.65 + Math.abs(vx) * 0.35 + audio.bass * 120) * (0.4 + warpNorm);
    const offset = ((time * speed * direction) % unitW + unitW) % unitW;

    ctx.fillStyle = invertedBand ? theme.accentContrast : baseFg;
    let drawX = gridX - offset;
    while (drawX < gridX + gridW + unitW) {
      ctx.fillText(unitText, drawX, y + bandH * 0.72);
      drawX += unitW;
    }
    ctx.restore();

    ctx.strokeStyle = baseFg;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(gridX, y, gridW, bandH);
  };

  const cleanHeadline = (headline || 'KAGE STUDIO').toUpperCase();
  const cleanSub = (subLabel || 'OPTICAL KINETIC LAB // 02').toUpperCase();

  // Top & Bottom opposing kinetic marquees
  drawMarqueeBand(gridY, marqueeH, `${cleanHeadline} • ${cleanSub}`, 1, false);
  drawMarqueeBand(
    gridY + gridH - marqueeH,
    marqueeH,
    `SWISS BRUTALIST SYSTEM • CLICK CANVAS TO INVERT POLARITY`,
    -1,
    true
  );

  // Structural internal grid dividers
  ctx.strokeStyle = baseHairline;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(splitX, gridY + marqueeH);
  ctx.lineTo(splitX, gridY + gridH - marqueeH);
  ctx.moveTo(gridX, midY);
  ctx.lineTo(gridX + gridW, midY);
  ctx.stroke();

  // Cell 1 (Top-Left): Monumental Brutalist Headline & Sub-Label
  const c1X = gridX + 20;
  const c1Y = gridY + marqueeH + 24;
  const c1W = splitX - gridX - 40;
  const c1H = midY - (gridY + marqueeH) - 48;

  ctx.fillStyle = theme.accent;
  ctx.font = `700 ${Math.max(10, Math.round(Math.min(w, h) * 0.015))}px ${FONT_STACKS.mono}`;
  drawTrackedText(ctx, 'MODULE 01 // TYPOGRAPHIC CORE', c1X, c1Y + 12, 2, 'left');

  const bigSize = fitFontToWidth(ctx, cleanHeadline, c1W, Math.round(c1H * 0.44), 24);
  ctx.fillStyle = baseFg;
  ctx.font = `900 ${bigSize}px ${FONT_STACKS.display}`;
  drawTrackedText(ctx, cleanHeadline, c1X, c1Y + c1H * 0.56, 2, 'left');

  ctx.fillStyle = baseFg;
  ctx.globalAlpha = 0.72;
  ctx.font = `700 ${Math.max(11, Math.round(Math.min(w, h) * 0.017))}px ${FONT_STACKS.mono}`;
  drawTrackedText(ctx, cleanSub, c1X, c1Y + c1H * 0.84, 1.8, 'left');
  ctx.globalAlpha = 1;

  // Cell 2 (Top-Right): Rotating Architectural Wireframe Octagon & Radar Reticle
  const c2CX = splitX + (gridX + gridW - splitX) / 2;
  const c2CY = gridY + marqueeH + (midY - (gridY + marqueeH)) / 2;
  const maxR = Math.min(gridX + gridW - splitX, midY - (gridY + marqueeH)) * 0.38;

  ctx.save();
  ctx.translate(c2CX, c2CY);
  const mouseTilt = ((mx - c2CX) / Math.max(w, 300)) * 1.4;
  const rot = time * (0.45 + warpNorm * 0.7) + mouseTilt;

  // Outer concentric technical rings
  [1.0, 0.74, 0.48].forEach((scale, idx) => {
    ctx.save();
    ctx.rotate(idx % 2 === 0 ? rot : -rot * 1.3);
    ctx.strokeStyle = idx === 1 ? theme.accent : baseFg;
    ctx.lineWidth = idx === 1 ? 2 : 1.2;
    ctx.beginPath();
    const sides = idx === 0 ? 8 : idx === 1 ? 6 : 4;
    const pulseR = maxR * scale * (1 + audio.bass * 0.14);
    for (let s = 0; s < sides; s++) {
      const a = (Math.PI * 2 * s) / sides;
      const px = Math.cos(a) * pulseR;
      const py = Math.sin(a) * pulseR;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  });

  // Crosshair axes
  ctx.strokeStyle = baseHairline;
  ctx.beginPath();
  ctx.moveTo(-maxR * 1.15, 0);
  ctx.lineTo(maxR * 1.15, 0);
  ctx.moveTo(0, -maxR * 1.15);
  ctx.lineTo(0, maxR * 1.15);
  ctx.stroke();
  ctx.restore();

  // Cell 3 (Bottom-Left): Live Coordinate & Frequency Telemetry Matrix
  const c3X = gridX + 20;
  const c3Y = midY + 24;
  const c3H = gridY + gridH - marqueeH - midY - 36;
  const dominantFreq = Math.round(55 + audio.bass * 180 + (my / Math.max(h, 1)) * 420);

  const telemetry = [
    { k: 'CURSOR VECTOR', v: `X:${String(Math.round(mx)).padStart(4, '0')}  Y:${String(Math.round(my)).padStart(4, '0')}` },
    { k: 'TEMPO / CLOCK', v: `${bpm} BPM // ${(time % 60).toFixed(2)}S` },
    { k: 'SPECTRAL PEAK', v: `${dominantFreq} HZ // GAIN ${Math.round((0.4 + audio.bass) * 100)}%` },
    { k: 'POLARITY STATE', v: gridInverted ? 'INVERTED [01]' : 'STANDARD [00]' }
  ];

  telemetry.forEach((row, idx) => {
    const ry = c3Y + (c3H / telemetry.length) * (idx + 0.65);
    ctx.fillStyle = theme.accent;
    ctx.font = `700 ${Math.max(10, Math.round(Math.min(w, h) * 0.014))}px ${FONT_STACKS.mono}`;
    drawTrackedText(ctx, row.k, c3X, ry, 1.8, 'left');

    ctx.fillStyle = baseFg;
    drawTrackedText(ctx, row.v, splitX - 20, ry, 1.5, 'right');
  });

  // Cell 4 (Bottom-Right): 16-Bar Live Audio & Kinetic Step Matrix
  const c4X = splitX + 18;
  const c4Y = midY + 20;
  const c4W = gridX + gridW - splitX - 36;
  const c4H = gridY + gridH - marqueeH - midY - 40;
  const bars = 16;
  const barStep = c4W / bars;
  const barW = Math.max(3, barStep * 0.58);

  for (let b = 0; b < bars; b++) {
    const phase = time * (bpm / 15) + b * 0.55;
    const val =
      0.2 +
      (Math.sin(phase) * 0.5 + 0.5) * 0.55 * (0.4 + warpNorm) +
      audio.bass * (b % 4 === 0 ? 0.55 : 0.25);
    const clamped = Math.min(1, val);
    const bh = Math.max(6, c4H * clamped);

    ctx.fillStyle = b % 4 === 0 ? theme.accent : baseFg;
    ctx.fillRect(c4X + b * barStep, c4Y + c4H - bh, barW, bh);
  }

  // Render active click shockwave rings over grid
  ripples.forEach((r) => {
    const age = time - r.birth;
    if (age >= 0 && age <= 1.6) {
      const radius = age * Math.max(w, h) * 0.65;
      ctx.save();
      ctx.strokeStyle = theme.accent;
      ctx.globalAlpha = (1 - age / 1.6) * 0.85;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  });

  ctx.restore();
}

/**
 * ============================================================================
 * MODE 4: OSCILLOSCOPE (32-LAYER 3D-PROJECTED PARAMETRIC WAVE SCULPTURE)
 * Inspired by Joy Division / Teenage Engineering OP-1 Vector Displays
 * ============================================================================
 */
function renderOscilloscope(ctx, w, h, config, theme, physics, audio) {
  const { headline, subLabel, warpIntensity, bpm } = config;
  const { time, mx, my, isHovering, ripples, freqBins } = physics;
  const warpNorm = warpIntensity / 100;
  const pad = Math.min(w, h) * 0.05;

  ctx.save();
  ctx.strokeStyle = theme.hairline;
  ctx.lineWidth = 1;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  // Top OP-1 style hardware header bar
  const cleanHeadline = (headline || 'KAGE STUDIO').toUpperCase();
  const cleanSub = (subLabel || 'OPTICAL KINETIC LAB // 02').toUpperCase();

  ctx.fillStyle = theme.fg;
  ctx.font = `900 ${Math.max(18, Math.round(Math.min(w, h) * 0.042))}px ${FONT_STACKS.display}`;
  drawTrackedText(ctx, cleanHeadline, pad + 18, pad + Math.min(w, h) * 0.055, 3, 'left');

  ctx.fillStyle = theme.accent;
  ctx.font = `700 ${Math.max(10, Math.round(Math.min(w, h) * 0.015))}px ${FONT_STACKS.mono}`;
  drawTrackedText(ctx, `OSC-32 // ${bpm} BPM`, w - pad - 18, pad + Math.min(w, h) * 0.048, 2, 'right');

  // 32 Perspective-Projected Frequency Scanlines
  const numLines = 32;
  const samples = 96;
  const topY = h * 0.23;
  const bottomY = h * 0.83;
  const maxPeakHeight = (bottomY - topY) * (0.28 + warpNorm * 0.24);

  for (let lineIdx = 0; lineIdx < numLines; lineIdx++) {
    // depth 0 = far back, 1 = front foreground
    const depth = lineIdx / (numLines - 1);
    const perspScale = 0.56 + depth * 0.44;
    const baseY = topY + Math.pow(depth, 1.08) * (bottomY - topY);
    const lineSpanW = (w - pad * 2.8) * perspScale;
    const leftX = w * 0.5 - lineSpanW / 2;

    ctx.beginPath();
    ctx.moveTo(leftX, baseY + 40);
    ctx.lineTo(leftX, baseY);

    let maxLineElevation = 0;

    for (let s = 0; s <= samples; s++) {
      const u = s / samples; // 0 .. 1 across scanline
      const x = leftX + u * lineSpanW;

      // Bell-curve central ridge envelope (classic Joy Division / OP-1 topography)
      const centerEnv = Math.pow(Math.sin(u * Math.PI), 2.1);

      // Sample real Web Audio FFT bin if active, combined with parametric harmonic oscillators
      const binIdx = Math.min(freqBins.length - 1, Math.floor(u * freqBins.length * 0.65));
      const fftVal = (freqBins[binIdx] || 0) / 255;

      const harmonic1 = Math.sin(u * 14.0 - time * (bpm / 24) + lineIdx * 0.42);
      const harmonic2 = Math.cos(u * 29.0 + time * 3.1 - lineIdx * 0.27);
      const harmonic3 = Math.sin(u * 52.0 - time * 5.2 + lineIdx * 0.65);

      const proceduralRidge =
        Math.abs(harmonic1 * 0.55 + harmonic2 * 0.3 + harmonic3 * 0.15) *
        (0.35 + warpNorm * 0.85 + audio.bass * 1.15);

      let elevation = centerEnv * maxPeakHeight * (proceduralRidge * 0.72 + fftVal * 0.85);

      // Interactive Mouse Gravity Well (pulls ridges into dramatic sculptural peaks)
      if (isHovering) {
        const dMouse = Math.hypot(x - mx, baseY - my);
        const wellRadius = Math.min(w, h) * (0.2 + warpNorm * 0.18);
        if (dMouse < wellRadius) {
          const pull = Math.pow(1 - dMouse / wellRadius, 2);
          elevation += pull * maxPeakHeight * (0.75 + warpNorm * 0.5);
        }
      }

      // Click shockwave ripples traversing the 3D wave mesh
      const shock = sampleShockwaves(ripples, x, baseY, time, Math.max(w, h));
      if (shock.radialDisplacement > 0.01) {
        elevation += shock.radialDisplacement * maxPeakHeight * 0.75;
      }

      maxLineElevation = Math.max(maxLineElevation, elevation);
      const y = baseY - elevation;
      ctx.lineTo(x, y);
    }

    ctx.lineTo(leftX + lineSpanW, baseY);
    ctx.lineTo(leftX + lineSpanW, baseY + 40);
    ctx.closePath();

    // Occlude background lines cleanly with solid theme background fill
    ctx.fillStyle = theme.bg;
    ctx.fill();

    // Highlight energetic foreground peaks with selective theme accent
    const isHotLine =
      (lineIdx % 8 === 0 && audio.bass > 0.25) ||
      maxLineElevation > maxPeakHeight * 0.92;
    ctx.strokeStyle = isHotLine ? theme.accent : theme.fg;
    ctx.globalAlpha = 0.35 + depth * 0.65;
    ctx.lineWidth = isHotLine ? 1.8 : 1.1 + depth * 0.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Bottom OP-1 style technical telemetry footer
  ctx.strokeStyle = theme.hairline;
  ctx.beginPath();
  ctx.moveTo(pad + 18, h - pad - 36);
  ctx.lineTo(w - pad - 18, h - pad - 36);
  ctx.stroke();

  ctx.fillStyle = theme.muted;
  ctx.font = `700 ${Math.max(10, Math.round(Math.min(w, h) * 0.015))}px ${FONT_STACKS.mono}`;
  drawTrackedText(ctx, cleanSub, pad + 18, h - pad - 16, 2, 'left');
  drawTrackedText(
    ctx,
    `BASS ${Math.round(audio.bass * 100)}% // WAVEFORM 32X96`,
    w - pad - 18,
    h - pad - 16,
    2,
    'right'
  );

  ctx.restore();
}

/**
 * ============================================================================
 * MASTER HIGH-DPI CANVAS COMPOSITOR
 * ============================================================================
 */
function renderMasterStage(ctx, w, h, config, theme, physics, audio, grainPattern) {
  ctx.save();
  // Base background fill
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, w, h);

  // Render active visual lab mode
  if (config.mode === 'kinetic-type') {
    renderKineticTypeWarp(ctx, w, h, config, theme, physics, audio);
  } else if (config.mode === 'halftone-matrix') {
    renderHalftoneMatrix(ctx, w, h, config, theme, physics, audio);
  } else if (config.mode === 'brutalist-grid') {
    renderBrutalistGrid(ctx, w, h, config, theme, physics, audio);
  } else if (config.mode === 'oscilloscope') {
    renderOscilloscope(ctx, w, h, config, theme, physics, audio);
  }

  // Subtle 35mm print-editorial film-grain texture overlay
  if (grainPattern) {
    ctx.save();
    ctx.globalCompositeOperation = theme.inverted ? 'multiply' : 'overlay';
    ctx.globalAlpha = theme.inverted ? 0.12 : 0.24;
    ctx.fillStyle = grainPattern;
    const jx = Math.sin(physics.time * 47.3) * 10;
    const jy = Math.cos(physics.time * 39.1) * 10;
    ctx.translate(jx, jy);
    ctx.fillRect(-24, -24, w + 48, h + 48);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * ============================================================================
 * PROCEDURAL WEB AUDIO SYNTHESIZER HOOK (90–150 BPM DARK ELECTRONIC PULSE)
 * Off by default; feeds real-time FFT + envelope energy directly into refs.
 * ============================================================================
 */
function useProceduralSynth(enabled, bpm, isPlaying) {
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const streamDestRef = useRef(null);
  const timerRef = useRef(null);
  const energyRef = useRef({
    bass: 0,
    mid: 0,
    high: 0,
    freqBins: new Uint8Array(64)
  });

  const triggerStep = useCallback((step, currentBpm) => {
    const ctx = audioCtxRef.current;
    const analyser = analyserRef.current;
    if (!ctx || ctx.state !== 'running' || !analyser) return;

    const now = ctx.currentTime;
    const stepDur = 60 / currentBpm / 4;

    // 1. Minimal Sub-Bass Kick on quarter notes (0, 4, 8, 12)
    if (step % 4 === 0) {
      energyRef.current.bass = 1.0;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(44, now + 0.06);
      osc.frequency.exponentialRampToValueAtTime(31, now + 0.32);

      gain.gain.setValueAtTime(0.58, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

      osc.connect(gain);
      gain.connect(analyser);
      osc.start(now);
      osc.stop(now + 0.37);
    }

    // 2. Hypnotic Filtered Analog Acid/Bass Pulse on syncopated steps
    if (step % 4 === 2 || step === 7 || step === 14) {
      energyRef.current.mid = 0.85;
      const bassOsc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      const notes = [55, 55, 65.41, 49.0]; // A1, A1, C2, G1
      const freq = notes[(step >> 2) % notes.length];

      bassOsc.type = 'sawtooth';
      bassOsc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.Q.setValueAtTime(6.5, now);
      filter.frequency.setValueAtTime(140, now);
      filter.frequency.exponentialRampToValueAtTime(520, now + stepDur * 0.45);
      filter.frequency.exponentialRampToValueAtTime(120, now + stepDur * 1.4);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + stepDur * 1.5);

      bassOsc.connect(filter);
      filter.connect(gain);
      gain.connect(analyser);

      bassOsc.start(now);
      bassOsc.stop(now + stepDur * 1.55);
    }

    // 3. Crisp Percussive Metallic Click / Hat on off-beats
    if (step % 2 === 1) {
      energyRef.current.high = step % 4 === 2 ? 0.9 : 0.45;
      const bufLen = Math.floor(ctx.sampleRate * 0.04);
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        ch[i] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(6800, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(step % 4 === 2 ? 0.09 : 0.04, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

      src.connect(hp);
      hp.connect(g);
      g.connect(analyser);
      src.start(now);
    }
  }, []);

  useEffect(() => {
    const active = enabled && isPlaying;
    if (active) {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 128;
          analyser.smoothingTimeConstant = 0.78;
          analyser.connect(ctx.destination);

          try {
            const dest = ctx.createMediaStreamDestination();
            analyser.connect(dest);
            streamDestRef.current = dest;
          } catch {
            streamDestRef.current = null;
          }

          audioCtxRef.current = ctx;
          analyserRef.current = analyser;
          energyRef.current.freqBins = new Uint8Array(analyser.frequencyBinCount);
        }
      }

      const ctx = audioCtxRef.current;
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      let step = 0;
      triggerStep(step, bpm);
      const stepMs = (60 / bpm / 4) * 1000;
      timerRef.current = window.setInterval(() => {
        step = (step + 1) % 16;
        triggerStep(step, bpm);
      }, stepMs);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [enabled, bpm, isPlaying, triggerStep]);

  // Sample analyser & decay energy smoothly every frame
  const sampleAudioFrame = useCallback(
    (time) => {
      const e = energyRef.current;
      if (enabled && analyserRef.current && audioCtxRef.current?.state === 'running') {
        analyserRef.current.getByteFrequencyData(e.freqBins);
        e.bass *= 0.88;
        e.mid *= 0.88;
        e.high *= 0.85;
      } else {
        // Gentle silent pulse synced to BPM so visuals stay alive even when muted
        const beatPhase = (time * (bpm / 60)) % 1;
        e.bass = Math.pow(1 - beatPhase, 4) * 0.22;
        e.mid = Math.pow(Math.sin(beatPhase * Math.PI), 2) * 0.12;
        e.high = 0;
        e.freqBins.fill(0);
      }
      return e;
    },
    [enabled, bpm]
  );

  return { sampleAudioFrame, streamDestRef };
}

/**
 * ============================================================================
 * CUSTOM GEOMETRIC KAGESTUDIO LOGO MARK
 * ============================================================================
 */
function KageGeometricMark() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <rect x="2" y="2" width="24" height="24" stroke="#F4F4F0" strokeWidth="1.8" fill="#050505" />
      <circle cx="14" cy="14" r="6.5" stroke="rgba(244,244,240,0.35)" strokeWidth="1.2" />
      <line x1="22" y1="6" x2="6" y2="22" stroke="#DC2626" strokeWidth="2.4" />
      <rect x="12.5" y="12.5" width="3" height="3" fill="#F4F4F0" />
    </svg>
  );
}

/**
 * ============================================================================
 * EXPORT JSX MODAL
 * ============================================================================
 */
function ExportJSXModal({ isOpen, onClose, config }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const exportedCode = `import React, { useEffect, useRef } from 'react';

// KageStudio — Kinetic Typography & Optical Brutalist Poster Component
export function KageBrutalistPoster({
  headline = "${config.headline}",
  subLabel = "${config.subLabel}",
  mode = "${config.mode}", // "kinetic-type" | "halftone-matrix" | "brutalist-grid" | "oscilloscope"
  theme = "${config.themeId}",
  aspectRatio = "${config.aspectRatio}", // "16:9" | "4:5"
  warpIntensity = ${config.warpIntensity},
  bpm = ${config.bpm}
}) {
  const canvasRef = useRef(null);
  const physicsRef = useRef({ time: 0, mx: 0, my: 0, vx: 0, vy: 0, ripples: [] });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let rafId;
    const render = (now) => {
      physicsRef.current.time = now * 0.001;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // High-DPI kinetic typography & optical geometry draw pass
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [headline, subLabel, mode, theme, aspectRatio, warpIntensity, bpm]);

  return (
    <div className="relative w-full h-full bg-[#050505] overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(exportedCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-[#090909] border border-white/20 text-[#F4F4F0] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/15 bg-[#050505]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[#DC2626]" />
            <span className="font-mono text-xs tracking-[0.18em] uppercase">
              EXPORT // &lt;KageBrutalistPoster /&gt; JSX
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-[#161616] hover:bg-[#DC2626] text-[#F4F4F0] border border-white/15 text-[11px] font-mono uppercase tracking-wider transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'COPIED' : 'COPY JSX'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider border border-white/20 hover:border-white/50 transition-colors"
            >
              ESC
            </button>
          </div>
        </div>
        <pre className="p-4 bg-[#050505] text-[11px] font-mono text-[#F4F4F0]/85 overflow-auto leading-relaxed">
          {exportedCode}
        </pre>
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * MAIN APPLICATION: KageStudio — Kinetic Typography & Optical Brutalist Lab
 * ============================================================================
 */
export default function App() {
  // Persisted Mode & Theme in localStorage
  const [mode, setMode] = useState(() => {
    try {
      const saved = localStorage.getItem('kagestudio_visual_mode');
      if (saved && VISUAL_MODES.some((m) => m.id === saved)) return saved;
    } catch {
      // Ignore storage errors
    }
    return 'kinetic-type';
  });

  const [themeId, setThemeId] = useState(() => {
    try {
      const saved = localStorage.getItem('kagestudio_editorial_theme');
      if (saved && EDITORIAL_THEMES.some((t) => t.id === saved)) return saved;
    } catch {
      // Ignore storage errors
    }
    return 'obsidian-crimson';
  });

  // Studio Creative Parameters
  const [headline, setHeadline] = useState('KAGE STUDIO');
  const [subLabel, setSubLabel] = useState('OPTICAL KINETIC LAB // 02');
  const [aspectRatio, setAspectRatio] = useState('16:9'); // '16:9' | '4:5'
  const [warpIntensity, setWarpIntensity] = useState(65);
  const [bpm, setBpm] = useState(128);

  // Studio UI State
  const [synthEnabled, setSynthEnabled] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [hideHud, setHideHud] = useState(false);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Refs for Decoupled 60fps Engine
  const stageWrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const grainPatternRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

  const physicsRef = useRef({
    time: 0,
    lastFrameTime: null,
    mx: 0,
    my: 0,
    targetMx: 0,
    targetMy: 0,
    vx: 0,
    vy: 0,
    isHovering: false,
    ripples: [],
    glyphSprings: new Map(),
    gridInverted: false
  });

  // Persist active mode & theme
  useEffect(() => {
    try {
      localStorage.setItem('kagestudio_visual_mode', mode);
    } catch {
      // Ignore
    }
  }, [mode]);

  useEffect(() => {
    try {
      localStorage.setItem('kagestudio_editorial_theme', themeId);
    } catch {
      // Ignore
    }
  }, [themeId]);

  // Escape key closes modal
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && exportModalOpen) setExportModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [exportModalOpen]);

  // Generate 35mm film grain texture once on mount
  useEffect(() => {
    grainPatternRef.current = createFilmGrainPattern(256);
  }, []);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 2600);
  }, []);

  // Procedural Web Audio Synthesizer
  const { sampleAudioFrame, streamDestRef } = useProceduralSynth(synthEnabled, bpm, isPlaying);

  // Bundle config into a ref so 60fps RAF loop reads latest values with zero re-binds
  const config = {
    mode,
    themeId,
    headline,
    subLabel,
    aspectRatio,
    warpIntensity,
    bpm
  };
  const configRef = useRef(config);
  configRef.current = config;

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  // Responsive High-DPI Canvas Sizing (maintains 16:9 or 4:5 cleanly inside viewport)
  const updateCanvasSize = useCallback(() => {
    const wrapper = stageWrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const rect = wrapper.getBoundingClientRect();
    const padX = hideHud ? 16 : 24;
    const padY = hideHud ? 16 : 24;
    const availW = Math.max(240, rect.width - padX);
    const availH = Math.max(200, rect.height - padY);

    const ratio = configRef.current.aspectRatio === '4:5' ? 4 / 5 : 16 / 9;
    let cssW = availW;
    let cssH = cssW / ratio;

    if (cssH > availH) {
      cssH = availH;
      cssW = cssH * ratio;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${Math.floor(cssW)}px`;
    canvas.style.height = `${Math.floor(cssH)}px`;
    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);
  }, [hideHud]);

  useEffect(() => {
    updateCanvasSize();
    const ro = new ResizeObserver(() => updateCanvasSize());
    if (stageWrapperRef.current) ro.observe(stageWrapperRef.current);
    window.addEventListener('resize', updateCanvasSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateCanvasSize);
    };
  }, [updateCanvasSize, aspectRatio, hideHud]);

  // Decoupled 60fps requestAnimationFrame Loop (zero React state updates per frame)
  useEffect(() => {
    let rafId;

    const tick = (now) => {
      const canvas = canvasRef.current;
      const p = physicsRef.current;
      const cfg = configRef.current;
      const activeTheme =
        EDITORIAL_THEMES.find((t) => t.id === cfg.themeId) || EDITORIAL_THEMES[0];

      if (p.lastFrameTime === null) {
        p.lastFrameTime = now;
      }
      const dt = Math.min(0.08, (now - p.lastFrameTime) / 1000);
      p.lastFrameTime = now;

      if (isPlayingRef.current) {
        p.time += dt;
      }

      // Smooth spring-damped cursor tracking & velocity computation
      const prevMx = p.mx;
      const prevMy = p.my;
      p.mx += (p.targetMx - p.mx) * 0.22;
      p.my += (p.targetMy - p.my) * 0.22;
      p.vx = (p.mx - prevMx) / Math.max(dt, 0.008);
      p.vy = (p.my - prevMy) / Math.max(dt, 0.008);

      // Prune expired shockwaves
      if (p.ripples.length > 0) {
        p.ripples = p.ripples.filter((r) => p.time - r.birth <= 1.85);
      }

      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const logicalW = canvas.width / dpr;
        const logicalH = canvas.height / dpr;

        if (logicalW > 0 && logicalH > 0) {
          const ctx = canvas.getContext('2d');
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const audio = sampleAudioFrame(p.time);

          renderMasterStage(
            ctx,
            logicalW,
            logicalH,
            cfg,
            activeTheme,
            p,
            audio,
            grainPatternRef.current
          );
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [sampleAudioFrame]);

  // Pointer & Touch Interactions on Canvas
  const updatePointerCoords = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    physicsRef.current.targetMx = x;
    physicsRef.current.targetMy = y;
    physicsRef.current.isHovering = true;
    return { x, y };
  };

  const handlePointerMove = (e) => {
    updatePointerCoords(e.clientX, e.clientY);
  };

  const handlePointerLeave = () => {
    physicsRef.current.isHovering = false;
  };

  const handleCanvasClick = (e) => {
    const { x, y } = updatePointerCoords(e.clientX, e.clientY);
    const p = physicsRef.current;
    p.ripples.push({
      x,
      y,
      birth: p.time,
      strength: 1.0
    });
    if (p.ripples.length > 6) {
      p.ripples.shift();
    }
    if (configRef.current.mode === 'brutalist-grid') {
      p.gridInverted = !p.gridInverted;
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches && e.touches[0]) {
      updatePointerCoords(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  // Reset glyph springs & shockwaves
  const handleResetPhysics = () => {
    const p = physicsRef.current;
    p.ripples = [];
    p.glyphSprings.clear();
    p.gridInverted = false;
    p.vx = 0;
    p.vy = 0;
    showToast('PHYSICS & SPRINGS RESET');
  };

  // Save Crisp High-Res PNG of Current Frame
  const handleSavePNG = () => {
    const [exportW, exportH] = aspectRatio === '4:5' ? [1440, 1800] : [1920, 1080];
    const offCanvas = document.createElement('canvas');
    offCanvas.width = exportW;
    offCanvas.height = exportH;
    const ctx = offCanvas.getContext('2d');
    if (!ctx) return;

    const activeTheme =
      EDITORIAL_THEMES.find((t) => t.id === themeId) || EDITORIAL_THEMES[0];
    const p = physicsRef.current;
    const liveCanvas = canvasRef.current;
    const scaleX = liveCanvas ? exportW / liveCanvas.clientWidth : 1;
    const scaleY = liveCanvas ? exportH / liveCanvas.clientHeight : 1;

    // Clone physics scaled to high-resolution export dimensions
    const scaledPhysics = {
      ...p,
      mx: p.mx * scaleX,
      my: p.my * scaleY,
      vx: p.vx * scaleX,
      vy: p.vy * scaleY,
      ripples: p.ripples.map((r) => ({ ...r, x: r.x * scaleX, y: r.y * scaleY })),
      glyphSprings: new Map()
    };

    const audio = sampleAudioFrame(p.time);
    renderMasterStage(
      ctx,
      exportW,
      exportH,
      configRef.current,
      activeTheme,
      scaledPhysics,
      audio,
      grainPatternRef.current
    );

    const link = document.createElement('a');
    link.download = `kagestudio-${mode}-${aspectRatio.replace(':', 'x')}.png`;
    link.href = offCanvas.toDataURL('image/png');
    link.click();
    showToast(`SAVED ${exportW}×${exportH} PNG`);
  };

  // Record 8-Second Seamless Loop (.webm)
  const handleRecord8sLoop = () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecording) return;

    if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      showToast('WEBM RECORDING UNSUPPORTED IN THIS BROWSER');
      return;
    }

    try {
      setIsPlaying(true);
      const videoStream = canvas.captureStream(30);
      const tracks = [...videoStream.getVideoTracks()];

      // Attach Web Audio synth stream if active
      if (synthEnabled && streamDestRef.current) {
        const audioTracks = streamDestRef.current.stream.getAudioTracks();
        if (audioTracks.length > 0) {
          tracks.push(audioTracks[0]);
        }
      }

      const combinedStream = new MediaStream(tracks);
      const mimeTypes = [
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm'
      ];
      const supportedMime = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || '';

      const recorder = supportedMime
        ? new MediaRecorder(combinedStream, { mimeType: supportedMime, videoBitsPerSecond: 6000000 })
        : new MediaRecorder(combinedStream);

      recordedChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          recordedChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `kagestudio-${mode}-8s-loop.webm`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        setIsRecording(false);
        showToast('8S LOOP (.WEBM) DOWNLOADED');
      };

      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      recorder.start(200);
      showToast('RECORDING 8.0S MOTION LOOP...');

      setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
        }
      }, 8000);
    } catch {
      setIsRecording(false);
      showToast('UNABLE TO START WEBM CAPTURE');
    }
  };

  const activeTheme =
    EDITORIAL_THEMES.find((t) => t.id === themeId) || EDITORIAL_THEMES[0];

  return (
    <div className="fixed inset-0 w-screen h-screen overflow-hidden bg-[#050505] text-[#F4F4F0] flex flex-col select-none">
      {/* ====================================================================
          TOP STUDIO BAR (MINIMAL SWISS BRUTALIST HEADER)
      ==================================================================== */}
      {!hideHud ? (
        <header className="h-12 shrink-0 px-3 sm:px-4 border-b border-white/15 bg-[#050505]/95 backdrop-blur-md flex items-center justify-between gap-2 z-30">
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <KageGeometricMark />
            <div className="flex items-baseline gap-2">
              <span className="font-bold tracking-[0.14em] text-xs sm:text-sm uppercase text-[#F4F4F0]">
                KageStudio
              </span>
              <span className="hidden lg:inline font-mono text-[10px] tracking-[0.2em] text-[#F4F4F0]/45 uppercase">
                OPTICAL LAB
              </span>
            </div>
          </div>

          {/* 4 Visual Mode Switcher Pills */}
          <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {VISUAL_MODES.map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`px-2.5 py-1.5 text-[11px] font-mono uppercase tracking-wider border transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#F4F4F0] text-[#050505] border-[#F4F4F0] font-bold'
                      : 'bg-[#0C0C0C] text-[#F4F4F0]/75 border-white/15 hover:border-white/40 hover:text-[#F4F4F0]'
                  }`}
                >
                  <span className={active ? 'text-[#DC2626]' : 'text-[#F4F4F0]/40'}>
                    {item.code}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Studio Utility Toggles */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Synth Beat Audio Toggle */}
            <button
              type="button"
              onClick={() => setSynthEnabled((prev) => !prev)}
              className={`px-2.5 py-1.5 text-[11px] font-mono uppercase tracking-wider border transition-colors flex items-center gap-1.5 ${
                synthEnabled
                  ? 'bg-[#DC2626] text-[#F4F4F0] border-[#DC2626] font-bold'
                  : 'bg-[#0C0C0C] text-[#F4F4F0]/75 border-white/15 hover:border-white/40'
              }`}
              title="Toggle Procedural Dark-Electronic Sub-Bass & Pulse Synth"
            >
              {synthEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                Synth Beat: {synthEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            {/* Hide HUD Toggle */}
            <button
              type="button"
              onClick={() => setHideHud(true)}
              className="px-2.5 py-1.5 text-[11px] font-mono uppercase tracking-wider bg-[#0C0C0C] text-[#F4F4F0]/75 border border-white/15 hover:border-white/40 hover:text-[#F4F4F0] transition-colors flex items-center gap-1.5"
              title="Hide Studio Controls (Full Gallery View)"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Hide HUD</span>
            </button>

            {/* Export JSX Modal Trigger */}
            <button
              type="button"
              onClick={() => setExportModalOpen(true)}
              className="px-2.5 py-1.5 text-[11px] font-mono uppercase tracking-wider bg-[#0C0C0C] text-[#F4F4F0]/85 border border-white/15 hover:border-[#DC2626] hover:text-[#F4F4F0] transition-colors flex items-center gap-1.5"
            >
              <Code2 className="w-3.5 h-3.5 text-[#DC2626]" />
              <span className="hidden sm:inline">Export JSX</span>
            </button>
          </div>
        </header>
      ) : (
        /* Minimal Floating Restore HUD Pill when HUD is hidden */
        <div className="fixed top-3 right-3 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSynthEnabled((prev) => !prev)}
            className={`px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-widest border backdrop-blur-md flex items-center gap-1.5 ${
              synthEnabled
                ? 'bg-[#DC2626]/90 text-[#F4F4F0] border-[#DC2626]'
                : 'bg-[#050505]/80 text-[#F4F4F0]/80 border-white/20 hover:border-white/50'
            }`}
          >
            {synthEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
            <span>{synthEnabled ? 'SYNTH ON' : 'SYNTH OFF'}</span>
          </button>
          <button
            type="button"
            onClick={() => setHideHud(false)}
            className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-widest bg-[#050505]/85 text-[#F4F4F0] border border-white/25 hover:border-[#DC2626] backdrop-blur-md flex items-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5 text-[#DC2626]" />
            <span>SHOW HUD</span>
          </button>
        </div>
      )}

      {/* ====================================================================
          MAIN FULL-BLEED INTERACTIVE CANVAS STAGE (90%+ REAL ESTATE)
      ==================================================================== */}
      <main
        ref={stageWrapperRef}
        className="relative flex-1 w-full h-full flex items-center justify-center bg-[#030303] overflow-hidden"
      >
        {/* Subtle studio alignment grid backdrop */}
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(rgba(244, 244, 240, 0.16) 1px, transparent 1px)',
            backgroundSize: '24px 24px'
          }}
        />

        {/* High-DPI Interactive Canvas */}
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onClick={handleCanvasClick}
          onTouchMove={handleTouchMove}
          className="relative z-10 block cursor-crosshair shadow-[0_0_60px_rgba(0,0,0,0.9)] border border-white/15"
        />

        {/* Recording Indicator Badge */}
        {isRecording && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 px-3 py-1 bg-[#DC2626] text-[#F4F4F0] font-mono text-[11px] uppercase tracking-widest flex items-center gap-2 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-white animate-ping" />
            <span>REC 8.0S LOOP (.WEBM)</span>
          </div>
        )}

        {/* Inline Status Notification Pill */}
        {toastMsg && !isRecording && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 px-3 py-1 bg-[#0A0A0A]/95 border border-[#DC2626] text-[#F4F4F0] font-mono text-[10px] uppercase tracking-[0.2em] shadow-lg">
            {toastMsg}
          </div>
        )}

        {/* ==================================================================
            FLOATING COLLAPSIBLE TEENAGE ENGINEERING / STUDIO CONTROL DOCK
        ================================================================== */}
        {!hideHud && (
          <aside className="absolute left-3 bottom-3 z-30 w-[276px] sm:w-[292px] bg-[#080808]/92 backdrop-blur-md border border-white/20 shadow-2xl">
            {/* Dock Header Bar */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-white/15 bg-[#050505]">
              <button
                type="button"
                onClick={() => setDockExpanded((prev) => !prev)}
                className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.18em] text-[#F4F4F0] hover:text-[#DC2626] transition-colors"
              >
                <Sliders className="w-3.5 h-3.5 text-[#DC2626]" />
                <span>LAB PARAMETERS</span>
                <span className="text-[#F4F4F0]/40">{dockExpanded ? '[—]' : '[+]'}</span>
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  className="p-1 border border-white/15 hover:border-white/45 text-[#F4F4F0]/80 hover:text-[#F4F4F0] transition-colors"
                  title={isPlaying ? 'Pause Motion' : 'Resume Motion'}
                >
                  {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                </button>
                <button
                  type="button"
                  onClick={handleResetPhysics}
                  className="p-1 border border-white/15 hover:border-[#DC2626] text-[#F4F4F0]/80 hover:text-[#DC2626] transition-colors"
                  title="Reset Springs & Shockwaves"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Collapsible Control Body */}
            {dockExpanded && (
              <div className="p-3 flex flex-col gap-2.5 text-xs">
                {/* Headline & Sub-label Inputs */}
                <div className="grid grid-cols-1 gap-2">
                  <div>
                    <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#F4F4F0]/55 mb-1">
                      HEADLINE
                    </label>
                    <input
                      type="text"
                      value={headline}
                      maxLength={22}
                      onChange={(e) => setHeadline(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-[#040404] border border-white/15 focus:border-[#DC2626] focus:outline-none font-mono text-xs text-[#F4F4F0] uppercase tracking-wider"
                      placeholder="KAGE STUDIO"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#F4F4F0]/55 mb-1">
                      SUB-LABEL
                    </label>
                    <input
                      type="text"
                      value={subLabel}
                      maxLength={36}
                      onChange={(e) => setSubLabel(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-[#040404] border border-white/15 focus:border-[#DC2626] focus:outline-none font-mono text-[11px] text-[#F4F4F0]/90 uppercase tracking-wider"
                      placeholder="OPTICAL KINETIC LAB // 02"
                    />
                  </div>
                </div>

                {/* Aspect Ratio Switcher */}
                <div>
                  <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#F4F4F0]/55 mb-1">
                    STAGE FORMAT
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: '16:9', label: 'Wide Stage (16:9)' },
                      { id: '4:5', label: 'Editorial Poster (4:5)' }
                    ].map((fmt) => (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => setAspectRatio(fmt.id)}
                        className={`px-2 py-1.5 text-[10px] font-mono uppercase tracking-wider border transition-colors ${
                          aspectRatio === fmt.id
                            ? 'bg-[#F4F4F0] text-[#050505] border-[#F4F4F0] font-bold'
                            : 'bg-[#050505] text-[#F4F4F0]/70 border-white/15 hover:border-white/40'
                        }`}
                      >
                        {fmt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Distortion / Warp Intensity & BPM Sliders */}
                <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                  <div>
                    <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-[#F4F4F0]/60 mb-1">
                      <span>WARP</span>
                      <span className="text-[#F4F4F0]">{warpIntensity}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={warpIntensity}
                      onChange={(e) => setWarpIntensity(Number(e.target.value))}
                      className="w-full accent-[#DC2626] h-1 bg-white/15 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-[#F4F4F0]/60 mb-1">
                      <span>TEMPO</span>
                      <span className="text-[#F4F4F0]">{bpm} BPM</span>
                    </div>
                    <input
                      type="range"
                      min="90"
                      max="150"
                      value={bpm}
                      onChange={(e) => setBpm(Number(e.target.value))}
                      className="w-full accent-[#DC2626] h-1 bg-white/15 cursor-pointer"
                    />
                  </div>
                </div>

                {/* 4 Editorial Theme Swatches */}
                <div>
                  <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-[#F4F4F0]/55 mb-1.5">
                    <span>PALETTE</span>
                    <span className="text-[#F4F4F0]/85">{activeTheme.name}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {EDITORIAL_THEMES.map((t) => {
                      const isSelected = t.id === themeId;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setThemeId(t.id)}
                          title={t.name}
                          className={`p-1 border flex items-center justify-center gap-0.5 transition-all ${
                            isSelected
                              ? 'border-[#DC2626] bg-white/10 scale-[1.03]'
                              : 'border-white/15 bg-[#050505] hover:border-white/40'
                          }`}
                        >
                          {t.swatch.map((hex, i) => (
                            <span
                              key={i}
                              className="w-3 h-3 border border-white/20"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Export Actions: Save PNG & Record 8s Loop (.webm) */}
                <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-white/15">
                  <button
                    type="button"
                    onClick={handleSavePNG}
                    className="px-2.5 py-2 bg-[#F4F4F0] hover:bg-white text-[#050505] font-mono font-bold text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Save PNG</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRecord8sLoop}
                    disabled={isRecording}
                    className={`px-2 py-2 font-mono font-bold text-[10px] uppercase tracking-wider border flex items-center justify-center gap-1.5 transition-colors ${
                      isRecording
                        ? 'bg-[#DC2626] text-[#F4F4F0] border-[#DC2626] cursor-wait'
                        : 'bg-[#121212] hover:bg-[#DC2626] text-[#F4F4F0] border-white/20 hover:border-[#DC2626]'
                    }`}
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>{isRecording ? 'Rec 8s...' : '8s Loop .webm'}</span>
                  </button>
                </div>

                {/* Subtle Interaction Hint */}
                <div className="flex items-center justify-between text-[9px] font-mono text-[#F4F4F0]/45 pt-0.5">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5 text-[#DC2626]" />
                    CLICK CANVAS FOR SHOCKWAVE
                  </span>
                  <span>60FPS</span>
                </div>
              </div>
            )}
          </aside>
        )}
      </main>

      {/* Export JSX Modal */}
      <ExportJSXModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        config={config}
      />
    </div>
  );
}