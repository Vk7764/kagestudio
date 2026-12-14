import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Download,
  Film,
  Grid,
  Layers,
  Sparkles,
  Volume2,
  VolumeX,
  Sliders,
  Check,
  Copy,
  Eye,
  EyeOff,
  Code2,
  Video
} from 'lucide-react';

/**
 * ============================================================================
 * THE KAGE // CHAPTER 02 — BRAND DESIGN TOKENS & PRESET CONFIGURATIONS
 * Venue: Capitale, 130 Bowery, New York City • Date: March 13, 2027
 * ============================================================================
 */
const BRAND_TOKENS = {
  brand: '@thekagepresents',
  event: 'THE KAGE — CHAPTER 02',
  venue: 'CAPITALE, NEW YORK CITY',
  coordinates: '40.7185° N, 73.9949° W',
  date: 'MARCH 13, 2027',
  dateNumeric: '03.13.2027',
  palette: {
    obsidian: '#050505',
    editorialWhite: '#F4F4F0',
    charcoalGrain: '#161616',
    bloodCrimson: '#DC2626',
    hairlineMuted: 'rgba(244, 244, 240, 0.16)'
  },
  typography: {
    display: 'Impact, "Arial Narrow", "Helvetica Neue", sans-serif',
    editorial: '"Helvetica Neue", Helvetica, Arial, sans-serif',
    mono: '"Courier New", Courier, monospace'
  },
  sonicSpec: {
    bpm: 134,
    system: 'CUSTOM ANALOG SOUND SYSTEM',
    doors: '22:00 EST'
  }
};

const DELIVERABLE_MODES = [
  { id: 'matchup', label: 'Matchup Poster', shortLabel: 'Matchup', icon: Layers },
  { id: 'lineup', label: 'DJ Lineup Flyer', shortLabel: 'DJ Lineup', icon: Sparkles },
  { id: 'reel', label: '15s Motion Reel', shortLabel: '15s Reel', icon: Film },
  { id: 'grid', label: 'IG Grid System', shortLabel: 'IG Grid', icon: Grid }
];

const ART_DIRECTION_PRESETS = [
  {
    id: 'capitale-chiaroscuro',
    name: 'Capitale Chiaroscuro (B&W + Crimson)',
    shortName: 'Capitale Chiaroscuro',
    bg: '#050505',
    surface: '#111111',
    fg: '#F4F4F0',
    fgMuted: 'rgba(244, 244, 240, 0.58)',
    hairline: 'rgba(244, 244, 240, 0.18)',
    accent: '#DC2626',
    silhouetteFill: '#070707',
    rimLight: '#F4F4F0',
    grainBoost: 1.0,
    strobeBeams: false,
    invertedPaper: false
  },
  {
    id: 'underground-warehouse',
    name: 'Underground Warehouse (Heavy 35mm Grain)',
    shortName: 'Underground Warehouse',
    bg: '#070707',
    surface: '#161616',
    fg: '#EAE8E1',
    fgMuted: 'rgba(234, 232, 225, 0.52)',
    hairline: 'rgba(234, 232, 225, 0.14)',
    accent: '#DC2626',
    silhouetteFill: '#040404',
    rimLight: '#DC2626',
    grainBoost: 1.75,
    strobeBeams: false,
    invertedPaper: false
  },
  {
    id: 'luxury-lookbook',
    name: 'Luxury Editorial Lookbook (Minimalist)',
    shortName: 'Luxury Lookbook',
    bg: '#F4F4F0',
    surface: '#E8E7E1',
    fg: '#080808',
    fgMuted: 'rgba(8, 8, 8, 0.56)',
    hairline: 'rgba(8, 8, 8, 0.18)',
    accent: '#DC2626',
    silhouetteFill: '#121212',
    rimLight: '#DC2626',
    grainBoost: 0.65,
    strobeBeams: false,
    invertedPaper: true
  },
  {
    id: 'ringside-strobe',
    name: 'Ringside Strobe Press (High Contrast)',
    shortName: 'Ringside Strobe Press',
    bg: '#040404',
    surface: '#141414',
    fg: '#FFFFFF',
    fgMuted: 'rgba(255, 255, 255, 0.65)',
    hairline: 'rgba(255, 255, 255, 0.24)',
    accent: '#DC2626',
    silhouetteFill: '#030303',
    rimLight: '#FFFFFF',
    grainBoost: 1.15,
    strobeBeams: true,
    invertedPaper: false
  }
];

const SUPPORT_DJS = [
  { name: 'PHASE FATALE', tag: 'LIVE HYBRID', time: '02:00—CLOSE' },
  { name: 'SARA LANDRY', tag: 'VINYL SET', time: '00:30—02:00' },
  { name: 'SHDW & OBSCURE SHAPE', tag: 'BERLIN', time: '23:00—00:30' },
  { name: 'THE KAGE SOUND SYSTEM', tag: 'RESIDENT', time: '22:00—23:00' }
];

/**
 * ============================================================================
 * PROCEDURAL 35MM FILM GRAIN TILE GENERATOR
 * Creates an offscreen silver-halide noise texture once on mount for zero-lag
 * high-DPI compositing across all posters, grid tiles, and 60fps reel frames.
 * ============================================================================
 */
function createFilmGrainCanvas(size = 256) {
  const offscreen = document.createElement('canvas');
  offscreen.width = size;
  offscreen.height = size;
  const ctx = offscreen.getContext('2d');
  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;

  // Deterministic fast PRNG for crisp organic silver-halide clumping
  let seed = 13372027;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Precompute base luminance buffer to allow subtle 2x2 film grain clumping
  const lum = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) {
    // Gaussian-like approximation via sum of 3 uniform samples
    const g = (rand() + rand() + rand()) / 3;
    lum[i] = g;
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const right = y * size + ((x + 1) % size);
      const down = ((y + 1) % size) * size + x;
      // Organic silver-halide micro-clump blend
      const val = lum[idx] * 0.62 + lum[right] * 0.22 + lum[down] * 0.16;
      const contrasted = Math.max(0, Math.min(255, (val - 0.5) * 340 + 128));
      const p = idx * 4;
      data[p] = contrasted;
      data[p + 1] = contrasted;
      data[p + 2] = contrasted;
      data[p + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return offscreen;
}

/**
 * ============================================================================
 * TYPOGRAPHY & GEOMETRY CANVAS PRIMITIVES
 * ============================================================================
 */
function drawTrackedText(ctx, text, x, y, tracking = 0, align = 'center') {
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
    ctx.fillText(chars[i], cursorX, y);
    cursorX += widths[i] + tracking;
  }
  ctx.textAlign = prevAlign;
}

function fitCondensedText(ctx, text, maxWidth, baseSize, minSize = 18) {
  let size = baseSize;
  while (size > minSize) {
    ctx.font = `900 ${size}px ${BRAND_TOKENS.typography.display}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return size;
}

/**
 * Draws Capitale NYC Neoclassical Architectural Columns, Hairline Grids & Registration Marks
 */
function drawCapitaleArchitecture(ctx, w, h, preset, options = {}) {
  const { reveal = 1, minimal = false } = options;
  const pad = Math.round(w * 0.048);
  const innerW = w - pad * 2;
  const innerH = h - pad * 2;

  ctx.save();
  ctx.strokeStyle = preset.hairline;
  ctx.lineWidth = Math.max(1, w * 0.0014);

  // Outer editorial hairline frame
  ctx.strokeRect(pad, pad, innerW, innerH * reveal);

  // Secondary recessed architectural frame
  const inset = Math.round(w * 0.014);
  ctx.strokeRect(pad + inset, pad + inset, innerW - inset * 2, (innerH - inset * 2) * reveal);

  if (!minimal) {
    // Neoclassical Capitale NYC fluted vertical column pilasters (left & right margins)
    const colWidth = Math.round(w * 0.026);
    const flutes = 4;
    const colTop = pad + Math.round(h * 0.085);
    const colBottom = h - pad - Math.round(h * 0.085);
    const colH = (colBottom - colTop) * reveal;

    // Left & right column capitals & plinths
    [pad + inset + 6, w - pad - inset - colWidth - 6].forEach((cx) => {
      // Capital horizontal moldings
      ctx.strokeRect(cx - 3, colTop, colWidth + 6, 5);
      ctx.strokeRect(cx - 1, colTop + 7, colWidth + 2, 3);
      // Plinth base moldings
      if (reveal > 0.9) {
        ctx.strokeRect(cx - 1, colBottom - 10, colWidth + 2, 3);
        ctx.strokeRect(cx - 3, colBottom - 5, colWidth + 6, 5);
      }
      // Fluted vertical shafts
      for (let f = 0; f <= flutes; f++) {
        const fx = cx + (colWidth / flutes) * f;
        ctx.beginPath();
        ctx.moveTo(fx, colTop + 12);
        ctx.lineTo(fx, colTop + 12 + Math.max(0, colH - 24));
        ctx.stroke();
      }
    });

    // Top & bottom architectural entablature horizontal dividers
    const topBarY = pad + Math.round(h * 0.068);
    const botBarY = h - pad - Math.round(h * 0.068);
    ctx.beginPath();
    ctx.moveTo(pad, topBarY);
    ctx.lineTo(pad + innerW * reveal, topBarY);
    ctx.moveTo(w - pad, botBarY);
    ctx.lineTo(w - pad - innerW * reveal, botBarY);
    ctx.stroke();
  }

  // Swiss editorial registration crosshairs (+) at 4 corners
  const crossSize = Math.round(w * 0.012);
  ctx.strokeStyle = preset.accent;
  ctx.lineWidth = Math.max(1.2, w * 0.0018);
  const corners = [
    [pad, pad],
    [w - pad, pad],
    [pad, h - pad],
    [w - pad, h - pad]
  ];
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.moveTo(cx - crossSize, cy);
    ctx.lineTo(cx + crossSize, cy);
    ctx.moveTo(cx, cy - crossSize);
    ctx.lineTo(cx, cy + crossSize);
    ctx.stroke();
  });

  ctx.restore();
}

/**
 * Draws Sculpted High-Contrast Chiaroscuro Fighter Silhouettes + Octagon Geometry
 */
function drawSculptedFighters(ctx, w, h, preset, slideProgress = 1) {
  ctx.save();
  const centerX = w * 0.5;
  const centerY = h * 0.51;

  // 1. Subtle architectural Octagon cage geometry in background
  const octRadius = Math.min(w, h) * 0.37;
  ctx.strokeStyle = preset.hairline;
  ctx.lineWidth = Math.max(1, w * 0.0015);
  [1, 0.84, 0.68].forEach((scale, idx) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI / 4) * i + Math.PI / 8;
      const rx = centerX + Math.cos(angle) * octRadius * scale;
      const ry = centerY + Math.sin(angle) * octRadius * scale;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    if (idx === 1) {
      ctx.setLineDash([4, 6]);
    } else {
      ctx.setLineDash([]);
    }
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Chiaroscuro radial spotlight behind fighters
  const aura = ctx.createRadialGradient(
    centerX,
    centerY - h * 0.03,
    w * 0.02,
    centerX,
    centerY,
    w * 0.52
  );
  if (preset.invertedPaper) {
    aura.addColorStop(0, 'rgba(8, 8, 8, 0.14)');
    aura.addColorStop(0.65, 'rgba(8, 8, 8, 0.04)');
    aura.addColorStop(1, 'rgba(244, 244, 240, 0)');
  } else {
    aura.addColorStop(0, 'rgba(244, 244, 240, 0.17)');
    aura.addColorStop(0.55, 'rgba(244, 244, 240, 0.05)');
    aura.addColorStop(1, 'rgba(5, 5, 5, 0)');
  }
  ctx.fillStyle = aura;
  ctx.fillRect(w * 0.08, h * 0.2, w * 0.84, h * 0.62);

  // Slide-in offset for motion reel entrance
  const slideOffset = (1 - slideProgress) * w * 0.28;

  // Clip fighter silhouettes inside the main torso/portrait frame
  const baseLineY = h * 0.725;
  ctx.save();
  ctx.beginPath();
  ctx.rect(w * 0.075, h * 0.21, w * 0.85, baseLineY - h * 0.21);
  ctx.clip();

  // Helper to trace Fighter A (Left profile facing right, orthodox high guard)
  const traceFighterA = (offsetX = 0) => {
    ctx.beginPath();
    ctx.moveTo(w * 0.05 + offsetX, baseLineY + 10);
    // Back / rear deltoid curve
    ctx.bezierCurveTo(
      w * 0.07 + offsetX,
      h * 0.56,
      w * 0.11 + offsetX,
      h * 0.46,
      w * 0.18 + offsetX,
      h * 0.425
    );
    // Trapezius & rear neck
    ctx.bezierCurveTo(
      w * 0.22 + offsetX,
      h * 0.405,
      w * 0.235 + offsetX,
      h * 0.375,
      w * 0.232 + offsetX,
      h * 0.345
    );
    // Cranium back & crown
    ctx.bezierCurveTo(
      w * 0.222 + offsetX,
      h * 0.295,
      w * 0.265 + offsetX,
      h * 0.262,
      w * 0.318 + offsetX,
      h * 0.268
    );
    // Forehead & brow ridge
    ctx.bezierCurveTo(
      w * 0.352 + offsetX,
      h * 0.274,
      w * 0.366 + offsetX,
      h * 0.302,
      w * 0.365 + offsetX,
      h * 0.318
    );
    // Nose bridge & tip
    ctx.lineTo(w * 0.381 + offsetX, h * 0.342);
    ctx.lineTo(w * 0.366 + offsetX, h * 0.352);
    // Upper lip, mouth, chin
    ctx.lineTo(w * 0.371 + offsetX, h * 0.366);
    ctx.bezierCurveTo(
      w * 0.368 + offsetX,
      h * 0.386,
      w * 0.355 + offsetX,
      h * 0.395,
      w * 0.335 + offsetX,
      h * 0.398
    );
    // Throat into raised lead gloved fist
    ctx.lineTo(w * 0.342 + offsetX, h * 0.418);
    ctx.bezierCurveTo(
      w * 0.375 + offsetX,
      h * 0.405,
      w * 0.415 + offsetX,
      h * 0.415,
      w * 0.422 + offsetX,
      h * 0.448
    );
    // Glove knuckles & wrist
    ctx.bezierCurveTo(
      w * 0.428 + offsetX,
      h * 0.482,
      w * 0.402 + offsetX,
      h * 0.508,
      w * 0.372 + offsetX,
      h * 0.525
    );
    // Lead forearm & elbow down to chest/torso
    ctx.bezierCurveTo(
      w * 0.345 + offsetX,
      h * 0.575,
      w * 0.355 + offsetX,
      h * 0.65,
      w * 0.365 + offsetX,
      baseLineY + 10
    );
    ctx.closePath();
  };

  // Helper to trace Fighter B (Right profile facing left, southpaw guard)
  const traceFighterB = (offsetX = 0) => {
    ctx.beginPath();
    ctx.moveTo(w * 0.95 + offsetX, baseLineY + 10);
    // Rear shoulder & lat
    ctx.bezierCurveTo(
      w * 0.93 + offsetX,
      h * 0.55,
      w * 0.89 + offsetX,
      h * 0.45,
      w * 0.815 + offsetX,
      h * 0.418
    );
    // Trapezius & neck
    ctx.bezierCurveTo(
      w * 0.775 + offsetX,
      h * 0.398,
      w * 0.762 + offsetX,
      h * 0.368,
      w * 0.766 + offsetX,
      h * 0.338
    );
    // Cranium crown
    ctx.bezierCurveTo(
      w * 0.775 + offsetX,
      h * 0.285,
      w * 0.73 + offsetX,
      h * 0.254,
      w * 0.678 + offsetX,
      h * 0.262
    );
    // Brow ridge
    ctx.bezierCurveTo(
      w * 0.644 + offsetX,
      h * 0.268,
      w * 0.632 + offsetX,
      h * 0.296,
      w * 0.633 + offsetX,
      h * 0.314
    );
    // Nose bridge & angular profile
    ctx.lineTo(w * 0.616 + offsetX, h * 0.338);
    ctx.lineTo(w * 0.632 + offsetX, h * 0.348);
    // Jaw & chin
    ctx.lineTo(w * 0.627 + offsetX, h * 0.364);
    ctx.bezierCurveTo(
      w * 0.632 + offsetX,
      h * 0.384,
      w * 0.646 + offsetX,
      h * 0.392,
      w * 0.666 + offsetX,
      h * 0.395
    );
    // Throat into raised guard glove
    ctx.lineTo(w * 0.658 + offsetX, h * 0.416);
    ctx.bezierCurveTo(
      w * 0.622 + offsetX,
      h * 0.402,
      w * 0.582 + offsetX,
      h * 0.414,
      w * 0.576 + offsetX,
      h * 0.448
    );
    // Glove & forearm
    ctx.bezierCurveTo(
      w * 0.57 + offsetX,
      h * 0.482,
      w * 0.598 + offsetX,
      h * 0.51,
      w * 0.628 + offsetX,
      h * 0.528
    );
    // Torso down to baseline
    ctx.bezierCurveTo(
      w * 0.655 + offsetX,
      h * 0.58,
      w * 0.642 + offsetX,
      h * 0.65,
      w * 0.632 + offsetX,
      baseLineY + 10
    );
    ctx.closePath();
  };

  // Render Rim Light pass (shifted slightly toward center light source)
  ctx.fillStyle = preset.rimLight;
  traceFighterA(-slideOffset + w * 0.0055);
  ctx.fill();
  traceFighterB(slideOffset - w * 0.0055);
  ctx.fill();

  // Render Deep Chiaroscuro Monochrome Core Silhouette
  const gradA = ctx.createLinearGradient(w * 0.12 - slideOffset, h * 0.26, w * 0.42 - slideOffset, h * 0.68);
  gradA.addColorStop(0, preset.silhouetteFill);
  gradA.addColorStop(0.75, preset.silhouetteFill);
  gradA.addColorStop(1, preset.invertedPaper ? '#2B2B2B' : '#1E1E1E');
  ctx.fillStyle = gradA;
  traceFighterA(-slideOffset);
  ctx.fill();

  const gradB = ctx.createLinearGradient(w * 0.88 + slideOffset, h * 0.26, w * 0.58 + slideOffset, h * 0.68);
  gradB.addColorStop(0, preset.silhouetteFill);
  gradB.addColorStop(0.75, preset.silhouetteFill);
  gradB.addColorStop(1, preset.invertedPaper ? '#2B2B2B' : '#1E1E1E');
  ctx.fillStyle = gradB;
  traceFighterB(slideOffset);
  ctx.fill();

  // Subtle anatomical rim-highlight contours (collarbone / shoulder / glove crease)
  ctx.strokeStyle = preset.invertedPaper ? 'rgba(244,244,240,0.28)' : 'rgba(244,244,240,0.22)';
  ctx.lineWidth = Math.max(1.2, w * 0.002);
  ctx.beginPath();
  ctx.moveTo(w * 0.24 - slideOffset, h * 0.45);
  ctx.quadraticCurveTo(w * 0.29 - slideOffset, h * 0.48, w * 0.34 - slideOffset, h * 0.53);
  ctx.moveTo(w * 0.76 + slideOffset, h * 0.45);
  ctx.quadraticCurveTo(w * 0.71 + slideOffset, h * 0.48, w * 0.66 + slideOffset, h * 0.53);
  ctx.stroke();

  ctx.restore(); // End portrait clip

  // Horizontal editorial baseline rule under fighters
  ctx.strokeStyle = preset.hairline;
  ctx.lineWidth = Math.max(1, w * 0.0016);
  ctx.beginPath();
  ctx.moveTo(w * 0.075, baseLineY);
  ctx.lineTo(w * 0.925, baseLineY);
  ctx.stroke();

  // Selective Blood-Crimson (#DC2626) Diagonal Focal Slash & VS Emblem
  const slashTopY = h * 0.255;
  const slashBotY = h * 0.695;
  ctx.save();
  ctx.strokeStyle = preset.accent;
  ctx.lineWidth = Math.max(3, w * 0.0055);
  ctx.beginPath();
  ctx.moveTo(centerX + w * 0.055, slashTopY);
  ctx.lineTo(centerX - w * 0.055, slashBotY);
  ctx.stroke();

  // VS Luxury Stamp Box
  const badgeW = w * 0.095;
  const badgeH = w * 0.058;
  ctx.fillStyle = preset.accent;
  ctx.fillRect(centerX - badgeW / 2, centerY - badgeH / 2, badgeW, badgeH);

  ctx.fillStyle = '#F4F4F0';
  ctx.font = `900 ${Math.round(w * 0.032)}px ${BRAND_TOKENS.typography.display}`;
  drawTrackedText(ctx, 'VS', centerX, centerY + w * 0.011, 2, 'center');
  ctx.restore();

  ctx.restore();
}

/**
 * ============================================================================
 * MODE 1: MATCHUP POSTER RENDERER
 * ============================================================================
 */
function drawMatchupPoster(ctx, w, h, state, preset) {
  const pad = Math.round(w * 0.048);

  // Top Header Strip (inside Capitale entablature)
  ctx.fillStyle = preset.fgMuted;
  ctx.font = `700 ${Math.round(w * 0.018)}px ${BRAND_TOKENS.typography.mono}`;
  drawTrackedText(ctx, '@THEKAGEPRESENTS', pad + w * 0.025, pad + h * 0.042, 2.5, 'left');
  drawTrackedText(ctx, 'CHAPTER 02 // NYC', w - pad - w * 0.025, pad + h * 0.042, 2.5, 'right');

  // Monumental Brand Title
  ctx.fillStyle = preset.fg;
  ctx.font = `900 ${Math.round(w * 0.092)}px ${BRAND_TOKENS.typography.display}`;
  drawTrackedText(ctx, 'THE KAGE', w * 0.5, pad + h * 0.145, 5, 'center');

  // Bout Division Crimson Bar
  const divText = (state.boutDivision || 'MIDDLEWEIGHT MAIN EVENT').toUpperCase();
  const barW = Math.min(w * 0.72, Math.max(w * 0.44, divText.length * w * 0.021));
  const barH = Math.round(h * 0.029);
  const barY = pad + h * 0.163;
  ctx.fillStyle = preset.accent;
  ctx.fillRect(w * 0.5 - barW / 2, barY, barW, barH);

  ctx.fillStyle = '#F4F4F0';
  ctx.font = `700 ${Math.round(w * 0.018)}px ${BRAND_TOKENS.typography.mono}`;
  drawTrackedText(ctx, divText, w * 0.5, barY + barH * 0.69, 3, 'center');

  // Centerpiece Chiaroscuro Opposing Fighter Silhouettes
  drawSculptedFighters(ctx, w, h, preset, 1);

  // Fighter A & Fighter B Editorial Name Lockup
  const fighterA = (state.fighterA || 'MARCUS VANCE').toUpperCase();
  const fighterB = (state.fighterB || 'DMITRI VOLKOV').toUpperCase();
  const nameBlockY = h * 0.778;

  ctx.fillStyle = preset.fg;
  const sizeA = fitCondensedText(ctx, fighterA, w * 0.8, Math.round(w * 0.072), 26);
  ctx.font = `900 ${sizeA}px ${BRAND_TOKENS.typography.display}`;
  drawTrackedText(ctx, fighterA, w * 0.5, nameBlockY, 3, 'center');

  // Micro crimson separator line with coordinates
  ctx.fillStyle = preset.accent;
  ctx.font = `700 ${Math.round(w * 0.017)}px ${BRAND_TOKENS.typography.mono}`;
  drawTrackedText(ctx, '— 5 X 5 MIN CHAMPIONSHIP BOUT —', w * 0.5, nameBlockY + h * 0.029, 2.5, 'center');

  ctx.fillStyle = preset.fg;
  const sizeB = fitCondensedText(ctx, fighterB, w * 0.8, Math.round(w * 0.072), 26);
  ctx.font = `900 ${sizeB}px ${BRAND_TOKENS.typography.display}`;
  drawTrackedText(ctx, fighterB, w * 0.5, nameBlockY + h * 0.088, 3, 'center');

  // Bottom Architectural Venue & Date Lockup
  const footerY = h - pad - h * 0.026;
  ctx.fillStyle = preset.fg;
  ctx.font = `700 ${Math.round(w * 0.021)}px ${BRAND_TOKENS.typography.mono}`;
  drawTrackedText(ctx, 'CAPITALE • NEW YORK CITY', pad + w * 0.025, footerY, 2, 'left');

  ctx.fillStyle = preset.accent;
  drawTrackedText(ctx, '03.13.2027', w - pad - w * 0.025, footerY, 2, 'right');
}

/**
 * ============================================================================
 * MODE 2: DJ LINEUP FLYER RENDERER (UNDERGROUND ELECTRONIC & LUXURY EDITORIAL)
 * ============================================================================
 */
function drawDJLineupFlyer(ctx, w, h, state, preset) {
  const pad = Math.round(w * 0.048);

  // Top Header Strip
  ctx.fillStyle = preset.fgMuted;
  ctx.font = `700 ${Math.round(w * 0.018)}px ${BRAND_TOKENS.typography.mono}`;
  drawTrackedText(ctx, 'THE KAGE // SONIC DIVISION', pad + w * 0.025, pad + h * 0.042, 2.2, 'left');
  ctx.fillStyle = preset.accent;
  drawTrackedText(ctx, 'CHAPTER 02', w - pad - w * 0.025, pad + h * 0.042, 2.5, 'right');

  // Minimalist Vinyl / Oscilloscope / Acoustic Vector Diagram (Upper Center)
  const diagCX = w * 0.5;
  const diagCY = h * 0.255;
  const maxR = Math.min(w, h) * 0.145;

  ctx.save();
  // Concentric vinyl grooves
  for (let r = 1; r <= 7; r++) {
    ctx.beginPath();
    ctx.arc(diagCX, diagCY, (maxR / 7) * r, 0, Math.PI * 2);
    ctx.strokeStyle = r === 7 ? preset.fg : preset.hairline;
    ctx.lineWidth = r === 7 ? 1.5 : 1;
    ctx.stroke();
  }

  // Oscilloscope harmonic wave cutting across the vinyl geometry
  ctx.beginPath();
  const waveW = w * 0.74;
  const startX = diagCX - waveW / 2;
  for (let i = 0; i <= 140; i++) {
    const t = i / 140;
    const x = startX + t * waveW;
    const envelope = Math.sin(t * Math.PI);
    const y =
      diagCY +
      Math.sin(t * Math.PI * 14) * maxR * 0.42 * envelope +
      Math.cos(t * Math.PI * 28) * maxR * 0.14 * envelope;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = preset.fg;
  ctx.lineWidth = Math.max(1.5, w * 0.0022);
  ctx.stroke();

  // Crimson tonearm / playhead needle slash
  ctx.strokeStyle = preset.accent;
  ctx.lineWidth = Math.max(2.5, w * 0.004);
  ctx.beginPath();
  ctx.moveTo(diagCX + maxR * 0.85, diagCY - maxR * 0.92);
  ctx.lineTo(diagCX + maxR * 0.12, diagCY + maxR * 0.28);
  ctx.stroke();

  // Center spindle dot
  ctx.fillStyle = preset.accent;
  ctx.beginPath();
  ctx.arc(diagCX, diagCY, w * 0.009, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Brutalist-Editorial Lineup Grid
  const leftX = w * 0.105;
  const rightX = w * 0.895;
  let cursorY = h * 0.425;

  // Headliner Label Tag
  ctx.fillStyle = preset.accent;
  ctx.fillRect(leftX, cursorY - h * 0.022, w * 0.23, h * 0.025);
  ctx.fillStyle = '#F4F4F0';
  ctx.font = `700 ${Math.round(w * 0.016)}px ${BRAND_TOKENS.typography.mono}`;
  drawTrackedText(ctx, 'HEADLINER // MAIN ROOM', leftX + w * 0.115, cursorY - h * 0.005, 1.8, 'center');

  cursorY += h * 0.068;
  const headliner = (state.headlinerDJ || 'KOBOSIL // SPECIAL B2B').toUpperCase();
  const hlSize = fitCondensedText(ctx, headliner, rightX - leftX, Math.round(w * 0.082), 28);
  ctx.fillStyle = preset.fg;
  ctx.font = `900 ${hlSize}px ${BRAND_TOKENS.typography.display}`;
  drawTrackedText(ctx, headliner, leftX, cursorY, 2.5, 'left');

  cursorY += h * 0.028;
  // Hairline divider
  ctx.strokeStyle = preset.hairline;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(leftX, cursorY);
  ctx.lineTo(rightX, cursorY);
  ctx.stroke();

  // Support Lineup Table Rows
  const rowStep = h * 0.068;
  SUPPORT_DJS.forEach((dj, idx) => {
    cursorY += rowStep;
    ctx.fillStyle = preset.fg;
    ctx.font = `900 ${Math.round(w * 0.042)}px ${BRAND_TOKENS.typography.display}`;
    drawTrackedText(ctx, dj.name, leftX, cursorY, 2, 'left');

    // Right-aligned technical tag & set window
    ctx.fillStyle = idx === 0 ? preset.accent : preset.fgMuted;
    ctx.font = `700 ${Math.round(w * 0.017)}px ${BRAND_TOKENS.typography.mono}`;
    drawTrackedText(ctx, `${dj.tag} • ${dj.time}`, rightX, cursorY - h * 0.004, 1.5, 'right');

    // Fine row divider
    ctx.strokeStyle = preset.hairline;
    ctx.beginPath();
    ctx.moveTo(leftX, cursorY + h * 0.021);
    ctx.lineTo(rightX, cursorY + h * 0.021);
    ctx.stroke();
  });

  // Sonic Metadata Specification Box
  const specY = h * 0.785;
  ctx.fillStyle = preset.surface;
  ctx.fillRect(leftX, specY, rightX - leftX, h * 0.072);
  ctx.strokeStyle = preset.hairline;
  ctx.strokeRect(leftX, specY, rightX - leftX, h * 0.072);

  // Crimson vertical accent bar on left edge of spec box
  ctx.fillStyle = preset.accent;
  ctx.fillRect(leftX, specY, w * 0.008, h * 0.072);

  ctx.fillStyle = preset.fg;
  ctx.font = `700 ${Math.round(w * 0.019)}px ${BRAND_TOKENS.typography.mono}`;
  drawTrackedText(
    ctx,
    '134 BPM • ANALOG SOUND SYSTEM • DOORS 22:00',
    w * 0.5,
    specY + h * 0.031,
    2,
    'center'
  );
  ctx.fillStyle = preset.fgMuted;
  ctx.font = `700 ${Math.round(w * 0.016)}px ${BRAND_TOKENS.typography.mono}`;
  drawTrackedText(
    ctx,
    'STRICTLY NO FLASH PHOTOGRAPHY • BLACK ATTIRE ENCOURAGED',
    w * 0.5,
    specY + h * 0.056,
    1.8,
    'center'
  );

  // Bottom Architectural Venue & Date Lockup
  const footerY = h - pad - h * 0.026;
  ctx.fillStyle = preset.fg;
  ctx.font = `700 ${Math.round(w * 0.021)}px ${BRAND_TOKENS.typography.mono}`;
  drawTrackedText(ctx, 'CAPITALE • 130 BOWERY, NYC', pad + w * 0.025, footerY, 2, 'left');
  ctx.fillStyle = preset.accent;
  drawTrackedText(ctx, 'MARCH 13, 2027', w - pad - w * 0.025, footerY, 2, 'right');
}

/**
 * ============================================================================
 * MODE 3: 15S MOTION REEL RENDERER (4-ACT KINETIC TEASER AT 60FPS)
 * ============================================================================
 */
function easeOutExpo(x) {
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

function drawMotionReelFrame(ctx, w, h, state, preset, elapsedSeconds, audioBeatPulse = 0) {
  const t = ((elapsedSeconds % 15) + 15) % 15;
  const pad = Math.round(w * 0.048);

  // 132 BPM rhythm pulse (2.2 beats per second)
  const beatPhase = (t * (132 / 60)) % 1;
  const synthPulse = Math.pow(1 - beatPhase, 3);
  const pulse = Math.max(synthPulse, audioBeatPulse);

  // Top persistent reel timecode HUD bar
  ctx.fillStyle = preset.fgMuted;
  ctx.font = `700 ${Math.round(w * 0.017)}px ${BRAND_TOKENS.typography.mono}`;
  drawTrackedText(ctx, 'THE KAGE // CH.02 TEASER', pad + w * 0.025, pad + h * 0.042, 2, 'left');
  ctx.fillStyle = preset.accent;
  drawTrackedText(ctx, `TC 00:${t.toFixed(2).padStart(5, '0')}`, w - pad - w * 0.025, pad + h * 0.042, 2, 'right');

  // --------------------------------------------------------------------------
  // ACT 1 (0.0s – 3.5s): Kinetic Title Slam ("WHERE COMBAT MEETS SOUND")
  // --------------------------------------------------------------------------
  if (t < 3.5) {
    const localT = t;
    // Crimson strobe flash in first 0.18s
    if (localT < 0.18) {
      ctx.fillStyle = preset.accent;
      ctx.globalAlpha = (1 - localT / 0.18) * 0.35;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }

    // Subtle expanding octagon wireframe synced to 132 BPM
    const octR = Math.min(w, h) * (0.28 + pulse * 0.025);
    ctx.strokeStyle = preset.hairline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i + Math.PI / 8 + localT * 0.12;
      const rx = w * 0.5 + Math.cos(a) * octR;
      const ry = h * 0.5 + Math.sin(a) * octR;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.stroke();

    const lines = [
      { word: 'WHERE', delay: 0.0, crimson: false },
      { word: 'COMBAT', delay: 0.38, crimson: true },
      { word: 'MEETS', delay: 0.76, crimson: false },
      { word: 'SOUND', delay: 1.14, crimson: true }
    ];

    const startY = h * 0.36;
    const lineGap = h * 0.112;
    ctx.font = `900 ${Math.round(w * 0.135)}px ${BRAND_TOKENS.typography.display}`;

    lines.forEach((item, idx) => {
      if (localT < item.delay) return;
      const p = Math.min(1, (localT - item.delay) / 0.35);
      const ease = easeOutExpo(p);
      const slideX = (1 - ease) * (idx % 2 === 0 ? -w * 0.35 : w * 0.35);
      const y = startY + idx * lineGap;

      ctx.save();
      ctx.globalAlpha = ease;
      ctx.fillStyle = item.crimson ? preset.accent : preset.fg;
      drawTrackedText(ctx, item.word, w * 0.5 + slideX, y, 5, 'center');
      ctx.restore();
    });

    // Crimson kinetic horizontal slash cutting center at 1.6s
    if (localT > 1.55) {
      const slashP = easeOutExpo(Math.min(1, (localT - 1.55) / 0.4));
      ctx.fillStyle = preset.accent;
      ctx.fillRect(w * 0.5 - (w * 0.36 * slashP), h * 0.77, w * 0.72 * slashP, 3);
    }
  }
  // --------------------------------------------------------------------------
  // ACT 2 (3.5s – 7.5s): Rapid Fighter Matchup Flash & Monochrome Shutter Cuts
  // --------------------------------------------------------------------------
  else if (t < 7.5) {
    const localT = t - 3.5;
    const entrance = easeOutExpo(Math.min(1, localT / 0.55));

    // Halftone shutter bar cuts during first 0.45s
    if (localT < 0.45) {
      const shutterP = 1 - localT / 0.45;
      ctx.fillStyle = preset.fg;
      for (let b = 0; b < 8; b++) {
        if (b % 2 === 0) {
          ctx.fillRect(0, (h / 8) * b, w * shutterP, h / 16);
        }
      }
    }

    // Division Header Stamp
    const divText = (state.boutDivision || 'MIDDLEWEIGHT MAIN EVENT').toUpperCase();
    ctx.fillStyle = preset.accent;
    ctx.fillRect(w * 0.16, pad + h * 0.11, w * 0.68, h * 0.032);
    ctx.fillStyle = '#F4F4F0';
    ctx.font = `700 ${Math.round(w * 0.019)}px ${BRAND_TOKENS.typography.mono}`;
    drawTrackedText(ctx, divText, w * 0.5, pad + h * 0.132, 3, 'center');

    // Fighters slide in with chiaroscuro rim lighting
    drawSculptedFighters(ctx, w, h, preset, entrance);

    // Kinetic Fighter Names
    const fA = (state.fighterA || 'MARCUS VANCE').toUpperCase();
    const fB = (state.fighterB || 'DMITRI VOLKOV').toUpperCase();
    const namePulseScale = 1 + pulse * 0.025;

    ctx.save();
    ctx.translate(w * 0.5, h * 0.81);
    ctx.scale(namePulseScale, namePulseScale);
    ctx.fillStyle = preset.fg;
    const sz = fitCondensedText(ctx, `${fA}  //  ${fB}`, w * 0.84, Math.round(w * 0.056), 20);
    ctx.font = `900 ${sz}px ${BRAND_TOKENS.typography.display}`;
    drawTrackedText(ctx, `${fA}  //  ${fB}`, 0, 0, 2, 'center');
    ctx.restore();
  }
  // --------------------------------------------------------------------------
  // ACT 3 (7.5s – 11.5s): Underground Sonic Lineup Reveal + 132 BPM Bars
  // --------------------------------------------------------------------------
  else if (t < 11.5) {
    const localT = t - 7.5;
    const entrance = easeOutExpo(Math.min(1, localT / 0.5));

    // Header
    ctx.fillStyle = preset.accent;
    ctx.font = `700 ${Math.round(w * 0.021)}px ${BRAND_TOKENS.typography.mono}`;
    drawTrackedText(ctx, 'LIVE ELECTRONIC SETS // ALL NIGHT', w * 0.5, pad + h * 0.135, 3, 'center');

    // Headliner Slam
    const headliner = (state.headlinerDJ || 'KOBOSIL // SPECIAL B2B').toUpperCase();
    ctx.fillStyle = preset.fg;
    const hlSize = fitCondensedText(ctx, headliner, w * 0.82, Math.round(w * 0.088), 26);
    ctx.font = `900 ${hlSize}px ${BRAND_TOKENS.typography.display}`;
    ctx.globalAlpha = entrance;
    drawTrackedText(ctx, headliner, w * 0.5, pad + h * 0.225, 3, 'center');
    ctx.globalAlpha = 1;

    // 132 BPM Reactive Audio Spectrum Visualizer (40 precision architectural bars)
    const bars = 40;
    const vizW = w * 0.78;
    const vizStartX = w * 0.5 - vizW / 2;
    const vizCenterY = h * 0.52;
    const barGap = vizW / bars;
    const barW = Math.max(2, barGap * 0.52);

    for (let i = 0; i < bars; i++) {
      const norm = i / (bars - 1);
      const centerWeight = Math.sin(norm * Math.PI);
      const harmonic =
        Math.abs(Math.sin(t * 7.5 + i * 0.45)) * 0.55 +
        Math.abs(Math.cos(t * 13.2 - i * 0.28)) * 0.45;
      const energy = (0.18 + harmonic * 0.82 * (0.4 + pulse * 0.85)) * centerWeight;
      const barH = Math.max(6, h * 0.26 * energy);

      // Selective crimson bars at center peaks
      ctx.fillStyle = Math.abs(norm - 0.5) < 0.09 ? preset.accent : preset.fg;
      ctx.fillRect(vizStartX + i * barGap, vizCenterY - barH / 2, barW, barH);
    }

    // Supporting roster ticker
    ctx.fillStyle = preset.fgMuted;
    ctx.font = `700 ${Math.round(w * 0.019)}px ${BRAND_TOKENS.typography.mono}`;
    drawTrackedText(
      ctx,
      'PHASE FATALE • SARA LANDRY • SHDW & OBSCURE SHAPE',
      w * 0.5,
      h * 0.74,
      2,
      'center'
    );
    ctx.fillStyle = preset.fg;
    drawTrackedText(ctx, '132–136 BPM // CUSTOM ANALOG SOUND SYSTEM', w * 0.5, h * 0.78, 2.2, 'center');
  }
  // --------------------------------------------------------------------------
  // ACT 4 (11.5s – 15.0s): Architectural Capitale NYC Lockup & Tickets Live
  // --------------------------------------------------------------------------
  else {
    const localT = t - 11.5;
    const entrance = easeOutExpo(Math.min(1, localT / 0.55));

    // Monumental THE KAGE Emblem
    ctx.save();
    ctx.globalAlpha = entrance;
    ctx.fillStyle = preset.fg;
    ctx.font = `900 ${Math.round(w * 0.138)}px ${BRAND_TOKENS.typography.display}`;
    drawTrackedText(ctx, 'THE KAGE', w * 0.5, h * 0.36, 6, 'center');

    // Crimson Chapter 02 Divider Badge
    const badgeW = w * 0.46;
    const badgeH = h * 0.042;
    ctx.fillStyle = preset.accent;
    ctx.fillRect(w * 0.5 - badgeW / 2, h * 0.405, badgeW, badgeH);
    ctx.fillStyle = '#F4F4F0';
    ctx.font = `700 ${Math.round(w * 0.024)}px ${BRAND_TOKENS.typography.mono}`;
    drawTrackedText(ctx, 'CHAPTER 02', w * 0.5, h * 0.433, 4, 'center');

    // Architectural Venue & Date Lockup
    ctx.fillStyle = preset.fg;
    ctx.font = `900 ${Math.round(w * 0.056)}px ${BRAND_TOKENS.typography.display}`;
    drawTrackedText(ctx, 'CAPITALE • NEW YORK CITY', w * 0.5, h * 0.545, 3, 'center');

    ctx.fillStyle = preset.fgMuted;
    ctx.font = `700 ${Math.round(w * 0.028)}px ${BRAND_TOKENS.typography.mono}`;
    drawTrackedText(ctx, 'MARCH 13, 2027', w * 0.5, h * 0.605, 3.5, 'center');

    // Pulsing Tickets Live Callout
    const stampAlpha = 0.72 + pulse * 0.28;
    ctx.globalAlpha = entrance * stampAlpha;
    ctx.strokeStyle = preset.accent;
    ctx.lineWidth = 2;
    const ctaW = w * 0.66;
    const ctaH = h * 0.056;
    ctx.strokeRect(w * 0.5 - ctaW / 2, h * 0.68, ctaW, ctaH);

    ctx.fillStyle = preset.accent;
    ctx.font = `700 ${Math.round(w * 0.022)}px ${BRAND_TOKENS.typography.mono}`;
    drawTrackedText(ctx, 'TICKETS LIVE // @THEKAGEPRESENTS', w * 0.5, h * 0.715, 2.5, 'center');
    ctx.restore();
  }

  // Bottom Reel Progress Scrub Line inside the poster border
  const progW = w - pad * 2;
  ctx.fillStyle = preset.hairline;
  ctx.fillRect(pad, h - pad - 4, progW, 4);
  ctx.fillStyle = preset.accent;
  ctx.fillRect(pad, h - pad - 4, progW * (t / 15), 4);
}

/**
 * ============================================================================
 * SPECIALIZED TILES FOR MODE 4: COORDINATED 6-POST IG GRID SYSTEM
 * ============================================================================
 */
function drawIGSpecialTile(ctx, w, h, tileId, state, preset) {
  const pad = Math.round(w * 0.048);

  if (tileId === 'venue-teaser') {
    // Tile 3: Capitale NYC Neoclassical Column Study
    ctx.fillStyle = preset.fgMuted;
    ctx.font = `700 ${Math.round(w * 0.018)}px ${BRAND_TOKENS.typography.mono}`;
    drawTrackedText(ctx, 'ARCHITECTURAL VENUE', w * 0.5, pad + h * 0.042, 2.5, 'center');

    // Grand Corinthian colonnade study in center
    const cols = 5;
    const areaW = w * 0.64;
    const startX = w * 0.5 - areaW / 2;
    const colW = areaW / (cols * 1.6);
    const gap = (areaW - colW * cols) / (cols - 1);
    const topY = h * 0.22;
    const botY = h * 0.66;

    // Pediment triangle
    ctx.strokeStyle = preset.fg;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(startX - 14, topY);
    ctx.lineTo(w * 0.5, topY - h * 0.085);
    ctx.lineTo(startX + areaW + 14, topY);
    ctx.closePath();
    ctx.stroke();

    for (let c = 0; c < cols; c++) {
      const cx = startX + c * (colW + gap);
      ctx.strokeStyle = c === 2 ? preset.accent : preset.fg;
      ctx.strokeRect(cx, topY + 8, colW, botY - topY - 16);
      // Flutes
      ctx.beginPath();
      ctx.moveTo(cx + colW * 0.33, topY + 12);
      ctx.lineTo(cx + colW * 0.33, botY - 12);
      ctx.moveTo(cx + colW * 0.66, topY + 12);
      ctx.lineTo(cx + colW * 0.66, botY - 12);
      ctx.stroke();
    }

    ctx.fillStyle = preset.fg;
    ctx.font = `900 ${Math.round(w * 0.085)}px ${BRAND_TOKENS.typography.display}`;
    drawTrackedText(ctx, 'CAPITALE', w * 0.5, h * 0.775, 4, 'center');

    ctx.fillStyle = preset.accent;
    ctx.font = `700 ${Math.round(w * 0.02)}px ${BRAND_TOKENS.typography.mono}`;
    drawTrackedText(ctx, '130 BOWERY, NYC • 03.13.2027', w * 0.5, h * 0.83, 2.2, 'center');
  } else if (tileId === 'manifesto') {
    // Tile 5: Crimson Typographic Manifesto
    ctx.fillStyle = preset.accent;
    ctx.fillRect(pad + 10, pad + 10, w - (pad + 10) * 2, h - (pad + 10) * 2);

    ctx.fillStyle = '#050505';
    ctx.font = `700 ${Math.round(w * 0.019)}px ${BRAND_TOKENS.typography.mono}`;
    drawTrackedText(ctx, 'THE KAGE // MANIFESTO 02', w * 0.5, h * 0.16, 2.5, 'center');

    const lines = ['NO', 'GIMMICKS.', 'PURE', 'COMBAT.', 'RAW', 'SOUND.'];
    ctx.font = `900 ${Math.round(w * 0.118)}px ${BRAND_TOKENS.typography.display}`;
    lines.forEach((word, i) => {
      ctx.fillStyle = i % 2 === 1 ? '#F4F4F0' : '#050505';
      drawTrackedText(ctx, word, w * 0.5, h * (0.28 + i * 0.102), 4, 'center');
    });

    ctx.fillStyle = '#050505';
    ctx.font = `700 ${Math.round(w * 0.018)}px ${BRAND_TOKENS.typography.mono}`;
    drawTrackedText(ctx, '@THEKAGEPRESENTS • 03.13.2027', w * 0.5, h * 0.905, 2, 'center');
  } else if (tileId === 'ticket-drop') {
    // Tile 6: Ticket Drop Carousel Cover
    ctx.fillStyle = preset.accent;
    ctx.fillRect(w * 0.5 - w * 0.22, h * 0.16, w * 0.44, h * 0.032);
    ctx.fillStyle = '#F4F4F0';
    ctx.font = `700 ${Math.round(w * 0.018)}px ${BRAND_TOKENS.typography.mono}`;
    drawTrackedText(ctx, 'PHASE 01 RELEASE', w * 0.5, h * 0.182, 2.5, 'center');

    ctx.fillStyle = preset.fg;
    ctx.font = `900 ${Math.round(w * 0.12)}px ${BRAND_TOKENS.typography.display}`;
    drawTrackedText(ctx, 'TICKETS', w * 0.5, h * 0.36, 4, 'center');
    ctx.fillStyle = preset.accent;
    drawTrackedText(ctx, 'LIVE NOW', w * 0.5, h * 0.485, 4, 'center');

    // Architectural VIP Pass / Barcode geometry
    const passW = w * 0.68;
    const passH = h * 0.19;
    const passX = w * 0.5 - passW / 2;
    const passY = h * 0.56;
    ctx.strokeStyle = preset.fg;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(passX, passY, passW, passH);

    // Procedural architectural barcode bars
    for (let b = 0; b < 34; b++) {
      const bx = passX + 18 + b * ((passW - 36) / 34);
      const bw = b % 3 === 0 ? 4 : b % 2 === 0 ? 2 : 1;
      ctx.fillStyle = b === 17 ? preset.accent : preset.fg;
      ctx.fillRect(bx, passY + 18, bw, passH * 0.45);
    }

    ctx.fillStyle = preset.fgMuted;
    ctx.font = `700 ${Math.round(w * 0.017)}px ${BRAND_TOKENS.typography.mono}`;
    drawTrackedText(ctx, 'CH02-NYC-03132027-RINGSIDE', w * 0.5, passY + passH - 16, 2, 'center');

    ctx.fillStyle = preset.fg;
    ctx.font = `700 ${Math.round(w * 0.02)}px ${BRAND_TOKENS.typography.mono}`;
    drawTrackedText(ctx, 'SWIPE FOR TABLE PACKAGES →', w * 0.5, h * 0.85, 2, 'center');
  }
}

/**
 * ============================================================================
 * MASTER HIGH-DPI CANVAS COMPOSITOR
 * Renders any deliverable mode + preset + 35mm silver-halide film grain
 * ============================================================================
 */
function renderKageMasterCanvas(
  ctx,
  width,
  height,
  state,
  grainPattern,
  reelElapsed = 0,
  audioBeatPulse = 0,
  overrideMode = null
) {
  const preset =
    ART_DIRECTION_PRESETS.find((p) => p.id === state.presetId) || ART_DIRECTION_PRESETS[0];
  const mode = overrideMode || state.mode;

  ctx.save();
  // 1. Base Canvas Background
  ctx.fillStyle = preset.bg;
  ctx.fillRect(0, 0, width, height);

  // 2. Preset 4: Ringside Strobe Press volumetric spotlight beams
  if (preset.strobeBeams) {
    ctx.save();
    const beam1 = ctx.createLinearGradient(width * 0.15, 0, width * 0.55, height * 0.85);
    beam1.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    beam1.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = beam1;
    ctx.beginPath();
    ctx.moveTo(width * 0.08, 0);
    ctx.lineTo(width * 0.28, 0);
    ctx.lineTo(width * 0.78, height);
    ctx.lineTo(width * 0.32, height);
    ctx.closePath();
    ctx.fill();

    const beam2 = ctx.createLinearGradient(width * 0.85, 0, width * 0.45, height * 0.85);
    beam2.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
    beam2.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = beam2;
    ctx.beginPath();
    ctx.moveTo(width * 0.72, 0);
    ctx.lineTo(width * 0.92, 0);
    ctx.lineTo(width * 0.68, height);
    ctx.lineTo(width * 0.22, height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 3. Architectural Capitale NYC Framing
  drawCapitaleArchitecture(ctx, width, height, preset, {
    reveal: 1,
    minimal: mode === 'manifesto'
  });

  // 4. Deliverable Mode Artwork Layer
  if (mode === 'matchup') {
    drawMatchupPoster(ctx, width, height, state, preset);
  } else if (mode === 'lineup') {
    drawDJLineupFlyer(ctx, width, height, state, preset);
  } else if (mode === 'reel') {
    drawMotionReelFrame(ctx, width, height, state, preset, reelElapsed, audioBeatPulse);
  } else if (mode === 'venue-teaser' || mode === 'manifesto' || mode === 'ticket-drop') {
    drawIGSpecialTile(ctx, width, height, mode, state, preset);
  }

  // 5. Procedural 35mm Silver-Halide Film Grain Compositing
  const effectiveGrain = Math.min(1, (state.grainIntensity / 100) * preset.grainBoost);
  if (grainPattern && effectiveGrain > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = preset.invertedPaper ? 'multiply' : 'overlay';
    ctx.globalAlpha = effectiveGrain * (preset.invertedPaper ? 0.16 : 0.34);
    ctx.fillStyle = grainPattern;
    // Subtle grain jitter during motion reel playback for authentic 35mm celluloid gate weave
    const jx = mode === 'reel' ? Math.sin(reelElapsed * 71.3) * 14 : 0;
    const jy = mode === 'reel' ? Math.cos(reelElapsed * 53.7) * 14 : 0;
    ctx.translate(jx, jy);
    ctx.fillRect(-32, -32, width + 64, height + 64);
    ctx.restore();
  }

  // 6. Subtle Chiaroscuro Edge Vignette
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    Math.min(width, height) * 0.34,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(
    1,
    preset.invertedPaper ? 'rgba(8, 8, 8, 0.14)' : 'rgba(0, 0, 0, 0.42)'
  );
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  ctx.restore();
}

/**
 * ============================================================================
 * WEB AUDIO API MINIMAL TECHNO & SUB-BASS SYNTHESIZER (132 BPM)
 * Muted by default; initializes safely on user interaction.
 * ============================================================================
 */
function useTechnoAudio(enabled, isReelActiveAndPlaying) {
  const audioCtxRef = useRef(null);
  const destNodeRef = useRef(null);
  const beatPulseRef = useRef(0);
  const intervalRef = useRef(null);

  const triggerStep = useCallback((step) => {
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const masterOut = destNodeRef.current;

    // 1. Deep Sub-Bass Kick on every quarter note (steps 0, 4, 8, 12)
    if (step % 4 === 0) {
      beatPulseRef.current = 1.0;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.065);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.34);

      gain.gain.setValueAtTime(0.55, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

      osc.connect(gain);
      gain.connect(ctx.destination);
      if (masterOut) gain.connect(masterOut);

      osc.start(now);
      osc.stop(now + 0.39);
    }

    // 2. Dark Industrial Rumble Bass on off-beats (steps 2, 6, 10, 14)
    if (step % 4 === 2) {
      const subOsc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(49, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(110, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      subOsc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      if (masterOut) gain.connect(masterOut);

      subOsc.start(now);
      subOsc.stop(now + 0.25);
    }

    // 3. Crisp Metallic 909 Off-Beat Closed Hat (steps 2, 6, 10, 14)
    if (step % 4 === 2) {
      const bufferSize = Math.floor(ctx.sampleRate * 0.055);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(7500, now);

      const hatGain = ctx.createGain();
      hatGain.gain.setValueAtTime(0.085, now);
      hatGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      noise.connect(hp);
      hp.connect(hatGain);
      hatGain.connect(ctx.destination);
      if (masterOut) hatGain.connect(masterOut);

      noise.start(now);
    }
  }, []);

  useEffect(() => {
    const shouldRun = enabled && isReelActiveAndPlaying;

    if (shouldRun) {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          try {
            destNodeRef.current = ctx.createMediaStreamDestination();
          } catch {
            destNodeRef.current = null;
          }
        }
      }
      const ctx = audioCtxRef.current;
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      // 132 BPM -> 16th note interval = (60 / 132 / 4) * 1000 = 113.636ms
      let step = 0;
      triggerStep(step);
      intervalRef.current = window.setInterval(() => {
        step = (step + 1) % 16;
        triggerStep(step);
      }, 60000 / 132 / 4);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [enabled, isReelActiveAndPlaying, triggerStep]);

  // Smooth decay for visual beat pulse
  useEffect(() => {
    let rafId;
    const decay = () => {
      beatPulseRef.current *= 0.9;
      rafId = requestAnimationFrame(decay);
    };
    rafId = requestAnimationFrame(decay);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return { beatPulseRef, audioStreamDestRef: destNodeRef };
}

/**
 * ============================================================================
 * CUSTOM OCTAGON-SLASH BRAND LOGO SVG
 * ============================================================================
 */
function KageOctagonLogo() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <polygon
        points="10,2 22,2 30,10 30,22 22,30 10,30 2,22 2,10"
        stroke="#F4F4F0"
        strokeWidth="2"
        fill="#050505"
      />
      <polygon
        points="11.5,5.5 20.5,5.5 26.5,11.5 26.5,20.5 20.5,26.5 11.5,26.5 5.5,20.5 5.5,11.5"
        stroke="rgba(244,244,240,0.25)"
        strokeWidth="1"
      />
      <line x1="23" y1="6" x2="9" y2="26" stroke="#DC2626" strokeWidth="2.8" />
    </svg>
  );
}

/**
 * ============================================================================
 * COORDINATED 6-POST IG GRID TILE MINI-CANVAS COMPONENT
 * ============================================================================
 */
function IGGridTileCanvas({ tileConfig, state, grainPattern, onSelectTile }) {
  const miniCanvasRef = useRef(null);

  useEffect(() => {
    const canvas = miniCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 360;
    const h = 450;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    renderKageMasterCanvas(
      ctx,
      w,
      h,
      state,
      grainPattern,
      tileConfig.reelTime || 0,
      0,
      tileConfig.renderMode
    );
  }, [tileConfig, state, grainPattern]);

  return (
    <button
      type="button"
      onClick={() => onSelectTile(tileConfig)}
      className="group relative aspect-[4/5] w-full overflow-hidden bg-[#111111] border border-white/10 hover:border-[#DC2626] transition-colors focus:outline-none"
      title={`Inspect ${tileConfig.title}`}
    >
      <canvas ref={miniCanvasRef} className="w-full h-full block object-cover" />
      {/* Subtle IG post type indicator */}
      <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-[#050505]/80 border border-white/15 text-[9px] font-mono tracking-wider text-[#F4F4F0]/90">
        {tileConfig.badge}
      </div>
      {/* Hover editorial caption bar */}
      <div className="absolute inset-x-0 bottom-0 bg-[#050505]/90 border-t border-white/15 px-2 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity text-left">
        <div className="text-[9px] font-mono text-[#DC2626] uppercase tracking-widest">
          0{tileConfig.index} // {tileConfig.badge}
        </div>
        <div className="text-[10px] font-semibold text-[#F4F4F0] truncate">
          {tileConfig.title}
        </div>
      </div>
    </button>
  );
}

/**
 * ============================================================================
 * EXPORT <KageStudio /> JSX & CHAPTER 02 TOKENS MODAL
 * ============================================================================
 */
function ExportCodeModal({ isOpen, onClose, state }) {
  const [copiedTab, setCopiedTab] = useState(null);

  if (!isOpen) return null;

  const jsxSnippet = `import React, { useEffect, useRef } from 'react';

// @thekagepresents — Chapter 02 • Capitale, NYC • March 13, 2027
export function KageChapter02Poster({
  fighterA = "${state.fighterA}",
  fighterB = "${state.fighterB}",
  division = "${state.boutDivision}",
  headlinerDJ = "${state.headlinerDJ}",
  aspectRatio = "${state.aspectRatio}", // "4:5" | "9:16"
  preset = "${state.presetId}",
  grainIntensity = ${state.grainIntensity}
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const [w, h] = aspectRatio === '9:16' ? [1080, 1920] : [1080, 1350];
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, w, h);
    // Render Capitale NYC architectural framing, 35mm grain & #DC2626 focal accents
  }, [fighterA, fighterB, division, headlinerDJ, aspectRatio, preset, grainIntensity]);

  return (
    <div className="bg-[#050505] text-[#F4F4F0] p-4 border border-white/15">
      <canvas ref={canvasRef} className="w-full h-auto block" />
    </div>
  );
}`;

  const tokensJson = JSON.stringify(
    {
      ...BRAND_TOKENS,
      activeCampaignState: {
        mode: state.mode,
        fighterA: state.fighterA,
        fighterB: state.fighterB,
        boutDivision: state.boutDivision,
        headlinerDJ: state.headlinerDJ,
        aspectRatio: state.aspectRatio,
        grainIntensity: state.grainIntensity,
        presetId: state.presetId
      }
    },
    null,
    2
  );

  const handleCopy = (key, text) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedTab(key);
    setTimeout(() => setCopiedTab(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl bg-[#090909] border border-white/20 text-[#F4F4F0] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/15 bg-[#050505]">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 bg-[#DC2626]" />
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#F4F4F0]">
              EXPORT // &lt;KageStudio /&gt; JSX &amp; CHAPTER 02 TOKENS
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 text-xs font-mono uppercase tracking-widest border border-white/20 hover:border-[#DC2626] hover:text-[#DC2626] transition-colors"
          >
            CLOSE [ESC]
          </button>
        </div>

        {/* Modal Body */}
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/15 overflow-y-auto">
          {/* JSX Column */}
          <div className="p-4 flex flex-col gap-2.5 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#F4F4F0]/70">
                React + Canvas Component
              </span>
              <button
                type="button"
                onClick={() => handleCopy('jsx', jsxSnippet)}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-[#161616] hover:bg-[#DC2626] text-[#F4F4F0] border border-white/15 text-[11px] font-mono uppercase tracking-wider transition-colors"
              >
                {copiedTab === 'jsx' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedTab === 'jsx' ? 'COPIED' : 'COPY JSX'}
              </button>
            </div>
            <pre className="p-3 bg-[#050505] border border-white/10 text-[11px] font-mono text-[#F4F4F0]/85 overflow-x-auto leading-relaxed max-h-72">
              {jsxSnippet}
            </pre>
          </div>

          {/* Design Tokens Column */}
          <div className="p-4 flex flex-col gap-2.5 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#F4F4F0]/70">
                Chapter 02 Brand Tokens (JSON)
              </span>
              <button
                type="button"
                onClick={() => handleCopy('tokens', tokensJson)}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-[#161616] hover:bg-[#DC2626] text-[#F4F4F0] border border-white/15 text-[11px] font-mono uppercase tracking-wider transition-colors"
              >
                {copiedTab === 'tokens' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedTab === 'tokens' ? 'COPIED' : 'COPY JSON'}
              </button>
            </div>
            <pre className="p-3 bg-[#050505] border border-white/10 text-[11px] font-mono text-[#F4F4F0]/85 overflow-x-auto leading-relaxed max-h-72">
              {tokensJson}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * MAIN APPLICATION: KageStudio — THE KAGE Chapter 02 Visual Identity & Motion Engine
 * ============================================================================
 */
export default function App() {
  // Load persisted preset & sound preference safely
  const [presetId, setPresetId] = useState(() => {
    try {
      const saved = localStorage.getItem('kagestudio_preset');
      if (saved && ART_DIRECTION_PRESETS.some((p) => p.id === saved)) return saved;
    } catch {
      // Ignore storage errors
    }
    return 'capitale-chiaroscuro';
  });

  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      return localStorage.getItem('kagestudio_sound') === 'true';
    } catch {
      return false;
    }
  });

  // Campaign Creative State
  const [mode, setMode] = useState('matchup'); // 'matchup' | 'lineup' | 'reel' | 'grid'
  const [fighterA, setFighterA] = useState('MARCUS VANCE');
  const [fighterB, setFighterB] = useState('DMITRI VOLKOV');
  const [boutDivision, setBoutDivision] = useState('MIDDLEWEIGHT MAIN EVENT');
  const [headlinerDJ, setHeadlinerDJ] = useState('KOBOSIL // SPECIAL B2B');
  const [aspectRatio, setAspectRatio] = useState('4:5'); // '4:5' | '9:16'
  const [grainIntensity, setGrainIntensity] = useState(55);

  // HUD & Modal UI State
  const [hideHud, setHideHud] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [reelPlaying, setReelPlaying] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState('');

  // Refs for decoupled 60fps animation, canvas sizing, and recording
  const stageContainerRef = useRef(null);
  const canvasRef = useRef(null);
  const grainPatternRef = useRef(null);
  const reelStateRef = useRef({
    elapsed: 0,
    lastTimestamp: null,
    isPlaying: true,
    isRecording: false
  });
  const timecodeDisplayRef = useRef(null);
  const progressBarFillRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

  // Persist preset & sound preference
  useEffect(() => {
    try {
      localStorage.setItem('kagestudio_preset', presetId);
    } catch {
      // Ignore
    }
  }, [presetId]);

  useEffect(() => {
    try {
      localStorage.setItem('kagestudio_sound', String(soundEnabled));
    } catch {
      // Ignore
    }
  }, [soundEnabled]);

  // Keyboard Escape handler for modal
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isExportModalOpen) {
        setIsExportModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isExportModalOpen]);

  // Sync React play/pause state into decoupled animation ref
  useEffect(() => {
    reelStateRef.current.isPlaying = reelPlaying;
    if (reelPlaying) {
      reelStateRef.current.lastTimestamp = performance.now();
    }
  }, [reelPlaying]);

  // Web Audio 132 BPM Minimal Underground Techno Synthesizer
  const { beatPulseRef, audioStreamDestRef } = useTechnoAudio(
    soundEnabled,
    mode === 'reel' && reelPlaying
  );

  // Generate procedural 35mm film grain tile once on mount
  useEffect(() => {
    const grainCanvas = createFilmGrainCanvas(256);
    const tempCtx = document.createElement('canvas').getContext('2d');
    if (tempCtx) {
      grainPatternRef.current = tempCtx.createPattern(grainCanvas, 'repeat');
    }
  }, []);

  // Helper to show temporary crisp status feedback
  const flashStatus = useCallback((msg) => {
    setStatusFeedback(msg);
    setTimeout(() => {
      setStatusFeedback((prev) => (prev === msg ? '' : prev));
    }, 2600);
  }, []);

  // Bundle current campaign state cleanly
  const campaignState = {
    mode,
    fighterA,
    fighterB,
    boutDivision,
    headlinerDJ,
    aspectRatio,
    grainIntensity,
    presetId
  };

  // Keep latest campaignState in a ref for the 60fps RAF loop without re-binding RAF
  const stateRef = useRef(campaignState);
  stateRef.current = campaignState;

  // Responsive High-DPI Canvas Resize Observer (guarantees zero scrollbars & crisp rendering)
  const syncCanvasDimensions = useCallback(() => {
    const container = stageContainerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const rect = container.getBoundingClientRect();
    const availW = Math.max(180, rect.width - 24);
    const availH = Math.max(220, rect.height - 24);

    const targetRatio = stateRef.current.aspectRatio === '9:16' ? 9 / 16 : 4 / 5;
    let cssW = availW;
    let cssH = cssW / targetRatio;

    if (cssH > availH) {
      cssH = availH;
      cssW = cssH * targetRatio;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${Math.floor(cssW)}px`;
    canvas.style.height = `${Math.floor(cssH)}px`;
    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);
  }, []);

  useEffect(() => {
    syncCanvasDimensions();
    const observer = new ResizeObserver(() => syncCanvasDimensions());
    if (stageContainerRef.current) {
      observer.observe(stageContainerRef.current);
    }
    window.addEventListener('resize', syncCanvasDimensions);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', syncCanvasDimensions);
    };
  }, [syncCanvasDimensions, aspectRatio, mode, drawerOpen, hideHud]);

  // Decoupled 60fps requestAnimationFrame Loop (zero React state updates per frame)
  useEffect(() => {
    let rafId;

    const renderLoop = (now) => {
      const canvas = canvasRef.current;
      const current = stateRef.current;

      if (canvas && current.mode !== 'grid') {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const logicalW = canvas.width / dpr;
        const logicalH = canvas.height / dpr;

        if (logicalW > 0 && logicalH > 0) {
          const ctx = canvas.getContext('2d');
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          if (current.mode === 'reel') {
            const rs = reelStateRef.current;
            if (rs.isPlaying) {
              if (rs.lastTimestamp !== null) {
                const dt = Math.min(0.1, (now - rs.lastTimestamp) / 1000);
                rs.elapsed += dt;
              }
              rs.lastTimestamp = now;

              // Check 15.0s loop or recording completion
              if (rs.elapsed >= 15.0) {
                if (rs.isRecording) {
                  rs.elapsed = 15.0;
                  rs.isRecording = false;
                  if (
                    mediaRecorderRef.current &&
                    mediaRecorderRef.current.state === 'recording'
                  ) {
                    mediaRecorderRef.current.stop();
                  }
                } else {
                  rs.elapsed = rs.elapsed % 15.0;
                }
              }
            } else {
              rs.lastTimestamp = now;
            }

            // Update Reel HUD scrub bar & timecode directly via DOM refs (zero React re-renders)
            if (timecodeDisplayRef.current) {
              timecodeDisplayRef.current.textContent = `${rs.elapsed.toFixed(1)}s / 15.0s`;
            }
            if (progressBarFillRef.current) {
              progressBarFillRef.current.style.width = `${Math.min(100, (rs.elapsed / 15) * 100)}%`;
            }

            renderKageMasterCanvas(
              ctx,
              logicalW,
              logicalH,
              current,
              grainPatternRef.current,
              rs.elapsed,
              beatPulseRef.current
            );
          } else {
            renderKageMasterCanvas(
              ctx,
              logicalW,
              logicalH,
              current,
              grainPatternRef.current,
              0,
              0
            );
          }
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [beatPulseRef]);

  // Restart 15s Motion Reel
  const handleRestartReel = useCallback(() => {
    reelStateRef.current.elapsed = 0;
    reelStateRef.current.lastTimestamp = performance.now();
    setReelPlaying(true);
  }, []);

  // Export High-Res PNG (Full 1080x1350 or 1080x1920 print/social resolution)
  const handleExportPNG = useCallback(() => {
    const offscreen = document.createElement('canvas');
    const isStory = aspectRatio === '9:16';

    if (mode === 'grid') {
      // Export a crisp 3x2 IG Campaign Contact Sheet (1620 x 1350)
      const tileW = 540;
      const tileH = 675;
      offscreen.width = tileW * 3;
      offscreen.height = tileH * 2;
      const ctx = offscreen.getContext('2d');
      const gridTiles = [
        { renderMode: 'matchup', reelTime: 0 },
        { renderMode: 'reel', reelTime: 1.8 },
        { renderMode: 'venue-teaser', reelTime: 0 },
        { renderMode: 'lineup', reelTime: 0 },
        { renderMode: 'manifesto', reelTime: 0 },
        { renderMode: 'ticket-drop', reelTime: 0 }
      ];
      gridTiles.forEach((tile, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        ctx.save();
        ctx.translate(col * tileW, row * tileH);
        renderKageMasterCanvas(
          ctx,
          tileW,
          tileH,
          campaignState,
          grainPatternRef.current,
          tile.reelTime,
          0,
          tile.renderMode
        );
        ctx.restore();
      });
    } else {
      offscreen.width = 1080;
      offscreen.height = isStory ? 1920 : 1350;
      const ctx = offscreen.getContext('2d');
      renderKageMasterCanvas(
        ctx,
        offscreen.width,
        offscreen.height,
        campaignState,
        grainPatternRef.current,
        reelStateRef.current.elapsed,
        beatPulseRef.current
      );
    }

    const link = document.createElement('a');
    link.download = `the-kage-ch02-${mode}-${aspectRatio.replace(':', 'x')}.png`;
    link.href = offscreen.toDataURL('image/png');
    link.click();
    flashStatus('EXPORTED HIGH-RES PNG');
  }, [aspectRatio, mode, campaignState, beatPulseRef, flashStatus]);

  // Record 15s Reel (.webm) using canvas.captureStream(30) + MediaRecorder
  const handleRecordReel = useCallback(() => {
    if (isRecording) {
      // Stop early if user clicks while already recording
      reelStateRef.current.isRecording = false;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    // Ensure Reel mode is active & seek to 0.0s
    if (mode !== 'reel') {
      setMode('reel');
    }

    // Wait one tick so canvas is mounted and sized if switching from IG Grid
    setTimeout(() => {
      const canvas = canvasRef.current;
      if (!canvas || typeof canvas.captureStream !== 'function') {
        flashStatus('VIDEO CAPTURE UNSUPPORTED');
        return;
      }

      try {
        const videoStream = canvas.captureStream(30);
        const tracks = [...videoStream.getVideoTracks()];

        // Mix synthesized techno audio track if user has unmuted sound
        if (soundEnabled && audioStreamDestRef.current) {
          const audioTracks = audioStreamDestRef.current.stream.getAudioTracks();
          if (audioTracks.length > 0) {
            tracks.push(audioTracks[0]);
          }
        }

        const combinedStream = new MediaStream(tracks);
        const mimeOptions = [
          'video/webm;codecs=vp9',
          'video/webm;codecs=vp8',
          'video/webm'
        ];
        const supportedMime = mimeOptions.find(
          (m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)
        );

        const recorder = supportedMime
          ? new MediaRecorder(combinedStream, {
              mimeType: supportedMime,
              videoBitsPerSecond: 6000000
            })
          : new MediaRecorder(combinedStream);

        recordedChunksRef.current = [];
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            recordedChunksRef.current.push(e.data);
          }
        };

        recorder.onstop = () => {
          const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `the-kage-ch02-reel-${aspectRatio.replace(':', 'x')}.webm`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          setIsRecording(false);
          reelStateRef.current.isRecording = false;
          flashStatus('15S REEL (.WEBM) DOWNLOADED');
        };

        reelStateRef.current.elapsed = 0;
        reelStateRef.current.lastTimestamp = performance.now();
        reelStateRef.current.isPlaying = true;
        reelStateRef.current.isRecording = true;

        setReelPlaying(true);
        setIsRecording(true);
        mediaRecorderRef.current = recorder;
        recorder.start(250);
        flashStatus('RECORDING 15.0S REEL...');
      } catch {
        setIsRecording(false);
        reelStateRef.current.isRecording = false;
        flashStatus('RECORDING INITIALIZATION ERROR');
      }
    }, 80);
  }, [isRecording, mode, aspectRatio, soundEnabled, audioStreamDestRef, flashStatus]);

  // Copy Formatted Campaign Specs
  const handleCopyCampaignSpecs = useCallback(() => {
    const activePreset =
      ART_DIRECTION_PRESETS.find((p) => p.id === presetId)?.name || presetId;
    const specs = [
      `THE KAGE — CHAPTER 02 // CAMPAIGN CREATIVE BRIEF`,
      `Handle: @thekagepresents`,
      `Venue: Capitale, 130 Bowery, New York City`,
      `Date: March 13, 2027`,
      `--------------------------------------------------`,
      `Main Event: ${fighterA.toUpperCase()} vs ${fighterB.toUpperCase()} (${boutDivision.toUpperCase()})`,
      `Headliner Sound: ${headlinerDJ.toUpperCase()} + Support (134 BPM Analog System)`,
      `Format: ${aspectRatio} (${aspectRatio === '9:16' ? '1080x1920' : '1080x1350'})`,
      `Art Direction: ${activePreset} • 35mm Grain ${grainIntensity}%`,
      `Palette: Obsidian #050505 | Editorial Off-White #F4F4F0 | Crimson #DC2626`
    ].join('\n');

    navigator.clipboard?.writeText(specs).catch(() => {});
    flashStatus('CAMPAIGN SPECS COPIED');
  }, [presetId, fighterA, fighterB, boutDivision, headlinerDJ, aspectRatio, grainIntensity, flashStatus]);

  // 6 Coordinated IG Grid Tiles Definition
  const igGridTiles = [
    {
      index: 1,
      id: 'tile-matchup',
      title: `${fighterA} vs ${fighterB}`,
      badge: '4:5 POST',
      renderMode: 'matchup',
      targetMode: 'matchup'
    },
    {
      index: 2,
      id: 'tile-reel',
      title: 'Where Combat Meets Sound (15s)',
      badge: 'REEL 0:15',
      renderMode: 'reel',
      reelTime: 1.85,
      targetMode: 'reel'
    },
    {
      index: 3,
      id: 'tile-venue',
      title: 'Capitale NYC Architectural Study',
      badge: 'VENUE',
      renderMode: 'venue-teaser',
      targetMode: 'matchup'
    },
    {
      index: 4,
      id: 'tile-lineup',
      title: `${headlinerDJ} • Sonic Lineup`,
      badge: 'LINEUP',
      renderMode: 'lineup',
      targetMode: 'lineup'
    },
    {
      index: 5,
      id: 'tile-manifesto',
      title: 'Chapter 02 Crimson Manifesto',
      badge: 'MANIFESTO',
      renderMode: 'manifesto',
      targetMode: 'lineup'
    },
    {
      index: 6,
      id: 'tile-tickets',
      title: 'Phase 01 Ticket Drop Carousel',
      badge: 'CAROUSEL',
      renderMode: 'ticket-drop',
      targetMode: 'reel'
    }
  ];

  return (
    <div className="h-screen w-screen overflow-hidden select-none bg-[#050505] text-[#F4F4F0] flex flex-col font-sans">
      {/* ====================================================================
          TOP ARCHITECTURAL NAVIGATION BAR (NO SCROLLBARS)
         ==================================================================== */}
      <header className="h-13 shrink-0 border-b border-white/15 bg-[#050505] px-3 sm:px-5 flex items-center justify-between gap-2 overflow-hidden z-20">
        {/* Left: Brand Mark & Drawer Toggle */}
        <div className="flex items-center gap-2.5 min-w-0">
          {!hideHud && (
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              className={`p-1.5 border transition-colors ${
                drawerOpen
                  ? 'border-[#DC2626] bg-[#161616] text-[#F4F4F0]'
                  : 'border-white/15 bg-[#050505] text-[#F4F4F0]/70 hover:text-[#F4F4F0]'
              }`}
              title="Toggle Creative Director Controls"
            >
              <Sliders className="w-3.5 h-3.5" />
            </button>
          )}
          <div className="flex items-center gap-2.5 min-w-0">
            <KageOctagonLogo />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-black tracking-[0.14em] text-sm uppercase text-[#F4F4F0]">
                  KageStudio
                </span>
                <span className="hidden lg:inline-block px-1.5 py-0.5 bg-[#DC2626] text-[#F4F4F0] font-mono text-[9px] font-bold tracking-widest">
                  CH.02
                </span>
              </div>
              <p className="hidden md:block font-mono text-[9px] tracking-[0.16em] text-[#F4F4F0]/50 truncate">
                @THEKAGEPRESENTS • CAPITALE NYC • 03.13.2027
              </p>
            </div>
          </div>
        </div>

        {/* Center: 4 Campaign Deliverable Mode Pills */}
        {!hideHud && (
          <nav
            aria-label="Campaign Deliverable Modes"
            className="flex items-center bg-[#111111] border border-white/15 p-0.5 gap-0.5 shrink-0"
          >
            {DELIVERABLE_MODES.map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider transition-colors ${
                    active
                      ? 'bg-[#DC2626] text-[#F4F4F0] font-bold'
                      : 'text-[#F4F4F0]/65 hover:text-[#F4F4F0] hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden xl:inline">{m.label}</span>
                  <span className="xl:hidden">{m.shortLabel}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Right: Sound Toggle, Hide HUD Toggle & Export JSX Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!hideHud && (
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 border text-[11px] font-mono uppercase tracking-wider transition-colors ${
                soundEnabled
                  ? 'border-[#DC2626] bg-[#161616] text-[#F4F4F0]'
                  : 'border-white/15 bg-[#050505] text-[#F4F4F0]/60 hover:text-[#F4F4F0]'
              }`}
              title="Toggle 132 BPM Underground Sub-Bass Synth"
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#DC2626]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span className="hidden md:inline">{soundEnabled ? '132 BPM ON' : 'MUTED'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setHideHud((prev) => !prev)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 border border-white/15 bg-[#050505] hover:border-white/40 text-[11px] font-mono uppercase tracking-wider text-[#F4F4F0]/80 hover:text-[#F4F4F0] transition-colors"
            title={hideHud ? 'Restore Studio HUD' : 'Hide HUD for Full-Bleed Preview'}
          >
            {hideHud ? <Eye className="w-3.5 h-3.5 text-[#DC2626]" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{hideHud ? 'Show HUD' : 'Hide HUD'}</span>
          </button>

          {!hideHud && (
            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 border border-white/20 bg-[#161616] hover:border-[#DC2626] text-[11px] font-mono uppercase tracking-wider text-[#F4F4F0] transition-colors"
            >
              <Code2 className="w-3.5 h-3.5 text-[#DC2626]" />
              <span className="hidden sm:inline">Export &lt;KageStudio /&gt; JSX</span>
              <span className="sm:hidden">JSX</span>
            </button>
          )}
        </div>
      </header>

      {/* ====================================================================
          MAIN WORKSPACE: COMPACT LEFT CREATIVE DIRECTOR DRAWER + CENTER STAGE
         ==================================================================== */}
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        {/* Compact Left Creative Director Drawer */}
        {!hideHud && drawerOpen && (
          <aside className="w-72 sm:w-80 shrink-0 border-r border-white/15 bg-[#080808] p-3.5 flex flex-col justify-between gap-2.5 overflow-y-auto z-10">
            <div className="space-y-3">
              {/* Drawer Section Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#F4F4F0]/60">
                  CREATIVE DIRECTOR // INPUTS
                </span>
                <span className="font-mono text-[9px] text-[#DC2626] tracking-widest">
                  LIVE SYNC
                </span>
              </div>

              {/* Fighter A & Fighter B */}
              <div className="grid grid-cols-1 gap-2">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest text-[#F4F4F0]/60 mb-1">
                    Fighter A (Red Corner)
                  </label>
                  <input
                    type="text"
                    value={fighterA}
                    onChange={(e) => setFighterA(e.target.value)}
                    maxLength={24}
                    className="w-full bg-[#111111] border border-white/15 focus:border-[#DC2626] focus:outline-none px-2.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F4F4F0]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest text-[#F4F4F0]/60 mb-1">
                    Fighter B (Obsidian Corner)
                  </label>
                  <input
                    type="text"
                    value={fighterB}
                    onChange={(e) => setFighterB(e.target.value)}
                    maxLength={24}
                    className="w-full bg-[#111111] border border-white/15 focus:border-[#DC2626] focus:outline-none px-2.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F4F4F0]"
                  />
                </div>
              </div>

              {/* Bout Division */}
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-[#F4F4F0]/60 mb-1">
                  Bout Division Header
                </label>
                <input
                  type="text"
                  value={boutDivision}
                  onChange={(e) => setBoutDivision(e.target.value)}
                  maxLength={32}
                  className="w-full bg-[#111111] border border-white/15 focus:border-[#DC2626] focus:outline-none px-2.5 py-1.5 text-xs font-mono uppercase tracking-wider text-[#F4F4F0]"
                />
              </div>

              {/* Headliner DJ */}
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-[#F4F4F0]/60 mb-1">
                  Headliner DJ / Sonic Billing
                </label>
                <input
                  type="text"
                  value={headlinerDJ}
                  onChange={(e) => setHeadlinerDJ(e.target.value)}
                  maxLength={28}
                  className="w-full bg-[#111111] border border-white/15 focus:border-[#DC2626] focus:outline-none px-2.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F4F4F0]"
                />
              </div>

              {/* Aspect Ratio Selector */}
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-[#F4F4F0]/60 mb-1">
                  Deliverable Aspect Ratio
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: '4:5', label: '4:5 Feed', sub: '1080×1350' },
                    { id: '9:16', label: '9:16 Story', sub: '1080×1920' }
                  ].map((ar) => {
                    const active = aspectRatio === ar.id;
                    return (
                      <button
                        key={ar.id}
                        type="button"
                        onClick={() => setAspectRatio(ar.id)}
                        className={`px-2.5 py-1.5 border text-left transition-colors ${
                          active
                            ? 'border-[#DC2626] bg-[#161616] text-[#F4F4F0]'
                            : 'border-white/15 bg-[#0D0D0D] text-[#F4F4F0]/60 hover:text-[#F4F4F0]'
                        }`}
                      >
                        <div className="text-[11px] font-mono font-bold uppercase">{ar.label}</div>
                        <div className="text-[9px] font-mono opacity-60">{ar.sub}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 35mm Film Grain Intensity Slider */}
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-[#F4F4F0]/60 mb-1">
                  <span>35mm Silver Grain</span>
                  <span className="text-[#F4F4F0]">{grainIntensity}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={grainIntensity}
                  onChange={(e) => setGrainIntensity(Number(e.target.value))}
                  className="w-full accent-[#DC2626] bg-[#161616] h-1.5 cursor-pointer"
                />
              </div>

              {/* 4 Art Direction Presets */}
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-[#F4F4F0]/60 mb-1.5">
                  Editorial Look &amp; Lighting Preset
                </label>
                <div className="space-y-1">
                  {ART_DIRECTION_PRESETS.map((preset, idx) => {
                    const active = presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setPresetId(preset.id)}
                        className={`w-full px-2.5 py-1.5 border text-left flex items-center justify-between gap-2 transition-colors ${
                          active
                            ? 'border-[#DC2626] bg-[#161616] text-[#F4F4F0]'
                            : 'border-white/10 bg-[#0B0B0B] text-[#F4F4F0]/65 hover:border-white/25 hover:text-[#F4F4F0]'
                        }`}
                      >
                        <span className="text-[11px] font-medium truncate">
                          <span className="font-mono text-[10px] text-[#DC2626] mr-1.5">
                            0{idx + 1}
                          </span>
                          {preset.name}
                        </span>
                        {active && <span className="w-1.5 h-1.5 bg-[#DC2626] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Architectural Venue Stamp at Drawer Footer */}
            <div className="pt-2 border-t border-white/10 flex items-center justify-between font-mono text-[9px] tracking-widest text-[#F4F4F0]/45">
              <span>CAPITALE NYC</span>
              <span>40.7185° N</span>
            </div>
          </aside>
        )}

        {/* ==================================================================
            CENTER STAGE: HIGH-DPI ARTWORK CANVAS OR IG GRID SYSTEM
           ================================================================== */}
        <main
          ref={stageContainerRef}
          className="flex-1 min-w-0 min-h-0 relative flex flex-col items-center justify-center bg-[#050505] overflow-hidden p-3"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 45%, rgba(28, 28, 28, 0.45) 0%, rgba(5, 5, 5, 1) 75%)'
          }}
        >
          {/* Subtle architectural corner registration guides on stage */}
          <div className="pointer-events-none absolute top-3 left-3 font-mono text-[9px] tracking-[0.2em] text-[#F4F4F0]/30 hidden sm:block">
            STAGE // {aspectRatio} • {mode.toUpperCase()}
          </div>

          {/* Status Feedback Toast Pill */}
          {statusFeedback && (
            <div className="absolute top-3 right-3 z-30 flex items-center gap-2 px-3 py-1.5 bg-[#050505] border border-[#DC2626] text-[10px] font-mono uppercase tracking-widest text-[#F4F4F0] shadow-lg">
              <span className="w-1.5 h-1.5 bg-[#DC2626] animate-pulse" />
              {statusFeedback}
            </div>
          )}

          {/* MODE 1, 2, 3: HIGH-DPI POSTER / FLYER / 15S MOTION REEL CANVAS */}
          {mode !== 'grid' ? (
            <div className="relative flex items-center justify-center">
              <canvas
                ref={canvasRef}
                className="block shadow-[0_24px_80px_rgba(0,0,0,0.95)] border border-white/15 bg-[#050505]"
              />

              {/* Floating Motion Reel Transport HUD (Mode 3) */}
              {mode === 'reel' && !hideHud && (
                <div className="absolute bottom-3 inset-x-3 bg-[#050505]/92 backdrop-blur-md border border-white/20 px-3 py-2 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setReelPlaying((p) => !p)}
                    className="p-1.5 bg-[#DC2626] text-[#F4F4F0] hover:bg-[#b91c1c] transition-colors"
                    title={reelPlaying ? 'Pause Reel' : 'Play Reel'}
                  >
                    {reelPlaying ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleRestartReel}
                    className="p-1.5 border border-white/15 bg-[#161616] text-[#F4F4F0]/80 hover:text-[#F4F4F0] transition-colors"
                    title="Restart 15s Reel"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  {/* 60fps Ref-Driven Progress Scrubber */}
                  <div
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                      reelStateRef.current.elapsed = ratio * 15;
                      reelStateRef.current.lastTimestamp = performance.now();
                    }}
                    className="flex-1 h-2 bg-[#161616] border border-white/10 cursor-pointer relative overflow-hidden"
                    title="Click to scrub 15s timeline"
                  >
                    <div
                      ref={progressBarFillRef}
                      className="h-full bg-[#DC2626] w-0"
                    />
                  </div>

                  <span
                    ref={timecodeDisplayRef}
                    className="font-mono text-[10px] tracking-wider text-[#F4F4F0]/80 tabular-nums shrink-0"
                  >
                    0.0s / 15.0s
                  </span>
                </div>
              )}
            </div>
          ) : (
            /* MODE 4: COORDINATED 6-POST IG GRID SYSTEM (@THEKAGEPRESENTS PROFILE) */
            <div className="w-full max-w-[430px] max-h-full bg-[#080808] border border-white/20 shadow-[0_24px_80px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden">
              {/* Mobile IG Top Profile Header */}
              <div className="px-3.5 py-2.5 border-b border-white/15 flex items-center justify-between bg-[#050505] shrink-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs tracking-wider text-[#F4F4F0]">
                    thekagepresents
                  </span>
                  <span className="px-1 py-0.2 bg-[#DC2626] text-[8px] font-mono font-bold tracking-widest text-[#F4F4F0]">
                    CH.02
                  </span>
                </div>
                <span className="font-mono text-[9px] tracking-widest text-[#F4F4F0]/50">
                  6-POST ARCHITECTURE
                </span>
              </div>

              {/* IG Profile Bio & Highlights Strip */}
              <div className="px-3.5 py-2.5 border-b border-white/10 bg-[#080808] shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full border border-[#DC2626] bg-[#050505] flex items-center justify-center shrink-0">
                    <KageOctagonLogo />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold tracking-wider uppercase text-[#F4F4F0]">
                      THE KAGE
                    </div>
                    <p className="text-[10px] text-[#F4F4F0]/75 leading-snug">
                      Where Combat Meets Sound.
                      <br />
                      Chapter 02 • Capitale, NYC • March 13, 2027
                    </p>
                  </div>
                </div>
              </div>

              {/* 3x2 Coordinated Campaign Grid */}
              <div className="p-1.5 grid grid-cols-3 gap-1.5 overflow-y-auto bg-[#050505]">
                {igGridTiles.map((tile) => (
                  <IGGridTileCanvas
                    key={tile.id}
                    tileConfig={tile}
                    state={campaignState}
                    grainPattern={grainPatternRef.current}
                    onSelectTile={(selected) => {
                      setMode(selected.targetMode);
                      flashStatus(`OPENED TILE 0${selected.index}: ${selected.badge}`);
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ====================================================================
          BOTTOM ACTION DOCK: HIGH-RES PNG, RECORD 15S REEL (.WEBM), COPY SPECS
         ==================================================================== */}
      {!hideHud && (
        <footer className="h-13 shrink-0 border-t border-white/15 bg-[#050505] px-3 sm:px-5 flex items-center justify-between gap-2 overflow-hidden z-20">
          <div className="hidden md:flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-[#F4F4F0]/45">
            <span className="w-1.5 h-1.5 bg-[#DC2626]" />
            <span>HIGH-DPI CANVAS ENGINE • 35MM GRAIN</span>
          </div>

          <div className="flex items-center justify-center sm:justify-end gap-2 w-full md:w-auto">
            {/* Export High-Res PNG */}
            <button
              type="button"
              onClick={handleExportPNG}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F4F4F0] hover:bg-white text-[#050505] font-mono text-[11px] font-bold uppercase tracking-wider transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export High-Res PNG</span>
            </button>

            {/* Record 15s Reel (.webm) */}
            <button
              type="button"
              onClick={handleRecordReel}
              className={`flex items-center gap-1.5 px-3 py-1.5 border font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                isRecording
                  ? 'border-[#DC2626] bg-[#DC2626] text-[#F4F4F0] animate-pulse'
                  : 'border-[#DC2626] bg-[#161616] hover:bg-[#DC2626] text-[#F4F4F0]'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>{isRecording ? 'Recording 15s...' : 'Record 15s Reel (.webm)'}</span>
            </button>

            {/* Copy Campaign Specs */}
            <button
              type="button"
              onClick={handleCopyCampaignSpecs}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-white/20 bg-[#0B0B0B] hover:border-white/50 text-[#F4F4F0] font-mono text-[11px] uppercase tracking-wider transition-colors"
            >
              <Copy className="w-3.5 h-3.5 text-[#DC2626]" />
              <span className="hidden sm:inline">Copy Campaign Specs</span>
              <span className="sm:hidden">Specs</span>
            </button>
          </div>
        </footer>
      )}

      {/* Export <KageStudio /> JSX & Design Tokens Modal */}
      <ExportCodeModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        state={campaignState}
      />
    </div>
  );
}